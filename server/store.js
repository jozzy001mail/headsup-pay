// In-memory event store with JSON persistence (no dependencies).
//
// Events are payment notifications: one thing that happened on a rail.
// The store seeds from the demo data on first run and persists every
// change to data/events.json so a restart keeps the feed.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { demoEvents } from './demo-data.js'

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), 'data')
const DATA_FILE = join(DATA_DIR, 'events.json')

const TYPES = new Set(['invoice_paid', 'escrow_released', 'escrow_ready', 'invoice_created'])
const SOURCES = new Set(['JozzyPay', 'AgentPay'])

export function validateEvent(input) {
  if (!input || typeof input !== 'object') return 'body must be a JSON object'
  if (!TYPES.has(input.type)) return `type must be one of ${[...TYPES].join(', ')}`
  if (typeof input.amount !== 'number' || !(input.amount > 0)) return 'amount must be a number > 0'
  if (typeof input.currency !== 'string' || !input.currency) return 'currency is required'
  if (!SOURCES.has(input.source)) return 'source must be JozzyPay or AgentPay'
  if (typeof input.ref !== 'string' || !input.ref) return 'ref is required'
  if (typeof input.chain !== 'string' || !input.chain) return 'chain is required'
  return null
}

export function summarise(events) {
  const paid = events.filter((e) => e.type === 'invoice_paid' || e.type === 'escrow_released')
  return {
    totalIn: paid.reduce((sum, e) => sum + e.amount, 0),
    count: events.length,
    unread: events.filter((e) => !e.read).length,
    currency: 'USD',
  }
}

export class EventStore {
  constructor(seed = demoEvents(), dataFile = DATA_FILE) {
    this.dataFile = dataFile
    this.events = [...seed]
    this.load()
  }

  load() {
    try {
      if (existsSync(this.dataFile)) {
        const saved = JSON.parse(readFileSync(this.dataFile, 'utf8'))
        if (Array.isArray(saved) && saved.length > 0) this.events = saved
      }
    } catch {
      // Corrupt or unreadable file: keep the seed. Never crash the server.
    }
  }

  save() {
    try {
      mkdirSync(dirname(this.dataFile), { recursive: true })
      writeFileSync(this.dataFile, JSON.stringify(this.events, null, 2))
    } catch {
      // Persistence is best-effort; the in-memory feed still works.
    }
  }

  list() {
    return [...this.events].sort((a, b) => b.ts - a.ts)
  }

  get(id) {
    return this.events.find((e) => e.id === id) ?? null
  }

  add(input) {
    const err = validateEvent(input)
    if (err) return { error: err }
    const event = {
      id: `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      type: input.type,
      amount: input.amount,
      currency: input.currency,
      source: input.source,
      ref: input.ref,
      chain: input.chain,
      ts: Date.now(),
      read: false,
    }
    this.events.unshift(event)
    this.save()
    return { event }
  }

  /** 'ack' marks read. 'approve' marks a release-ready escrow released. */
  act(id, action) {
    const event = this.get(id)
    if (!event) return { error: 'event not found' }
    if (action === 'ack') {
      event.read = true
    } else if (action === 'approve') {
      if (event.type !== 'escrow_ready') return { error: 'only escrow_ready events can be approved' }
      // Demo approval signal only: it never moves funds on-chain. A real
      // release still needs the merchant's wallet signature on the escrow.
      event.type = 'escrow_released'
      event.read = true
    } else {
      return { error: "action must be 'ack' or 'approve'" }
    }
    this.save()
    return { event }
  }
}
