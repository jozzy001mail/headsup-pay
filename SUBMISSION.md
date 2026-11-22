# HeadsUp Pay — submission description (draft)

**Track:** Messaging & News (Telegram) · Crypto & DeFi domain
**Event:** Heads Up: Even Realities Hackathon — https://dorahacks.io/hackathon/even-realities/detail

## Problem
Small-business owners who accept stablecoin payments have to keep
checking their phone to know whether a customer paid or an escrow is
ready to release. Every check breaks focus. "Did I get paid?" deserves
a glance, not a scroll.

## Solution
HeadsUp Pay puts agent-payment activity on the Even Realities G2
glasses. The JozzyPay Telegram bot sends a payment alert; the G2 app
shows it at a glance — invoice paid, escrow released, escrow ready —
and lets the owner act in seconds: tap to move on, double-tap to mark
read or approve a release, long-press to clear everything. The same
alert lands in Telegram, so the phone and the glasses always agree.

## Who it is for
Shop owners and freelancers who take stablecoin payments through
JozzyPay payment links or AgentPay escrow — people who work on their
feet and can't keep pulling out a phone.

## How it works
1. A customer pays a JozzyPay link (tUSD8, Aevum testnet) or an
   AgentPay escrow invoice (MockUSD, Base Sepolia).
2. The HeadsUp Pay backend ingests the payment event and sends the
   alert to the owner's Telegram.
3. The G2 app fetches the event feed and shows one event per screen on
   the 576×288 monochrome HUD.
4. The owner taps through events, double-taps to approve a release,
   and the approval is reported back to Telegram.

## Tech
Even Hub app (Vite + TypeScript + Even Hub SDK, text containers,
temple/ring input); zero-dependency Node backend (event feed, ingest,
Telegram Bot API); Telegram bot as the integration surface.

## What existed before 23 Nov 2026
JozzyPay (Aevum testnet payment links) and AgentPay (Base Sepolia
escrow), both by the same builder; the Even Hub minimal template and
SDK. All HeadsUp Pay code — HUD screens, backend, Telegram module —
was built for this hackathon.

## Demo
Video: `demo/headsup-pay-demo.mp4` — 1 min 40 s (limit 3 min), HUD
walkthrough plus the Telegram alert arriving alongside it. Not uploaded
to YouTube yet.
Repo: https://github.com/jozzy001mail/headsup-pay
