// Demo/testnet event seed for HeadsUp Pay.
//
// Seeded from real prior work (all testnet, no real money):
// - AgentPay invoice #0 ended RELEASED on Base Sepolia, verified live
//   2026-11-17 (escrow 0xCaFa05aAc1CEDa6d51425480f7eCE7770aD4700E).
// - JozzyPay demo invoices run on tUSD8 (Aevum testnet, chain 44005,
//   token 0x456569838f1d43009A91ebA4263147Afd7233483).
// The server labels these DEMO. Live events ingested through
// POST /api/event replace them in the feed.

export function demoEvents(now = Date.now()) {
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
