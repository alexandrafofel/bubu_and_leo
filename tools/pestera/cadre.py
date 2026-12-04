#!/usr/bin/env python3
"""Pestera vie (nivelul 10, 4 decembrie 2026): o foaie de cadre dintr-un clip Krea al unei imagini a nivelului.

  python3 tools/pestera/cadre.py clip.mp4 cave_tree1 --n 32 [--mode mask|key] [--pad 0.15]

Clipul a pornit de la imaginea jocului (art/krea/<nume>.png) pusa pe fundal verde de pregatire.py, cu aceeasi
imagine ca prim si ultim cadru (clipul se reia fara sa se vada). Camera sta pe loc, deci imaginea e in acelasi loc
in fiecare cadru. Iese art/krea/anim_<nume>.png: n cadre, rand dupa rand, fiecare cat imaginea jocului (cu `pad`
in jur la modul key), deci se deseneaza exact peste ea.
  mask: lucrul nu se misca (cristalele: doar lumina din ele): taiat cu conturul imaginii jocului.
  key : lucrul se misca (ciuperca, soarele): taiat dupa verde (tools/animale/cadre.py)."""
import argparse, json, os, sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'animale'))
from cadre import key as green_key

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('clip'); ap.add_argument('name')
    ap.add_argument('--n', type=int, default=32); ap.add_argument('--mode', default='mask'); ap.add_argument('--pad', type=float, default=0.15)
    ap.add_argument('--geo', default=os.path.join(os.path.dirname(__file__), 'geo.json'))
    A = ap.parse_args()
    geo = json.load(open(A.geo))[A.name]                       # where pregatire.py put the picture on its 960 x 960 start image
    src = np.array(Image.open(os.path.join(ROOT, 'art', 'krea', A.name + '.png')).convert('RGBA'))
    sh, sw = src.shape[:2]
    cap = cv2.VideoCapture(A.clip); frames = []
    while True:
        ok, fr = cap.read()
        if not ok: break
        frames.append(fr)
    if len(frames) < A.n: sys.exit('clip too short')
    last = len(frames) - 1                                    # the last frame is the first again: leave it out, the loop closes by itself
    idx = [round(i * last / A.n) for i in range(A.n)]
    fh, fw = frames[0].shape[:2]; k = fw / 960.0               # the clip is smaller than the start image
    pad = A.pad if A.mode == 'key' else 0.0
    px, py = round(sw * pad), round(sh * pad)
    cw, ch = sw + 2 * px, sh + 2 * py
    x0 = (geo['x'] - px * geo['s']) * k; y0 = (geo['y'] - py * geo['s']) * k; bw = cw * geo['s'] * k; bh = ch * geo['s'] * k
    M = np.float32([[bw / cw, 0, x0], [0, bh / ch, y0]])       # cell pixel -> clip pixel
    cells = []
    alpha0 = src[..., 3].astype(np.float32) / 255
    for i in idx:
        fr = frames[i]
        rgba = cv2.cvtColor(fr, cv2.COLOR_BGR2RGBA) if A.mode == 'mask' else green_key(fr)
        cell = cv2.warpAffine(rgba, M, (cw, ch), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
        if A.mode == 'mask':
            # the colours of the film where the picture is solid; at the soft edge the picture's own pixels (no green fringe)
            a = alpha0; inner = cv2.erode((a > 0.9).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
            inner = cv2.GaussianBlur(inner, (0, 0), 1.5)
            rgb = cell[..., :3].astype(np.float32) * inner[..., None] + src[..., :3].astype(np.float32) * (1 - inner[..., None])
            cell = np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8)
        cells.append(cell)
    lum = []                                                   # how bright each cell is: the game's light follows the film
    for cell in cells:
        a = cell[..., 3].astype(np.float32) / 255; L = cell[..., :3].astype(np.float32) @ np.float32([0.299, 0.587, 0.114])
        lum.append(float((L * a).sum() / max(1, a.sum())))
    lo, hi = min(lum), max(lum); glow = [round((v - lo) / (hi - lo + 1e-6), 2) for v in lum]
    cols = max(1, min(A.n, 8000 // cw)); rows = (A.n + cols - 1) // cols
    sheet = np.zeros((rows * ch, cols * cw, 4), np.uint8)
    for j, cell in enumerate(cells): sheet[(j // cols) * ch:(j // cols + 1) * ch, (j % cols) * cw:(j % cols + 1) * cw] = cell
    out = os.path.join(ROOT, 'art', 'krea', 'anim_' + A.name + '.png'); Image.fromarray(sheet).save(out)
    print(f"{out}: {A.n} cadre {cw}x{ch}, pad [{px}, {py}]")
    print(f"CONFIG.look.caveLive: {A.name}: {{ sheet: 'anim_{A.name}', n: {A.n}, cell: [{cw}, {ch}], pad: [{px}, {py}], glow: {glow} }}")

if __name__ == '__main__': main()
