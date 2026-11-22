// HUD screen text for HeadsUp Pay.
//
// The G2 display is 576 x 288, monochrome. Every screen is one thing,
// a few words, one action. Text is plain lines — the SDK renders it in
// a single text container, so line breaks and short words are the whole
// design system.

import { ageLabel, money, summarise, type PayEvent, type PaySummary } from './events'

export type Screen =
  | { kind: 'summary' }
  | { kind: 'event'; index: number }
  | { kind: 'confirm'; index: number }
  | { kind: 'done'; message: string }

export const TYPE_LINES: Record<PayEvent['type'], string> = {
  invoice_paid: 'INVOICE PAID',
  escrow_released: 'ESCROW RELEASED',
  escrow_ready: 'ESCROW READY',
  invoice_created: 'INVOICE CREATED',
}

export function summaryText(
  events: PayEvent[],
  summary: PaySummary,
  live: boolean,
): string {
  return [
    'HEADSUP PAY',
    '',
    `Today: ${money(summary.totalIn)} in · ${summary.count} events`,
    `${summary.unread} unread · Telegram ${live ? 'linked' : 'demo'}`,
    '',
    'Tap: next event · 2x tap: exit',
  ].join('\n')
}

export function eventText(event: PayEvent, index: number, total: number): string {
  const lines = [
    `${TYPE_LINES[event.type]}  ${index + 1}/${total}`,
    '',
    `${money(event.amount)} ${event.currency}`,
    `${event.source} ${event.ref} · ${event.chain}`,
    `${ageLabel(event.ts)}${event.read ? '' : ' · UNREAD'}`,
    '',
  ]
  if (event.type === 'escrow_ready') {
    lines.push('2x tap: approve release')
    lines.push('Tap: next')
  } else {
    lines.push('Tap: next · 2x tap: mark read')
  }
  return lines.join('\n')
}

export function confirmText(event: PayEvent): string {
  return [
    'APPROVE RELEASE?',
    '',
    `${money(event.amount)} ${event.currency}`,
    `${event.source} ${event.ref}`,
    '',
    'Tap: CONFIRM · 2x tap: cancel',
  ].join('\n')
}

export function doneText(message: string): string {
  return ['', message, '', 'Tap: back to summary'].join('\n')
}

export function screenText(screen: Screen, events: PayEvent[], live: boolean): string {
  switch (screen.kind) {
    case 'summary':
      return summaryText(events, summarise(events), live)
    case 'event':
      return eventText(events[screen.index], screen.index, events.length)
    case 'confirm':
      return confirmText(events[screen.index])
    case 'done':
      return doneText(screen.message)
  }
}
