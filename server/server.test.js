// Tests for the HeadsUp Pay backend (node:test, no dependencies).
// Run: npm run test:server  (or: node --test server/)
// These tests never touch the network: the Telegram sender is tested
// through its pure message formatters, in demo mode.

import test from 'node:test'
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { EventStore, summarise, validateEvent } from './store.js'
import { formatEventMessage, formatApprovalMessage, telegramConfigured } from './telegram.js'

function freshStore() {
  // Tests write to a throwaway file, never the real data/events.json.
  const tmpFile = join(tmpdir(), `headsup-test-${process.pid}-${Date.now()}.json`)
  const store = new EventStore([], tmpFile)
  store.events = []
  return store
}

const paid = {
  type: 'invoice_paid',
  amount: 50,
  currency: 'tUSD8',
  source: 'JozzyPay',
  ref: '#1042',
  chain: 'Aevum testnet',
}

test('validateEvent accepts a good event and rejects bad ones', () => {
  assert.equal(validateEvent(paid), null)
  assert.match(validateEvent({ ...paid, type: 'nope' }), /type must be/)
  assert.match(validateEvent({ ...paid, amount: 0 }), /amount must be/)
  assert.match(validateEvent({ ...paid, amount: -5 }), /amount must be/)
  assert.match(validateEvent({ ...paid, source: 'Other' }), /source must be/)
  assert.match(validateEvent({ ...paid, ref: '' }), /ref is required/)
  assert.match(validateEvent(null), /JSON object/)
})

test('store.add assigns an id, timestamps, and lists newest first', () => {
  const store = freshStore()
  const { event } = store.add(paid)
  assert.ok(event.id.startsWith('evt-'))
  assert.equal(event.read, false)
  assert.ok(event.ts > 0)
  const { event: second } = store.add({ ...paid, ref: '#1043' })
  assert.equal(store.list()[0].id, second.id)
  assert.equal(store.list().length, 2)
})

test('summarise counts paid money and unread events', () => {
  const store = freshStore()
  store.add(paid)
  store.add({ ...paid, type: 'escrow_released', amount: 100, ref: '#0', source: 'AgentPay', currency: 'MockUSD' })
  store.add({ ...paid, type: 'invoice_created', amount: 10, ref: '#1044' })
  const s = summarise(store.list())
  assert.equal(s.totalIn, 150)
  assert.equal(s.count, 3)
  assert.equal(s.unread, 3)
})

test('act ack marks read; approve only works on escrow_ready', () => {
  const store = freshStore()
  const { event } = store.add(paid)
  assert.equal(store.act(event.id, 'ack').event.read, true)
  assert.equal(store.act(event.id, 'approve').error, 'only escrow_ready events can be approved')
  const { event: ready } = store.add({ ...paid, type: 'escrow_ready', amount: 250, ref: '#7', source: 'AgentPay', currency: 'MockUSD' })
  const approved = store.act(ready.id, 'approve')
  assert.equal(approved.event.type, 'escrow_released')
  assert.equal(approved.event.read, true)
  assert.equal(store.act('missing', 'ack').error, 'event not found')
  assert.equal(store.act(ready.id, 'dance').error, "action must be 'ack' or 'approve'")
})

test('telegram formatters produce short, glanceable alerts', () => {
  const event = { ...paid, id: 'evt-x', ts: Date.now(), read: false }
  const msg = formatEventMessage(event)
  assert.match(msg, /Invoice paid/)
  assert.match(msg, /\$50\.00 tUSD8/)
  assert.match(msg, /JozzyPay #1042/)
  assert.ok(msg.split('\n').length <= 3, 'alert fits in a glance')
  const approval = formatApprovalMessage({ ...event, type: 'escrow_ready', amount: 250, ref: '#7', source: 'AgentPay', currency: 'MockUSD' })
  assert.match(approval, /Release approved on G2/)
  assert.match(approval, /demo approval signal/)
})

test('telegram is in demo mode without a token', () => {
  delete process.env.TELEGRAM_BOT_TOKEN
  delete process.env.TELEGRAM_CHAT_ID
  assert.equal(telegramConfigured(), false)
})
