#!/usr/bin/env python3
"""Blue screen (the snail is green, so its pictures and its film are made on blue, #143CEB): the same cut as
tools/animale/cadre.py, with blue in the place of green.
  python3 tools/iarna/albastru.py clip.mp4 DIR                # frames 000.png ... and foaie.jpg, as cadre.py
  python3 tools/iarna/albastru.py --still SRC.png NAME H      # a picture: art/krea/NAME.png, H pixels tall"""
import os, sys, numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'animale'))
import cadre
KEY_GREEN = cadre.key

FRINGE = False

def key_blue(bgr):
    sw = np.ascontiguousarray(bgr[..., [1, 0, 2]])          # blue goes where green was: cadre.key cuts it
    out = KEY_GREEN(sw)                                     # out = r, (blue despilled), green, a
    out = np.ascontiguousarray(out[..., [0, 2, 1, 3]])
    if FRINGE:                                              # --fringe (the jackal, 21 December 2026): sandy fur has less blue than green.
        f = out[..., :3].astype(np.float32); r, g, b = f[..., 0], f[..., 1], f[..., 2]
        b = np.minimum(b, g * 0.9)                          # the blue light left on the fur: out
        e = out[..., 3] < 250                               # thin flying hairs, half see-through: lavender from the screen. They get the fur's
        L = 0.3 * r + 0.59 * g + 0.11 * b                   # sandy colour, as bright as they are
        tan = np.dstack([L * 1.18, L * 0.98, L * 0.72])
        f = np.dstack([r, g, b]); f = np.where(e[..., None], tan, f)
        out[..., :3] = f.clip(0, 255).astype(np.uint8)
    return out

if __name__ == '__main__':
    if '--fringe' in sys.argv: FRINGE = True; sys.argv.remove('--fringe')
    if '--parts' in sys.argv: i = sys.argv.index('--parts'); cadre.MIN_PART = int(sys.argv[i + 1]); del sys.argv[i:i + 2]   # 21 December 2026: flying fur
    if sys.argv[1] == '--still':
        src, name, h = sys.argv[2], sys.argv[3], int(sys.argv[4])
        im = Image.fromarray(key_blue(cv2.imread(src))); im = im.crop(im.getbbox())
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS); im.save(os.path.join(ROOT, 'art', 'krea', name + '.png')); print(name, im.size)
    else:
        cadre.key = key_blue; cadre.main(sys.argv[1], sys.argv[2])
