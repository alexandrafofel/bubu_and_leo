#!/usr/bin/env python3
"""I13 (4 December 2026): the inputs for Krea. Each character picture of the game (art/krea/<name>.png) is put on a flat cream
background, centered on a canvas with a simple aspect ratio, and made 4x (or so) bigger, so that Krea (google/nano-banana-2.1)
can change only its face. The geometry of each canvas is written to tools/expresii/geom.json: fete.py uses it to bring the
answers of Krea back onto the game picture, pixel for pixel. Run from the repo root: python3 tools/expresii/pregatire.py OUT"""
import json, sys
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fete/in'
BG = (245, 235, 218)                     # flat cream, no colour of the characters
CANVAS = {'boon': (300, 300, 4), 'killer': (280, 280, 4), 'george': (432, 540, 2.4)}      # width, height (sprite pixels), how much bigger
geom = {}
for n, (W, H, k) in CANVAS.items():
    im = Image.open(f'art/krea/{n}.png').convert('RGBA')
    x0, y0 = (W - im.width) // 2, (H - im.height) // 2
    cv = Image.new('RGBA', (W, H), BG + (255,)); cv.alpha_composite(im, (x0, y0))
    big = cv.convert('RGB').resize((round(W * k), round(H * k)), Image.LANCZOS)
    big.save(f'{OUT}/{n}.png'); geom[n] = {'W': W, 'H': H, 'k': k, 'x0': x0, 'y0': y0, 'w': im.width, 'h': im.height}
    print(n, big.size)
json.dump(geom, open('tools/expresii/geom.json', 'w'), indent=1)
