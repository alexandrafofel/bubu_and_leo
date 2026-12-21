#!/usr/bin/env python3
"""Lola si Caine, miscarea reala (1 decembrie 2026): taie cadrele dintr-un clip Krea filmat pe fundal verde.
  python3 tools/animale/cadre.py clip.mp4 out_dir          -> out_dir/NNN.png (RGBA, fara verde) + out_dir/foaie.jpg (toate cadrele)
Clipurile (mp4) nu stau in repo: sunt mari. Raman cadrele alese, in art/krea/anim_*.png (tools/animale/banda.py)."""
import os, sys, numpy as np, cv2
from PIL import Image

MIN_PART = 0     # 21 December 2026: > 0 keeps every piece at least this many pixels (flying fur, gifts in the air), not only the biggest

def keep_parts(out, m):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n > 1:
        if MIN_PART > 0: ok = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= MIN_PART])
        else: ok = lab == 1 + int(np.argmax(st[1:, 4]))
        keep = cv2.dilate(ok.astype(np.uint8), np.ones((9, 9), np.uint8))
        out[..., 3] = np.where(keep > 0, out[..., 3], 0)
    return out

def key(bgr):
    """Green screen -> alpha. key = how much greener than red and blue a pixel is. Green spill on the fur is taken out."""
    f = bgr.astype(np.float32); b, g, r = f[..., 0], f[..., 1], f[..., 2]
    k = g - np.maximum(r, b)
    # the screen: much greener than red and blue (18 surely the animal, 60 surely the screen), or green at all when dark
    # (a shadow on the green floor: k is small there, but k / g is still big)
    a = 1 - np.clip(np.maximum((k - 18) / 42, (k / (g + 1) - 0.14) / 0.22), 0, 1)
    a = cv2.erode(a, np.ones((3, 3), np.uint8))             # one pixel off the edge: the green fringe
    a = cv2.GaussianBlur(a, (0, 0), 0.7)
    g2 = np.minimum(g, np.maximum(r, b) + 4)                # despill
    out = np.dstack([r, g2, b, a * 255]).clip(0, 255).astype(np.uint8)
    m = (a > 0.5).astype(np.uint8)                          # keep the animal: the biggest piece (and what touches it)
    return keep_parts(out, m)

def main(src, dst):
    os.makedirs(dst, exist_ok=True)
    cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS); i = 0; thumbs = []; boxes = []
    while True:
        ok, fr = cap.read()
        if not ok: break
        im = key(fr); Image.fromarray(im).save(os.path.join(dst, '%03d.png' % i))
        ys, xs = np.where(im[..., 3] > 128); boxes.append((xs.min(), ys.min(), xs.max(), ys.max()) if len(xs) else (0, 0, 0, 0))
        if i % 4 == 0:
            t = Image.new('RGBA', (im.shape[1], im.shape[0]), (120, 110, 180, 255)); t.alpha_composite(Image.fromarray(im)); thumbs.append(t.convert('RGB').resize((214, 120)))
        i += 1
    cols = 8; rows = (len(thumbs) + cols - 1) // cols; sheet = Image.new('RGB', (cols * 214, rows * 120), (255, 255, 255))
    for j, t in enumerate(thumbs): sheet.paste(t, (j % cols * 214, j // cols * 120))
    sheet.save(os.path.join(dst, 'foaie.jpg'), quality=85)
    np.save(os.path.join(dst, 'boxes.npy'), np.array(boxes))
    print(src, 'frames', i, 'fps', round(fps, 2), 'size', fr.shape if fr is not None else '', 'bbox w/h median', np.median([b[2] - b[0] for b in boxes]), np.median([b[3] - b[1] for b in boxes]))

if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
