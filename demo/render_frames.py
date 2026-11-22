#!/usr/bin/env python3
"""Render HeadsUp Pay demo frames (1280x720).

HUD frames reconstruct the real G2 screens (576x288 monochrome green)
exactly as the app renders them; title/diagram cards are plain PIL
drawings. No AI-generated imagery — every pixel here is drawn from the
app's own screen text, so the video shows the real UI.
"""
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'frames')
os.makedirs(OUT, exist_ok=True)

W, H = 1280, 720
BG = (35, 35, 35)          # companion-page dark surface
FG = (229, 229, 229)       # near-white text
GREEN = (46, 255, 106)     # G2 monochrome green
DIM_GREEN = (110, 190, 140)
BLACK = (0, 0, 0)
CARD = (46, 46, 46)

MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
MONO_B = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
SANS_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def font(path, size):
    return ImageFont.truetype(path, size)


def center_text(draw, y, text, fnt, fill, width=W):
    bbox = draw.textbbox((0, 0), text, font=fnt)
    tw = bbox[2] - bbox[0]
    draw.text(((width - tw) // 2, y), text, font=fnt, fill=fill)


def title_card(name, big, small, accent=True):
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)
    if accent:
        d.rectangle([140, 330, 1140, 336], fill=GREEN)
    center_text(d, 250, big, font(SANS_B, 72), FG)
    center_text(d, 370, small, font(SANS, 30), (170, 170, 170))
    img.save(os.path.join(OUT, name))


def hud_frame(name, lines, label):
    """Render a 576x288 HUD, upscale 2x, centre on a 1280x720 frame."""
    hud = Image.new('RGB', (576, 288), BLACK)
    d = ImageDraw.Draw(hud)
    fnt = font(MONO, 21)
    y = 14
    for line in lines:
        d.text((14, y), line, font=fnt, fill=GREEN)
        y += 30
    hud2 = hud.resize((1152, 576), Image.LANCZOS)
    img = Image.new('RGB', (W, H), (10, 10, 10))
    d2 = ImageDraw.Draw(img)
    d2.rectangle([64 - 2, 72 - 2, 64 + 1152 + 2, 72 + 576 + 2], outline=DIM_GREEN, width=2)
    img.paste(hud2, (64, 72))
    center_text(d2, 30, label, font(MONO, 22), DIM_GREEN)
    img.save(os.path.join(OUT, name))


def telegram_frame(name):
    img = Image.new('RGB', (W, H), (10, 10, 10))
    d = ImageDraw.Draw(img)
    center_text(d, 30, 'TELEGRAM · HEADSUP PAY BOT', font(MONO, 22), DIM_GREEN)
    # phone-ish panel
    d.rounded_rectangle([340, 90, 940, 640], radius=28, fill=(24, 24, 24), outline=(70, 70, 70), width=2)
    d.text((380, 120), 'HeadsUp Pay bot', font=font(SANS_B, 30), fill=FG)
    d.text((380, 158), 'online', font=font(SANS, 22), fill=DIM_GREEN)
    bubbles = [
        ('Invoice paid — $50.00 tUSD8', 'JozzyPay #1042 · Aevum testnet', 230),
        ('Release approved on G2 — $250.00', 'AgentPay #7 · Base Sepolia', 390),
    ]
    for line1, line2, y in bubbles:
        d.rounded_rectangle([380, y, 900, y + 110], radius=18, fill=(38, 80, 52))
        d.text((404, y + 18), line1, font=font(SANS, 26), fill=(235, 255, 240))
        d.text((404, y + 58), line2, font=font(SANS, 22), fill=(190, 220, 200))
    img.save(os.path.join(OUT, name))


def how_frame(name):
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)
    center_text(d, 60, 'HOW IT WORKS', font(SANS_B, 44), FG)
    boxes = [
        (70, 260, 360, 420, 'JozzyPay', 'tUSD8 · Aevum'),
        (70, 470, 360, 630, 'AgentPay', 'MockUSD · Base Sepolia'),
        (460, 330, 820, 560, 'HeadsUp backend', 'events · actions'),
        (920, 260, 1210, 420, 'Telegram', 'alerts'),
        (920, 470, 1210, 630, 'G2 glasses', 'glance · tap'),
    ]
    for x0, y0, x1, y1, t1, t2 in boxes:
        d.rounded_rectangle([x0, y0, x1, y1], radius=16, fill=CARD, outline=GREEN, width=2)
        cx = (x0 + x1) // 2
        for txt, yy, fnt, col in ((t1, y0 + 42, font(SANS_B, 30), FG), (t2, y0 + 92, font(SANS, 20), (170, 170, 170))):
            bb = d.textbbox((0, 0), txt, font=fnt)
            d.text((cx - (bb[2] - bb[0]) // 2, yy), txt, font=fnt, fill=col)
    # arrows: rails -> backend, backend -> telegram, backend -> glasses
    for (x0, y0, x1, y1) in ((360, 340, 460, 400), (360, 550, 460, 490), (820, 400, 920, 340), (820, 490, 920, 550)):
        d.line([(x0, y0), (x1, y1)], fill=GREEN, width=4)
        d.polygon([(x1, y1), (x1 - 16, y1 - 8), (x1 - 16, y1 + 8)], fill=GREEN)
    img.save(os.path.join(OUT, name))


# --- title / problem / what / close cards ---
title_card('f01_title.png', 'HeadsUp Pay', 'Agent payments, at a glance, on G2')
title_card('f02_problem.png', 'Did I get paid?', 'Every check breaks your focus')
title_card('f03_what.png', 'One glance. One tap.', 'Invoice paid · Escrow released · Escrow ready')
title_card('f09_close.png', 'HeadsUp Pay', 'Messaging & News · github.com/jozzy001mail/headsup-pay')

# --- HUD frames: exact screen text from src/screens.ts ---
hud_frame('f04_hud_summary.png', [
    'HEADSUP PAY',
    '',
    'Today: $175.00 in · 5 events',
    '2 unread · Telegram demo',
    '',
    'Tap: next event · 2x tap: exit',
], 'G2 DISPLAY · 576 × 288')
hud_frame('f05_hud_event.png', [
    'INVOICE PAID  2/5',
    '',
    '$50.00 tUSD8',
    'JozzyPay #1042 · Aevum testnet',
    '12m ago · UNREAD',
    '',
    'Tap: next · 2x tap: mark read',
], 'G2 DISPLAY · 576 × 288')
hud_frame('f06_hud_confirm.png', [
    'APPROVE RELEASE?',
    '',
    '$250.00 MockUSD',
    'AgentPay #7',
    '',
    'Tap: CONFIRM · 2x tap: cancel',
], 'G2 DISPLAY · 576 × 288')

telegram_frame('f07_telegram.png')
how_frame('f08_how.png')

print('frames written to', OUT)
for f in sorted(os.listdir(OUT)):
    print(' ', f)
