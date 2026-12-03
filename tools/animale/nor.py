#!/usr/bin/env python3
"""I5 (3 December 2026): the puffs of Lola's cloud. The Krea picture art/krea-ref/nor-krea.png (google/nano-banana-2.1, 21:9, 2K;
prompt in tools/animale/prompturi.md) has eight soft green puffs on pure black. This cuts them, puts each in a square cell of the same
size (centered) and turns the black into transparency: alpha = the brightest channel, the colour divided by it, so the puff stays soft
and nothing dark is left on screen. Writes art/krea/anim_fart.png (one row of 8 cells; fartPuff in src/076-pets.js picks one).
Run from the repo root, then python3 tools/pack-art.py and ./build.sh."""
import numpy as np
from PIL import Image
N, H = 8, 160                                   # puffs, cell size in the game picture
src = np.asarray(Image.open('art/krea-ref/nor-krea.png').convert('RGB')).astype(np.float32) / 255
lum = src.max(axis=2)
cols = lum.max(axis=0) > 0.08
runs, x = [], 0
while x < len(cols):
    if cols[x]:
        s = x
        while x < len(cols) and cols[x]: x += 1
        runs.append([s, x])
    else: x += 1
runs = [r for r in runs if r[1] - r[0] > 12]    # no stray specks
while len(runs) > N:                            # two bits of one puff: join the closest neighbours
    gaps = [runs[i + 1][0] - runs[i][1] for i in range(len(runs) - 1)]; i = int(np.argmin(gaps))
    runs[i] = [runs[i][0], runs[i + 1][1]]; del runs[i + 1]
assert len(runs) == N, runs
boxes = []
for s, e in runs:
    rows = np.where(lum[:, s:e].max(axis=1) > 0.08)[0]; boxes.append((s, e, rows[0], rows[-1] + 1))
side = max(max(e - s, b - t) for s, e, t, b in boxes) + 24
cells = []
for s, e, t, b in boxes:
    cx, cy = (s + e) // 2, (t + b) // 2; x0, y0 = cx - side // 2, cy - side // 2
    crop = np.zeros((side, side, 3), np.float32)
    ys, xs = slice(max(0, y0), y0 + side), slice(max(0, x0), x0 + side)
    part = src[ys, xs]; crop[ys.start - y0: ys.start - y0 + part.shape[0], xs.start - x0: xs.start - x0 + part.shape[1]] = part
    a = np.clip((crop.max(axis=2) - 0.04) / 0.96, 0, 1) ** 0.8
    rgb = np.where(a[..., None] > 1e-3, np.clip(crop / np.maximum(crop.max(axis=2, keepdims=True), 1e-3), 0, 1), 0)
    cells.append(np.dstack([rgb, a]))
im = Image.fromarray((np.concatenate(cells, axis=1) * 255).astype(np.uint8), 'RGBA').resize((H * N, H), Image.LANCZOS)
im.save('art/krea/anim_fart.png'); print('art/krea/anim_fart.png', im.size)
