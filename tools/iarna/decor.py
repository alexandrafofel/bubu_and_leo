"""Cuts the snowy level 1 pictures out of the Krea sheet (art/krea-ref/iarna-decor.png, six objects on magenta).
Writes art/krea/l1w_<name>.png, each as wide as the summer picture it replaces (same footprint on the level).
    python3 tools/iarna/decor.py"""
import numpy as np
from PIL import Image
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NAMES = ['tree1', 'tree2', 'spark', 'rock', 'bush', 'flowers']
KEY = np.array([230, 0, 230], float)

def cut(a):
    rgb = a[..., :3].astype(float)
    # how magenta a pixel is: red and blue high, green low
    m = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
    alpha = np.clip(1 - (m - 60) / 110, 0, 1)            # m > 170: background, m < 60: the object
    # despill: what is left of the magenta near the edges
    spill = np.clip(np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] - 40, 0, None) * (1 - alpha) * 0.9
    rgb[..., 0] -= spill * 0.5; rgb[..., 2] -= spill * 0.5
    out = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)
    return out

def main():
    im = np.array(Image.open(os.path.join(ROOT, 'art/krea-ref/iarna-decor.png')).convert('RGB'))
    H, W = im.shape[:2]; cw, ch = W / 3, H / 2
    for i, n in enumerate(NAMES):
        x0, y0 = int((i % 3) * cw), int((i // 3) * ch)
        cell = cut(im[y0:y0 + int(ch), x0:x0 + int(cw)])
        al = cell[..., 3] > 24
        # keep only the biggest blob's box (stray sparkles far away are dropped)
        ys, xs = np.where(al)
        b = Image.fromarray(cell).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        old = Image.open(os.path.join(ROOT, 'art/krea/l1_%s.png' % n))
        s = old.width / b.width * 1.06
        b = b.resize((max(1, round(b.width * s)), max(1, round(b.height * s))), Image.LANCZOS)
        b.save(os.path.join(ROOT, 'art/krea/l1w_%s.png' % n))
        print(n, b.size, 'was', old.size)

main()
