#!/usr/bin/env python3
"""Lola si Caine, miscarea reala: face o banda de cadre (art/krea/anim_<animal>_<miscare>.png) din cadrele taiate de cadre.py.
  python3 tools/animale/banda.py dog walk DIR --loop auto --n 12            un ciclu de mers gasit singur, 12 cadre
  python3 tools/animale/banda.py dog idle DIR --loop 10:70 --n 20           cadrele 10..70, 20 dintre ele (in joc merg dus-intors)
  python3 tools/animale/banda.py dog idle DIR --ref                         doar masoara animalul care sta (inaltimea si aria): se ruleaza primul
Toate benzile unui animal au aceeasi marime de celula si aceeasi scara: animalul care sta are STAND pixeli inaltime.
Scrie numarul de cadre; el se pune in CONFIG.pets.anim (src/01-config.js)."""
import argparse, glob, json, os, numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# the cell of each animal, in pixels: width, height, how tall the standing animal is, how far the ground is from the bottom
CELL = {'dog': dict(w=340, h=236, stand=168, floor=10), 'lola': dict(w=300, h=200, stand=140, floor=8)}
REF = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'masura.json')      # the standing animal of each idle clip: bbox height and silhouette area

def load(d):
    fs = sorted(glob.glob(os.path.join(d, '[0-9][0-9][0-9].png'))); return [np.array(Image.open(f)) for f in fs]
def box(im):
    ys, xs = np.where(im[..., 3] > 128); return xs.min(), ys.min(), xs.max(), ys.max()
def small(im):
    a = cv2.resize(im, (107, 60), interpolation=cv2.INTER_AREA).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; return a
def find_loop(fr, pmin, pmax):
    """Two frames that look the same, and whose next frames look the same too: one cycle of the walk lies between them."""
    S = [small(f) for f in fr]; best = None
    for i in range(4, len(S) - pmin - 3):
        for j in range(i + pmin, min(len(S) - 2, i + pmax + 1)):
            d = sum(np.abs(S[i + q] - S[j + q]).mean() for q in (0, 1, 2))
            if best is None or d < best[0]: best = (d, i, j)
    return best

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('animal'); ap.add_argument('move'); ap.add_argument('dir')
    ap.add_argument('--loop', default='auto'); ap.add_argument('--n', type=int, default=12); ap.add_argument('--pmin', type=int, default=10); ap.add_argument('--pmax', type=int, default=40)
    ap.add_argument('--frames', default='', help='the frames to take, by number (a,b,c...), instead of --loop / --n (I6: the leg goes up, stays, comes down)')
    ap.add_argument('--ref', action='store_true'); ap.add_argument('--scale', type=float, default=0, help='pixels of the clip -> pixels of the cell, instead of the measured one')
    A = ap.parse_args(); C = CELL[A.animal]; fr = load(A.dir)
    area = float(np.median([(f[..., 3] > 128).sum() for f in fr])); hh = float(np.median([box(f)[3] - box(f)[1] for f in fr]))
    ref = json.load(open(REF)) if os.path.exists(REF) else {}
    if A.ref:
        ref[A.animal] = {'h': hh, 'area': area}; json.dump(ref, open(REF, 'w'), indent=1); print('masura', A.animal, ref[A.animal]); return
    R = ref[A.animal]; sc = A.scale or C['stand'] / R['h'] * (R['area'] / area) ** 0.5       # the same animal has the same silhouette area in every clip
    if A.frames:
        idx = [int(x) for x in A.frames.split(',')]; A.n = len(idx); i, j = idx[0], idx[-1]
    else:
        if A.loop == 'auto': d, i, j = find_loop(fr, A.pmin, A.pmax); print('loop', i, j, 'diff', round(float(d), 2))
        else: i, j = [int(x) for x in A.loop.split(':')]
        idx = [int(round(i + q * (j - i) / A.n)) for q in range(A.n)]
    bx = [box(fr[q]) for q in idx]
    cx = float(np.median([(b[0] + b[2]) / 2 for b in bx])); gy = float(np.percentile([b[3] for b in bx], 90))      # the middle of the animal, and the ground
    b0, b1 = box(fr[i]), box(fr[j]); drift = ((b1[0] + b1[2]) - (b0[0] + b0[2])) / 2 if A.move in ('walk', 'run') else 0      # a slow slide during the cycle is taken out, so the loop does not jump
    cols = min(A.n, 8000 // C['w']); rows = (A.n + cols - 1) // cols          # long moves go on several rows: no picture wider than 8000 pixels
    strip = Image.new('RGBA', (C['w'] * cols, C['h'] * rows), (0, 0, 0, 0)); cut = 0
    for q, f in enumerate(idx):
        im = Image.fromarray(fr[f]); W, H = im.size
        im = im.resize((round(W * sc), round(H * sc)), Image.LANCZOS)
        ox = C['w'] / 2 - (cx + drift * q / A.n) * sc; oy = C['h'] - C['floor'] - gy * sc
        cell = Image.new('RGBA', (C['w'], C['h']), (0, 0, 0, 0)); cell.alpha_composite(im, (round(ox), round(oy)))
        a = np.array(cell)[..., 3]; cut = max(cut, a[0].max(), a[:, 0].max(), a[:, -1].max())
        strip.alpha_composite(cell, (q % cols * C['w'], q // cols * C['h']))
    out = os.path.join(ROOT, 'art', 'krea', 'anim_%s_%s.png' % (A.animal, A.move)); strip.save(out)
    print(out, 'n', A.n, 'frames', idx, 'scale', round(sc, 3), 'size', strip.size, 'TAIAT!' if cut > 40 else 'ok')

if __name__ == '__main__': main()
