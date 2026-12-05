#!/usr/bin/env python3
"""Winter (5 December 2026): a sheet of frames from a Krea clip, for the game.
The clip (Seedance 2.5, on green, prompts in tools/iarna/prompturi.md) is cut with tools/animale/cadre.py first. This tool takes
N frames between i and j (a loop: the last frame of the clip is the first), brings them to the scale of a game picture (the
character as tall as in it, measured on the frames given with --measure), puts the feet in the middle of the bottom of each cell
and writes art/krea/<name>.png: one row of N cells. It prints the row for CONFIG.winter.films.
  python3 tools/iarna/foaie.py DIR --still kid_penguin_skate --name anim_skate_penguin --n 16 [--range 0:120] [--measure 0:3]"""
import argparse, os, sys, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'animale'))
from banda import load, box

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--still', required=True); ap.add_argument('--name', required=True)
    ap.add_argument('--n', type=int, default=16); ap.add_argument('--range', default=''); ap.add_argument('--measure', default='0:3')
    ap.add_argument('--floor', type=int, default=8); ap.add_argument('--fixed', action='store_true', help='keep the place of each frame (the character moves in the clip: falling)')
    A = ap.parse_args()
    sp = np.array(Image.open(os.path.join(ROOT, 'art', 'krea', A.still + '.png')).convert('RGBA'))
    sb = box(sp); stand = sb[3] - sb[1]
    fr = load(A.dir)
    i, j = [int(x) for x in A.range.split(':')] if A.range else (0, len(fr) - 1)
    idx = [int(round(i + q * (j - i) / A.n)) for q in range(A.n)]
    m0, m1 = [int(x) for x in A.measure.split(':')]
    hh = float(np.median([box(fr[q])[3] - box(fr[q])[1] for q in range(m0, m1)])); sc = stand / hh
    bx = [box(fr[q]) for q in idx]
    gy = float(np.percentile([b[3] for b in bx], 90)) if not A.fixed else float(np.median([box(fr[q])[3] for q in range(m0, m1)]))
    cen = lambda f: float(np.where(f[..., 3] > 128)[1].mean())
    fx = float(np.median([cen(fr[q]) for q in (idx if not A.fixed else range(m0, m1))]))
    W = int(np.ceil(2 * max(max(fx - b[0], b[2] - fx) for b in bx) * sc + 30)); W += W % 2
    top = min(b[1] for b in bx); H = int(np.ceil((gy - top) * sc + A.floor + 20))
    strip = Image.new('RGBA', (W * A.n, H), (0, 0, 0, 0)); cut = 0
    for q, f in enumerate(idx):
        im = Image.fromarray(fr[f]); im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
        ox = W / 2 - fx * sc; oy = H - A.floor - gy * sc
        cell = Image.new('RGBA', (W, H), (0, 0, 0, 0)); cell.alpha_composite(im, (round(ox), round(oy)))
        a = np.array(cell)[..., 3]; cut = max(cut, a[0].max(), a[:, 0].max(), a[:, -1].max())
        strip.alpha_composite(cell, (q * W, 0))
    out = os.path.join(ROOT, 'art', 'krea', A.name + '.png'); strip.save(out)
    print(out, 'frames', idx[0], '...', idx[-1], 'scale', round(sc, 3), 'TAIAT!' if cut > 40 else 'ok')
    print("CONFIG.winter.films: %s: { n: %d, cell: [%d, %d], floor: %d, stand: %d }," % (A.name, A.n, W, H, A.floor, stand))

if __name__ == '__main__': main()
