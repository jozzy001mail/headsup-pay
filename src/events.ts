// Event model for HeadsUp Pay.
//
// A payment event is one thing that happened on an agent-payment rail:
// an invoice was paid, escrow was released, escrow is ready to release,
// or an invoice was created. Everything here is testnet/demo data unless
// the backend reports otherwise — the app never moves real money.

export type EventType =
  | 'invoice_paid'
  | 'escrow_released'
  | 'escrow_ready'
  | 'invoice_created'

export interface PayEvent {
  id: string
  type: EventType
  /** Amount in the token's own units, e.g. 100.00 */
  amount: number
  /** Token symbol, e.g. 'tUSD8' or 'MockUSD' (both testnet demo tokens) */
  currency: string
  /** Which rail produced the event: 'JozzyPay' or 'AgentPay' */
  source: 'JozzyPay' | 'AgentPay'
  /** Invoice number on that rail */
  ref: string
  /** Human chain label, e.g. 'Aevum testnet' or 'Base Sepolia' */
  chain: string
  /** Epoch ms when the event happened */
  ts: number
  read: boolean
}

export interface PaySummary {
  totalIn: number
  count: number
  unread: number
  currency: string
}

export function summarise(events: PayEvent[]): PaySummary {
  const paid = events.filter(
    (e) => e.type === 'invoice_paid' || e.type === 'escrow_released',
  )
  return {
    totalIn: paid.reduce((sum, e) => sum + e.amount, 0),
    count: events.length,
    unread: events.filter((e) => !e.read).length,
    currency: 'USD',
  }
}

/** Minutes since the event, for the glanceable "12m ago" line. */
export function ageLabel(ts: number, now = Date.now()): string {
  const mins = Math.max(0, Math.round((now - ts) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export function money(amount: number): string {
  return `$${amount.toFixed(2)}`
}

/**
 * Embedded demo events, seeded from real prior work (all testnet):
 * - AgentPay invoice #0 ended RELEASED on Base Sepolia, verified live
 *   2026-11-17 (escrow 0xCaFa05aAc1CEDa6d51425480f7eCE7770aD4700E).
 * - JozzyPay demo invoices run on tUSD8 (Aevum testnet, chain 44005).
 * The app shows these when the backend is unreachable, so the simulator
 * demo works with no server running. The backend replaces them with live
 * events when it is up.
 */
export function demoEvents(now = Date.now()): PayEvent[] {
  const m = 60000
  return [
    {
      id: 'demo-1',
      type: 'escrow_ready',
      amount: 250,
      currency: 'MockUSD',
      source: 'AgentPay',
      ref: '#7',
      chain: 'Base Sepolia',
      ts: now - 4 * m,
      read: false,
    },
    {
      id: 'demo-2',
      type: 'invoice_paid',
      amount: 50,
      currency: 'tUSD8',
      source: 'JozzyPay',
      ref: '#1042',
      chain: 'Aevum testnet',
      ts: now - 12 * m,
      read: false,
    },
    {
      id: 'demo-3',
      type: 'escrow_released',
      amount: 100,
      currency: 'MockUSD',
      source: 'AgentPay',
      ref: '#0',
      chain: 'Base Sepolia',
      ts: now - 38 * m,
      read: true,
    },
    {
      id: 'demo-4',
      type: 'invoice_paid',
      amount: 25,
      currency: 'tUSD8',
      source: 'JozzyPay',
      ref: '#1043',
      chain: 'Aevum testnet',
      ts: now - 61 * m,
      read: true,
    },
    {
      id: 'demo-5',
      type: 'invoice_created',
      amount: 10,
      currency: 'tUSD8',
      source: 'JozzyPay',
      ref: '#1044',
      chain: 'Aevum testnet',
      ts: now - 95 * m,
      read: true,
    },
  ]
}

const API_URL =
  // Set VITE_HEADUP_API_URL to point the glasses at a deployed backend.
  // In the simulator it defaults to the local dev server.
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_HEADUP_API_URL ?? 'http://localhost:3001'

/**
 * Fetch live events from the HeadsUp Pay backend. Returns null on any
 * failure (server down, timeout, bad payload) so the caller falls back
 * to the embedded demo events instead of showing a blank screen.
 */
export async function fetchLiveEvents(): Promise<PayEvent[] | null> {
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 1500)
    const res = await fetch(`${API_URL}/api/events`, { signal: ctrl.signal })
    clearTimeout(timer)
    if (!res.ok) return null
    const data: unknown = await res.json()
    if (!data || typeof data !== 'object' || !Array.isArray((data as { events?: unknown }).events)) {
      return null
    }
    const events = (data as { events: PayEvent[] }).events
    return events.filter(
      (e): e is PayEvent =>
        typeof e?.id === 'string' &&
        typeof e?.amount === 'number' &&
        typeof e?.ref === 'string',
    )
  } catch {
    return null
  }
}

/** Tell the backend an event was acknowledged / a release approved. */
export async function postAction(
  eventId: string,
  action: 'ack' | 'approve',
): Promise<boolean> {
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 1500)
    const res = await fetch(`${API_URL}/api/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, action }),
      signal: ctrl.signal,
    })
    clearTimeout(timer)
    return res.ok
  } catch {
    return false
  }
}
