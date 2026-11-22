# HeadsUp Pay — agent payments, at a glance on G2

**Even Realities "Heads Up" Hackathon 2026** — Messaging & News track
(Telegram), Crypto & DeFi domain. Solo entry by Joshua Owoade
(jozzy001mail), Nigeria. Built 22–29 Nov 2026.

Phones pull you out of the moment. HeadsUp Pay puts your agent-payment
activity on the Even Realities G2 glasses: invoice paid, escrow released,
escrow ready — one glance, one tap to act, and the same alert in your
Telegram.

## The problem

Small-business owners who take stablecoin payments (JozzyPay payment
links, AgentPay escrow) have to keep checking their phone to know whether
a customer paid or an escrow is ready to release. Every check breaks
focus. The money moment — "did I get paid?" — deserves a glance, not a
scroll.

## What it does

- **Summary screen** — money in today, event count, unread count.
- **One event per screen** — type, amount, rail (JozzyPay / AgentPay),
  invoice number, chain, age. Tap cycles; the screen never shows more
  than one thing.
- **Read and write** — tap to move on, double-tap to mark read. On a
  release-ready escrow, double-tap opens a confirm screen; one tap
  approves the release and the approval is reported back to Telegram.
  Long-press marks everything read. Double-tap on the summary exits.
- **Telegram-linked** — the same alert the glasses show is sent to the
  user's Telegram by the backend bot (demo mode without a token logs the
  exact message instead of sending it). This is the entry for the
  **Best Telegram integration** special prize ($1,000).

## How it works

```
JozzyPay / AgentPay (testnet rails)
        │  payment events (webhook / ingest)
        ▼
HeadsUp Pay backend (server/) ──► Telegram bot alert
        │  GET /api/events
        ▼
G2 glasses (Even Hub app) — 576×288 monochrome HUD
        │  tap / double-tap / long-press
        ▼
POST /api/action — ack / approve (demo signal, never moves funds)
```

- **Glasses app** (`src/`, Vite + TypeScript + `@evenrealities/even_hub_sdk`):
  text containers on the 576×288 display, temple/ring input, live events
  from the backend with embedded demo events as fallback.
- **Backend** (`server/`, zero-dependency Node): event feed, ingest,
  summary, actions, Telegram Bot API sender. Run `npm run server`.
- **Demo data** is testnet only: AgentPay invoice #0 ($100 MockUSD,
  RELEASED on Base Sepolia, verified live 17 Nov 2026) and JozzyPay demo
  invoices in tUSD8 (Aevum testnet, chain 44005).

## Run it

```bash
# Glasses app (needs the Even Hub tooling + simulator)
npm install
npm run dev          # Vite on http://localhost:5173
npm run simulate     # Even Hub simulator pointed at the dev server

# Backend (no dependencies)
npm run server       # http://localhost:3001
npm run test:server  # 6 tests, node:test

# Pack for distribution
npm run pack         # produces dist + .ehpk
```

Set `VITE_HEADUP_API_URL` to point the glasses at a deployed backend,
and `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` to send real Telegram
alerts (without them the bot runs in demo mode and logs messages).

## Track choice — why Messaging & News

The rules say to use only the apps listed in your track. Telegram is a
listed app in Messaging & News, and it is the integration surface of
this project: the JozzyPay bot's payment alerts are Telegram messages,
the G2 app reads them, and the user acts on them (acknowledge / approve)
from the glasses. The payment rails (JozzyPay, AgentPay) are the
builder's own prior work, disclosed below — they are the *content* of
the Telegram messages, not a third-party service being integrated.

## What existed before 23 Nov 2026 (prior work, disclosed)

- **JozzyPay** (https://github.com/jozzy001mail/JozzyPay) — stablecoin
  payment links on Aevum testnet (tUSD8
  `0x456569838f1d43009A91ebA4263147Afd7233483`), built 16 Nov 2026.
- **AgentPay** (https://github.com/jozzy001mail/agentpay) — Foundry
  escrow + dashboard on Base Sepolia (escrow
  `0xCaFa05aAc1CEDa6d51425480f7eCE7770aD4700E`, MockUSD
  `0x63E19d83d3d983021eB96b3f5405acA21cD6530C`), built 17 Nov 2026.
- The Even Hub `minimal` template scaffold (official starter) and the
  Even Hub SDK. Everything HeadsUp-specific — the HUD screens, the
  backend, the Telegram bot module, the event model — was built for
  this hackathon.

## Honest notes

- **Testnet/demo only.** All money shown is testnet tokens with no
  value. The G2 "approve release" is a demo approval signal to the
  backend and Telegram — it never moves funds on-chain. A real release
  still needs the merchant's wallet signature on the escrow contract.
- **No custody, no keys.** The app never asks for a seed phrase or
  private key, never holds user funds, and ships no API keys or secrets.
- **Verification status (22 Nov):** backend tests pass 6/6 and the live
  server smoke-tested clean. The Vite app has NOT been type-checked or
  built yet and the simulator screenshots are pending an `npm install`
  run — see BUILD-PLAN.md.

## Submission

- Track: Messaging & News (Telegram) · Crypto & DeFi domain
- Demo video: `demo/headsup-pay-demo.mp4` — 1 min 40 s, 1280×720
  (limit 3 min). HUD frames are the app's own screen text rendered at
  576×288, not simulator footage; upload pack in `demo/upload-pack.md`;
  not uploaded to YouTube yet.
- Event: https://dorahacks.io/hackathon/even-realities/detail

## Licence

MIT — see LICENSE.
