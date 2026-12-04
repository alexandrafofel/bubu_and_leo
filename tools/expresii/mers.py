#!/usr/bin/env python3
"""I13 (4 December 2026): the walk of Boon, Killer and George, filmed with Krea.

Each clip (Seedance 2.5, 480p, 5 s, the game picture as reference, on green, walking "on an invisible treadmill"; prompts in
tools/expresii/prompturi.md) is cut into frames with tools/animale/cadre.py (the green taken out). This tool finds one walk cycle
(two frames that look the same, as tools/animale/banda.py does), brings every frame to the scale of the game picture (the same
height as the character in it), puts the feet at the middle of the bottom of each cell and writes art/krea/walk_<name>.png:
one row of N cells. It prints the numbers for CONFIG.look.face.walk.
  python3 tools/expresii/mers.py boon DIR [--loop auto|i:j] [--n 12] [--name walk_boon]"""
import argparse, glob, os, sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'animale'))
from banda import load, box, find_loop          # the same frames and the same search for a cycle as the pets
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('hero'); ap.add_argument('dir')
    ap.add_argument('--loop', default='auto'); ap.add_argument('--n', type=int, default=12)
    ap.add_argument('--pmin', type=int, default=14); ap.add_argument('--pmax', type=int, default=40); ap.add_argument('--name', default='')
    ap.add_argument('--olive', action='store_true', help='also take out the olive contact shadow of the green floor at the feet (not for Boon: his feet are yellow-green)')
    ap.add_argument('--ax', type=float, default=0.5, help='where the game draws the feet of the picture, across its width (as in drawBoon: 0.62)')
    A = ap.parse_args()
    sp = np.array(Image.open(os.path.join(ROOT, 'art', 'krea', A.hero + '.png')).convert('RGBA'))
    sb = box(sp); stand = sb[3] - sb[1]                                   # how tall the character is in the game picture
    fr = load(A.dir)
    if A.loop == 'auto': d, i, j = find_loop(fr, A.pmin, A.pmax); print('loop', i, j, 'diff', round(float(d), 2))
    else: i, j = [int(x) for x in A.loop.split(':')]
    idx = [int(round(i + q * (j - i) / A.n)) for q in range(A.n)]
    bx = [box(fr[q]) for q in idx]
    hh = float(np.median([b[3] - b[1] for b in bx])); sc = stand / hh      # the same height as in the game picture
    gy = float(np.percentile([b[3] for b in bx], 90))                    # the ground
    # the middle of the body (all of it, weighed), the same for every frame (median): it goes to the middle of each cell. The game
    # picture has its own middle, cx pixels right of the point where the game puts the feet (ax): the frame is drawn that much over.
    cen = lambda f: float(np.where(f[..., 3] > 128)[1].mean())
    fx = float(np.median([cen(fr[q]) for q in idx]))
    cx = cen(sp) - A.ax * sp.shape[1]
    b0, b1 = box(fr[i]), box(fr[j]); drift = ((b1[0] + b1[2]) - (b0[0] + b0[2])) / 2      # a slow slide during the cycle is taken out
    W = int(np.ceil(2 * max(max(fx - b[0], b[2] - fx) for b in bx) * sc + 40)); W += W % 2      # as wide as the farthest side, both ways
    H = int(np.ceil(hh * sc * 1.25 + 30)); floor = 8
    strip = Image.new('RGBA', (W * A.n, H), (0, 0, 0, 0)); cut = 0
    for q, f in enumerate(idx):
        im = Image.fromarray(fr[f]); im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
        ox = W / 2 - (fx + drift * q / A.n) * sc; oy = H - floor - gy * sc
        cell = Image.new('RGBA', (W, H), (0, 0, 0, 0)); cell.alpha_composite(im, (round(ox), round(oy)))
        ca = np.array(cell); band = slice(H - floor - int(hh * sc * 0.08), H)                  # what is left of the green floor at the feet:
        weak = ca[band, :, 3] < 170
        if A.olive:                                                                          # the shadow of the green floor: olive, dull
            hsv = cv2.cvtColor(np.ascontiguousarray(ca[band, :, :3]), cv2.COLOR_RGB2HSV).astype(np.float32)
            weak |= (hsv[..., 0] >= 22) & (hsv[..., 0] <= 48) & (hsv[..., 2] < 175)
        ca[band][weak] = 0; cell = Image.fromarray(ca)                                       # a pale smear under the feet (the feet themselves are solid)
        a = np.array(cell)[..., 3]; cut = max(cut, a[0].max(), a[:, 0].max(), a[:, -1].max())
        strip.alpha_composite(cell, (q * W, 0))
    name = A.name or 'walk_' + A.hero
    out = os.path.join(ROOT, 'art', 'krea', name + '.png'); strip.save(out)
    print(out, 'frames', idx, 'scale', round(sc, 3), 'cell', W, H, 'floor', floor, 'stand', stand, 'TAIAT!' if cut > 40 else 'ok')
    print("CONFIG.look.face.walk: %s: { sheet: '%s', n: %d, cell: [%d, %d], floor: %d, cx: %.1f }" % (A.hero, name, A.n, W, H, floor, cx))

if __name__ == '__main__': main()
