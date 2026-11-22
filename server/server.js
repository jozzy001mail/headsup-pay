// HeadsUp Pay backend — zero-dependency Node HTTP server.
//
// Serves the payment-event feed the G2 app reads, ingests new events,
// and mirrors every alert to Telegram (demo mode without a bot token).
// Read-only for money: it never holds funds, never signs, and an
// approval from the glasses is a demo signal, not an on-chain release.
//
//   GET  /                 service info
//   GET  /api/events       { events, source: 'demo' | 'live' }
//   GET  /api/summary      { totalIn, count, unread, currency }
//   POST /api/event        ingest {type, amount, currency, source, ref, chain}
//   POST /api/action       {eventId, action: 'ack' | 'approve'}
//
//   PORT (default 3001) · TELEGRAM_BOT_TOKEN · TELEGRAM_CHAT_ID

import { createServer } from 'node:http'
import { EventStore, summarise, validateEvent } from './store.js'
import { formatEventMessage, formatApprovalMessage, sendTelegram, telegramConfigured } from './telegram.js'

export function createApp(store = new EventStore()) {
  return createServer(async (req, res) => {
    // The Even Hub WebView fetches this API cross-origin; keep it open
    // for demo purposes. A production deploy should restrict the origin.
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    if (req.method === 'OPTIONS') {
      res.writeHead(204)
      res.end()
      return
    }

    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
    const json = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(body))
    }
    const readBody = () =>
      new Promise((resolve, reject) => {
        let raw = ''
        req.on('data', (chunk) => {
          raw += chunk
          if (raw.length > 1e6) req.destroy()
        })
        req.on('end', () => {
          try {
            resolve(raw ? JSON.parse(raw) : {})
          } catch {
            reject(new Error('invalid JSON'))
          }
        })
        req.on('error', reject)
      })

    try {
      if (req.method === 'GET' && url.pathname === '/') {
        json(200, {
          service: 'headsup-pay',
          version: '0.1.0',
          telegram: telegramConfigured() ? 'live' : 'demo',
          events: store.list().length,
        })
        return
      }

      if (req.method === 'GET' && url.pathname === '/api/events') {
        json(200, { events: store.list(), source: 'live' })
        return
      }

      if (req.method === 'GET' && url.pathname === '/api/summary') {
        json(200, summarise(store.list()))
        return
      }

      if (req.method === 'POST' && url.pathname === '/api/event') {
        const body = await readBody()
        const err = validateEvent(body)
        if (err) {
          json(400, { error: err })
          return
        }
        const { event } = store.add(body)
        // Mirror the alert to Telegram (demo mode logs it if no token).
        sendTelegram(formatEventMessage(event)).catch(() => {})
        json(201, { event })
        return
      }

      if (req.method === 'POST' && url.pathname === '/api/action') {
        const body = await readBody()
        const { event, error } = store.act(body?.eventId, body?.action)
        if (error) {
          json(400, { error })
          return
        }
        if (body.action === 'approve') {
          sendTelegram(formatApprovalMessage(event)).catch(() => {})
        }
        json(200, { event })
        return
      }

      json(404, { error: 'not found' })
    } catch (err) {
      json(400, { error: err.message })
    }
  })
}

const PORT = Number(process.env.PORT ?? 3001)
if (import.meta.url === `file://${process.argv[1]}`) {
  const server = createApp()
  server.listen(PORT, () => {
    console.log(`HeadsUp Pay backend on http://localhost:${PORT} (telegram: ${telegramConfigured() ? 'live' : 'demo'})`)
  })
}
