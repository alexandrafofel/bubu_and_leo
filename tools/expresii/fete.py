#!/usr/bin/env python3
"""I13 (4 December 2026): the faces of Boon, Killer and George, from the Krea variants.

Krea (google/nano-banana-2.1) changed only the face of each game picture (tools/expresii/pregatire.py made the inputs,
the prompts are in tools/expresii/prompturi.md). This tool:
  1. lays every variant back exactly on its input (OpenCV ECC, an affine warp), shrinks it to the game picture and cuts it out;
  2. finds what changed: the pixels of the "eye" variants (blink, looks) make the eye core, the pixels of the "talk" variants
     make the mouth core; every other changed pixel belongs to the nearer core. So the eye zone and the mouth zone never touch
     and any eyes go with any mouth;
  3. evens out the colour of each patch with the ring around its zone (Krea shifts colours a little);
  4. writes art/krea/face_<name>.png: one row of eye patches, one row of mouth patches (each cell = the bounding box of
     its zone, alpha = the zone, soft at the edge), and src/0165-fete-data.js (FACE_DATA: where the zones are, the cell names).
  Where a variant shows only its background (the cream that touches the border), the game picture stays: no cream edges.
Run from the repo root: python3 tools/expresii/fete.py [RAW INP]   (by default art/krea-ref/fete: <name>_<variant>.jpg from Krea, <name>.jpg the inputs)"""
import json, sys
import numpy as np, cv2
from PIL import Image

RAW = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else 'art/krea-ref/fete'      # the Krea answers (kept as JPG)
INP = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('-') else 'art/krea-ref/fete'      # the inputs (pregatire.py)
import glob, os
open_any = lambda base: Image.open(next(p for p in (base + '.png', base + '.jpg') if os.path.exists(p)))
G = json.load(open('tools/expresii/geom.json'))
# which variants are eyes only, mouth only, or a whole face (both)
KIND = {
    'boon':   {'eyes': ['blink', 'up', 'down', 'back'], 'mouth': ['talk_a', 'talk_o', 'talk_e'], 'face': ['happy', 'angry', 'scared', 'sad', 'dizzy']},
    'killer': {'eyes': ['blink', 'left', 'right', 'up', 'down'], 'mouth': ['talk_a', 'talk_o', 'talk_e'], 'face': ['happy', 'angry', 'scared', 'sad', 'dizzy']},
    'george': {'eyes': ['blink', 'up', 'down'], 'mouth': ['shut', 'roar'], 'face': ['laugh', 'angry', 'hurt', 'dizzy']},
}

def align(base, var):
    """var (any size) warped onto base (the input picture): ECC with an affine model, on blurred grey pictures."""
    var = cv2.resize(var, (base.shape[1], base.shape[0]), interpolation=cv2.INTER_AREA)
    a = cv2.GaussianBlur(cv2.cvtColor(base, cv2.COLOR_RGB2GRAY), (0, 0), 3).astype(np.float32)
    b = cv2.GaussianBlur(cv2.cvtColor(var, cv2.COLOR_RGB2GRAY), (0, 0), 3).astype(np.float32)
    M = np.eye(2, 3, dtype=np.float32)
    try: _, M = cv2.findTransformECC(a, b, M, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), None, 5)
    except cv2.error: pass
    return cv2.warpAffine(var, M, (base.shape[1], base.shape[0]), flags=cv2.INTER_LINEAR + cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)

out = {}
for n, K in KIND.items():
    g = G[n]; W, H = g['W'], g['H']
    sprite = np.asarray(Image.open(f'art/krea/{n}.png').convert('RGBA')).astype(np.float32) / 255
    base_big = np.asarray(open_any(f'{INP}/{n}').convert('RGB'))
    sa = sprite[..., 3]
    # holes inside the outline (the gaps between Killer's teeth were cut out with the background): filled, in the face zones only
    inside = (sa > 0.5).astype(np.uint8); ff = inside.copy(); h_, w_ = ff.shape
    pad = np.zeros((h_ + 2, w_ + 2), np.uint8); pad[1:-1, 1:-1] = ff; mk = np.zeros((h_ + 4, w_ + 4), np.uint8)
    cv2.floodFill(pad, mk, (0, 0), 2); sa = np.maximum(sa, (pad[1:-1, 1:-1] == 0).astype(np.float32))
    bgs, owns = {}, {}
    def small(img, key=None):   # the input-size picture -> the game picture (cut out of the canvas); remembers the colour of its background
        s = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        if key:
            bgc = np.median(np.concatenate([s[:3].reshape(-1, 3), s[-3:].reshape(-1, 3), s[:, :3].reshape(-1, 3), s[:, -3:].reshape(-1, 3)]), axis=0)
            # the background = the pixels of the background colour that touch the border (an eye white inside the head is never background)
            m = (np.abs(s - bgc).max(axis=2) < 0.07).astype(np.uint8)
            pad = np.ones((m.shape[0] + 2, m.shape[1] + 2), np.uint8); pad[1:-1, 1:-1] = m      # a frame of background, to start from
            mk = np.zeros((pad.shape[0] + 2, pad.shape[1] + 2), np.uint8); cv2.floodFill(pad, mk, (0, 0), 2)
            outside = cv2.GaussianBlur((pad[1:-1, 1:-1] == 2).astype(np.float32), (0, 0), 0.7)
            owns[key] = (1 - outside)[g['y0']:g['y0'] + g['h'], g['x0']:g['x0'] + g['w']]
        return s[g['y0']:g['y0'] + g['h'], g['x0']:g['x0'] + g['w']]
    base = small(base_big)
    vars_ = {}
    for v in K['eyes'] + K['mouth'] + K['face']:
        vars_[v] = small(align(base_big, np.asarray(open_any(f'{RAW}/{n}_{v}').convert('RGB'))), v)
    def diff(v):          # where the variant changed (a little blurred, so thin lines count)
        d = np.abs(vars_[v] - base).max(axis=2)
        d = cv2.GaussianBlur(d, (0, 0), 0.8)
        return d > 0.09
    def clean(m, keep=1):  # the biggest blobs only (Krea redraws a few far pixels)
        n_, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
        if n_ <= 1: return m
        order = np.argsort(-st[1:, cv2.CC_STAT_AREA])[:keep] + 1
        return np.isin(lab, order)
    R = round(0.055 * g['h'])                               # how far from the eyes and the mouth an expression may reach (brows, a big jaw)
    eye_core = clean(np.any([diff(v) for v in K['eyes']], axis=0), 2)
    mouth_core = clean(np.any([diff(v) for v in K['mouth']], axis=0), 1)
    near = cv2.dilate((eye_core | mouth_core).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * R + 1, 2 * R + 1))) > 0
    allc = (np.any([diff(v) for v in K['eyes'] + K['mouth'] + K['face']], axis=0) & near) | eye_core | mouth_core      # the faces change near the eyes and the mouth
    de = cv2.distanceTransform((~eye_core).astype(np.uint8), cv2.DIST_L2, 3)
    dm = cv2.distanceTransform((~mouth_core).astype(np.uint8), cv2.DIST_L2, 3)
    grow = lambda m, r: cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))) > 0
    zone_e = grow(allc & (de <= dm), 3) & (de <= dm)
    zone_m = grow(allc & (dm < de), 3) & (dm < de)
    if '--debug' in sys.argv:
        dbg = np.zeros(sa.shape + (3,), np.uint8); dbg[..., 1] = (sa * 80).astype(np.uint8)
        dbg[zone_e] = (255, 120, 0); dbg[zone_m] = (0, 140, 255); dbg[eye_core] = (255, 255, 0); dbg[mouth_core] = (0, 255, 255)
        Image.fromarray(dbg).resize((sa.shape[1] * 3, sa.shape[0] * 3), Image.NEAREST).save(f'/tmp/fete/zone_{n}.png')
    zones = {}
    for zname, z in (('eyes', zone_e), ('mouth', zone_m)):
        ys, xs = np.where(z); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        alpha = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.1)
        alpha = np.clip(alpha * 1.6, 0, 1) * z            # soft inside the edge of the zone, never outside it (the zones stay apart)
        ring = grow(z, 4) & ~z & (sa > 0.9)
        zones[zname] = (x0, y0, x1, y1, alpha, ring)
    # the looks (up, down, left, right, back) are whole eye cells: the eyes jump from one to the other, as real eyes do (saccades)
    names = {'eyes': ['base'] + K['eyes'] + K['face'], 'mouth': ['base'] + K['mouth'] + K['face']}
    rows = []
    for zname in ('eyes', 'mouth'):
        x0, y0, x1, y1, alpha, ring = zones[zname]
        cells = []
        for v in names[zname]:
            img = base if v == 'base' else vars_[v]
            if v != 'base' and ring.any():                 # the same colour as the picture around the zone
                img = np.clip(img + (base[ring].mean(axis=0) - img[ring].mean(axis=0)), 0, 1)
            # alpha of the patch: the zone, and inside it the variant's own shape (an open jaw can go past the old outline).
            # Where the variant shows only its background, the game picture stays (no cream edges where Krea moved an outline a little).
            own = np.ones_like(sa) if v == 'base' else owns[v]
            img = img * own[..., None] + base * (1 - own[..., None])
            a = alpha * (sa if v == 'base' else np.maximum(sa, own))
            cell = np.dstack([img, a])[y0:y1, x0:x1]
            cells.append(cell)
        rows.append(np.concatenate(cells, axis=1))
    Wsheet = max(r.shape[1] for r in rows)
    sheet = np.zeros((sum(r.shape[0] for r in rows), Wsheet, 4), np.float32); yy0 = 0
    for r in rows: sheet[yy0:yy0 + r.shape[0], :r.shape[1]] = r; yy0 += r.shape[0]
    Image.fromarray((sheet * 255).round().astype(np.uint8), 'RGBA').save(f'art/krea/face_{n}.png')
    ex0, ey0, ex1, ey1 = zones['eyes'][:4]; mx0, my0, mx1, my1 = zones['mouth'][:4]
    out[n] = {'eyes': [int(ex0), int(ey0), int(ex1 - ex0), int(ey1 - ey0)], 'mouth': [int(mx0), int(my0), int(mx1 - mx0), int(my1 - my0)],
              'e': names['eyes'], 'm': names['mouth'], 'w': g['w'], 'h': g['h']}
    print(n, 'eyes', out[n]['eyes'], 'mouth', out[n]['mouth'], 'sheet', sheet.shape[1], 'x', sheet.shape[0])
print(json.dumps(out))
json.dump(out, open('tools/expresii/fete.json', 'w'))
with open('src/0165-fete-data.js', 'w') as f:
    f.write('/* I13 (4 December 2026): where the eyes and the mouth of Boon, Killer and George are on their Krea pictures.\n'
            '   MADE BY tools/expresii/fete.py - do not edit (art/krea/face_<name>.png is made with it). In the pixels of the game picture:\n'
            '   eyes / mouth = [x, y, w, h] of the zone (one cell of the sheet each; row 1 eyes, row 2 mouths), e / m = the names of the cells,\n'
            '   w, h = the size of the game picture. */\n')
    f.write('const FACE_DATA = ' + json.dumps(out, separators=(',', ':')) + ';\n')
