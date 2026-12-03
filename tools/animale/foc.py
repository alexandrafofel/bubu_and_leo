#!/usr/bin/env python3
"""I6 (3 December 2026): the fire of a monster that Câine has peed on twice. The Krea picture art/krea-ref/foc-krea.png
(google/nano-banana-2.1, 21:9, 2K; prompt in tools/animale/prompturi.md) has eight frames of one flame on pure black, one looping flicker.
This cuts them, puts them in cells of the same size (centered, on the same baseline) and turns the black into transparency:
alpha = the brightest channel, the color divided by it (the glow stays soft, nothing dark is left on screen).
Writes art/krea/anim_fire.png (one row of N cells). Run from the repo root, then python3 tools/pack-art.py and ./build.sh."""
import numpy as np
from PIL import Image
N, H = 8, 220                                   # frames, cell height in the game picture
src = np.asarray(Image.open('art/krea-ref/foc-krea.png').convert('RGB')).astype(np.float32) / 255
lum = src.max(axis=2)
cols = lum.max(axis=0) > 0.08
runs, x = [], 0
while x < len(cols):
    if cols[x]:
        s = x
        while x < len(cols) and cols[x]: x += 1
        runs.append([s, x])
    else: x += 1
while len(runs) > N:                            # an ember beside a flame: join the closest neighbours
    gaps = [runs[i + 1][0] - runs[i][1] for i in range(len(runs) - 1)]; i = int(np.argmin(gaps))
    runs[i] = [runs[i][0], runs[i + 1][1]]; del runs[i + 1]
assert len(runs) == N, runs
boxes = []
for s, e in runs:
    rows = np.where(lum[:, s:e].max(axis=1) > 0.08)[0]; boxes.append((s, e, rows[0], rows[-1] + 1))
w = max(e - s for s, e, _, _ in boxes) + 24; h = max(b - t for _, _, t, b in boxes) + 24
base = max(b for *_, b in boxes)                # the flames stand on the lowest bottom
cells = []
for s, e, t, b in boxes:
    cx = (s + e) // 2; x0 = cx - w // 2; y0 = base + 12 - h
    crop = np.zeros((h, w, 3), np.float32)
    ys, xs = slice(max(0, y0), y0 + h), slice(max(0, x0), x0 + w)
    part = src[ys, xs]; crop[ys.start - y0: ys.start - y0 + part.shape[0], xs.start - x0: xs.start - x0 + part.shape[1]] = part
    a = np.clip(crop.max(axis=2), 0, 1)
    a = np.clip((a - 0.04) / 0.96, 0, 1) ** 0.85             # no faint haze of the background, a soft edge
    rgb = np.where(a[..., None] > 1e-3, np.clip(crop / np.maximum(crop.max(axis=2, keepdims=True), 1e-3), 0, 1), 0)
    cells.append(np.dstack([rgb, a]))
sheet = np.concatenate(cells, axis=1)
im = Image.fromarray((sheet * 255).astype(np.uint8), 'RGBA')
s = H / h; cw = round(w * s); im = im.resize((cw * N, H), Image.LANCZOS)
im.save('art/krea/anim_fire.png'); print("art/krea/anim_fire.png", im.size, "cell", cw, H)
