// HeadsUp Pay — G2 HUD app.
//
// Screens: summary -> one screen per payment event -> (confirm for a
// release-ready escrow) -> done -> summary. The glasses show one thing
// at a time; the phone companion page stays out of the way.
//
// Input (temple touchpad / R1 ring):
//   tap          advance / confirm on the confirm screen
//   double-tap   summary: exit · event: approve-release flow or mark read
//                confirm: cancel · done: back to summary
//   long press   mark all events read
//
// Data: live events from the HeadsUp Pay backend when it answers,
// otherwise the embedded demo events (testnet data from JozzyPay /
// AgentPay, labelled DEMO on the summary screen).

import {
  waitForEvenAppBridge,
  TextContainerProperty,
  CreateStartUpPageContainer,
  TextContainerUpgrade,
  OsEventTypeList,
} from '@evenrealities/even_hub_sdk'
import {
  demoEvents,
  fetchLiveEvents,
  postAction,
  type PayEvent,
} from './events'
import { screenText, type Screen } from './screens'

const bridge = await waitForEvenAppBridge()

let events: PayEvent[] = demoEvents()
let live = false
let screen: Screen = { kind: 'summary' }

const liveEvents = await fetchLiveEvents()
if (liveEvents && liveEvents.length > 0) {
  events = liveEvents
  live = true
}

const mainText = new TextContainerProperty({
  xPosition: 0,
  yPosition: 0,
  width: 576,
  height: 288,
  borderWidth: 0,
  borderColor: 5,
  paddingLength: 4,
  containerID: 1,
  containerName: 'main',
  content: screenText(screen, events, live),
  isEventCapture: 1,
})

const created = await bridge.createStartUpPageContainer(
  new CreateStartUpPageContainer({
    containerTotalNum: 1,
    textObject: [mainText],
  }),
)
console.log('HeadsUp Pay page created:', created === 0 ? 'success' : `failed (${created})`)

function render(): void {
  bridge.textContainerUpgrade(
    new TextContainerUpgrade({
      containerID: 1,
      containerName: 'main',
      content: screenText(screen, events, live),
    }),
  )
}

function nextEventIndex(from: number): number {
  return events.length === 0 ? 0 : (from + 1) % events.length
}

async function onTap(): Promise<void> {
  switch (screen.kind) {
    case 'summary':
      screen = events.length > 0 ? { kind: 'event', index: 0 } : screen
      break
    case 'event': {
      const i = screen.index
      screen = { kind: 'event', index: nextEventIndex(i) }
      // Tapping past the last event returns to the summary.
      if (screen.index === 0) screen = { kind: 'summary' }
      break
    }
    case 'confirm': {
      // Tap confirms the release. This is a demo approval signal to the
      // backend/Telegram bot — it never moves funds on-chain by itself.
      const event = events[screen.index]
      const ok = await postAction(event.id, 'approve')
      event.type = 'escrow_released'
      event.read = true
      screen = {
        kind: 'done',
        message: ok ? 'Released ✓ · Telegram sent' : 'Released ✓ (offline)',
      }
      break
    }
    case 'done':
      screen = { kind: 'summary' }
      break
  }
  render()
}

async function onDoubleTap(): Promise<void> {
  switch (screen.kind) {
    case 'summary':
      // Double-tap on the summary exits, matching the Even Hub convention.
      await bridge.shutDownPageContainer(1)
      return
    case 'event': {
      const event = events[screen.index]
      if (event.type === 'escrow_ready') {
        screen = { kind: 'confirm', index: screen.index }
      } else {
        event.read = true
        await postAction(event.id, 'ack')
        screen = { kind: 'event', index: nextEventIndex(screen.index) }
        if (screen.index === 0) screen = { kind: 'summary' }
      }
      break
    }
    case 'confirm':
      // Cancel the approval, back to the event.
      screen = { kind: 'event', index: screen.index }
      break
    case 'done':
      screen = { kind: 'summary' }
      break
  }
  render()
}

function onLongPress(): void {
  events = events.map((e) => ({ ...e, read: true }))
  screen = { kind: 'done', message: 'All caught up ✓' }
  render()
}

// Reads the event type out of one envelope.
//
// CLICK_EVENT is 0, and protobuf omits zero-value fields on the wire, so a
// single tap arrives as an envelope whose `eventType` is `undefined`. The
// default has to be resolved INSIDE the envelope check. Writing
// `event.sysEvent?.eventType ?? OsEventTypeList.CLICK_EVENT` instead would
// read CLICK on events that carry no `sysEvent` at all, so every scroll,
// exit and audio frame would fire the tap handler.
function eventTypeOf(envelope?: { eventType?: OsEventTypeList }): OsEventTypeList | null {
  if (!envelope) return null
  return envelope.eventType ?? OsEventTypeList.CLICK_EVENT
}

// Event routing:
//   • Taps/double-taps/lifecycle come through `event.sysEvent`.
//     Scroll gestures come through `event.textEvent`. Never mix them.
//   • Double-tap is checked before tap.
//   • Long press arrives as a pair (start + release); act on the start.
const unsubscribe = bridge.onEvenHubEvent((event) => {
  const sysType = eventTypeOf(event.sysEvent)
  const textType = eventTypeOf(event.textEvent)

  if (
    sysType === OsEventTypeList.DOUBLE_CLICK_EVENT ||
    textType === OsEventTypeList.DOUBLE_CLICK_EVENT
  ) {
    void onDoubleTap()
    return
  }

  if (
    sysType === OsEventTypeList.LONG_PRESS_EVENT ||
    textType === OsEventTypeList.LONG_PRESS_EVENT
  ) {
    onLongPress()
    return
  }

  if (
    sysType === OsEventTypeList.CLICK_EVENT ||
    textType === OsEventTypeList.CLICK_EVENT
  ) {
    void onTap()
    return
  }

  if (
    sysType === OsEventTypeList.SYSTEM_EXIT_EVENT ||
    sysType === OsEventTypeList.ABNORMAL_EXIT_EVENT
  ) {
    unsubscribe()
  }
})
