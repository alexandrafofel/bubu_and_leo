#!/usr/bin/env python3
"""Hotul de cadouri (21 decembrie 2026): el e verde, deci pozele si filmele lui se fac pe magenta (#FF00FF), nu pe verde.
Aceeasi taiere ca tools/animale/cadre.py, cu magenta in locul verdelui.
  python3 tools/hot/magenta.py clip.mp4 DIR                # cadrele 000.png ... si foaie.jpg, ca la cadre.py
  python3 tools/hot/magenta.py --still SRC NAME H          # o poza: art/krea/NAME.png, inalta de H pixeli
  --full: tenta magenta se scoate din toata blana (sacalul), nu doar de pe margine (hotul are nasul roz)"""
import os, sys, numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'animale'))
import cadre

FULL = False                                                 # --full: the magenta tint is taken out of all the fur (the jackal), not only the edge

def key_magenta(bgr):
    """Magenta screen -> alpha. k = how much more red AND blue than green a pixel is. The pink nose (k ~40) and the purple
    mittens (k ~30) stay; the screen, even lit lavender (k ~140), goes. Magenta spill is taken out at the edges only."""
    f = bgr.astype(np.float32); b, g, r = f[..., 0], f[..., 1], f[..., 2]
    k = np.minimum(r, b) - g
    a = 1 - np.clip((k - 70) / 50, 0, 1)
    a = cv2.erode(a, np.ones((3, 3), np.uint8))
    a = cv2.GaussianBlur(a, (0, 0), 0.7)
    edge = np.ones_like(a, bool) if FULL else a < 0.97      # despill only at the edge: the red stockings keep their red
    sp = np.clip(k, 0, None)
    q = 0.95 if FULL else 0.8
    r2 = np.where(edge, r - sp * q, r); b2 = np.where(edge, b - sp * q, b)
    out = np.dstack([r2, g, b2, a * 255]).clip(0, 255).astype(np.uint8)
    m = (a > 0.5).astype(np.uint8)
    return cadre.keep_parts(out, m)                          # --parts N: also the gifts flying out of the sack

if __name__ == '__main__':
    if '--full' in sys.argv: FULL = True; sys.argv.remove('--full')
    if '--parts' in sys.argv: i = sys.argv.index('--parts'); cadre.MIN_PART = int(sys.argv[i + 1]); del sys.argv[i:i + 2]
    if sys.argv[1] == '--still':
        src, name, h = sys.argv[2], sys.argv[3], int(sys.argv[4])
        im = Image.fromarray(key_magenta(cv2.imread(src))); im = im.crop(im.getbbox())
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS); im.save(os.path.join(ROOT, 'art', 'krea', name + '.png')); print(name, im.size)
    else:
        cadre.key = key_magenta; cadre.main(sys.argv[1], sys.argv[2])
