// Telegram alert sender for HeadsUp Pay (Bot API, no dependencies).
//
// Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to send real alerts.
// Without them the sender runs in demo mode: it formats the exact
// message that would be sent and logs it, so the Telegram integration
// is testable end to end with no bot token and no account.
//
// This is the $1,000 Best Telegram integration surface: the same alert
// the glasses show also lands in the user's Telegram, and an approval
// made on the glasses is reported back there.

const TYPE_EMOJI = {
  invoice_paid: '💰',
  escrow_released: '✅',
  escrow_ready: '⏳',
  invoice_created: '🧾',
}

const TYPE_WORDS = {
  invoice_paid: 'Invoice paid',
  escrow_released: 'Escrow released',
  escrow_ready: 'Escrow ready to release',
  invoice_created: 'Invoice created',
}

export function formatEventMessage(event) {
  const emoji = TYPE_EMOJI[event.type] ?? '🔔'
  const words = TYPE_WORDS[event.type] ?? 'Payment event'
  return (
    `${emoji} ${words} — $${event.amount.toFixed(2)} ${event.currency}\n` +
    `${event.source} ${event.ref} · ${event.chain}`
  )
}

export function formatApprovalMessage(event) {
  return (
    `✅ Release approved on G2 — $${event.amount.toFixed(2)} ${event.currency}\n` +
    `${event.source} ${event.ref} · ${event.chain}\n` +
    `(demo approval signal — on-chain release still needs the merchant wallet)`
  )
}

export function telegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)
}

/** Send a message; in demo mode (no token) log it and report sent:false. */
export async function sendTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) {
    console.log('[telegram demo] would send:\n' + text)
    return { sent: false, demo: true }
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return { sent: false, error: data?.description ?? `HTTP ${res.status}` }
    return { sent: true, messageId: data?.result?.message_id }
  } catch (err) {
    return { sent: false, error: String(err) }
  }
}
