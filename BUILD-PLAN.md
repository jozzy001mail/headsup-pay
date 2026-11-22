# HeadsUp Pay — build plan

## Goal
Glanceable G2 app for agent-payment alerts (JozzyPay / AgentPay) with a
Telegram-linked summary. Messaging & News track (Telegram), Crypto &
DeFi domain. Target: Crypto & DeFi track 1st ($1,250) and/or Best
Telegram integration ($1,000). Deadline 29 Nov 2026 20:59 WAT.

## Architecture
- `src/` — Even Hub app (Vite + TS + `@evenrealities/even_hub_sdk`).
  One text container (576×288), screens: summary → event → confirm →
  done. Input: tap / double-tap / long-press. Live events from the
  backend, embedded demo events as fallback.
- `server/` — zero-dependency Node backend: event feed, ingest,
  summary, actions, Telegram Bot API sender (fetch, no library).
  Persistence: `server/data/events.json` (best-effort).
- `demo/` — demo video + HUD frames.

## Status (22 Nov 2026)
- [x] Research: Even Hub docs, SDK, templates, simulator; DoraHacks
      event page verified: https://dorahacks.io/hackathon/even-realities/detail
- [x] G2 app written (`src/main.ts`, `src/events.ts`, `src/screens.ts`)
- [x] Backend written + 6/6 tests pass + live smoke test clean
      (GET /, /api/summary, POST /api/event, POST /api/action)
- [x] Demo video built: `demo/headsup-pay-demo.mp4` — 1 min 40 s,
      1280×720, 1.66 MB (HUD frames + Helio voiceover; frames are
      reconstructions of the app's screen text, not simulator footage;
      upload pack in `demo/upload-pack.md`)
- [ ] **BLOCKED — needs Owoade's plain-words go-ahead:** `npm install`
      + `npm run build` + simulator run. The starter-template content
      failed a system execution-risk check on 22 Nov; the install/build/
      simulator steps were not run. Once he says go, run:
      `npm install && npm run build && npm run dev` + `npm run simulate`,
      screenshot the HUD via the simulator automation API, and re-cut
      the demo video with real simulator footage if it differs.
- [ ] Register on DoraHacks (his step — parent's job, not mine):
      https://dorahacks.io/hackathon/even-realities/detail
- [ ] Upload demo video to YouTube (public, ≤ 3 min) — parent's job.
- [ ] Submit on DoraHacks before 29 Nov 20:59 WAT.

## Known limitations
- The app fetches the backend at `VITE_HEADUP_API_URL` (default
  `http://localhost:3001`). External calls must be whitelisted in
  `app.json` and pass CORS before production packaging — the exact
  whitelist schema was not confirmed; the demo runs on embedded demo
  events when the backend is unreachable.
- No live on-chain reader yet: the server serves the real historical
  events (AgentPay invoice #0 RELEASED, verified live 17 Nov) as seeded
  demo data. A live reader needs the AgentPay escrow ABI for an
  `eth_call` to Base Sepolia — a follow-up, not a blocker.
- The G2 "approve release" is a demo signal, never an on-chain release.
  Stated in the README and in the Telegram message itself.

## Verification log
- 22 Nov: `node --test server/server.test.js` — 6/6 pass.
- 22 Nov: live server smoke test — GET / (5 demo events), GET
  /api/summary (totalIn 175, count 5, unread 2), POST /api/event 201,
  POST /api/action approve (demo-1 escrow_ready → escrow_released).
- 22 Nov: tests initially polluted `server/data/events.json`; fixed by
  giving EventStore a data-file parameter and pointing tests at a temp
  file. Polluted file deleted; re-verified clean.
- Pending (blocked, see above): `tsc --noEmit && vite build`,
  simulator screenshots, `.ehpk` pack.
