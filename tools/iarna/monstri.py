"""The four monsters with skates and skis (art/krea-ref/iarna-monstri.png, Krea, a 2 x 2 sheet on green, made from the game
pictures put at 560 pixels tall: tools/iarna/prompturi.md). Writes art/krea/kid_<name>_skate.png / _ski.png at the scale of
the game picture (the body as big as in kid_<name>.png; skates and skis make the picture a little taller).
    python3 tools/iarna/monstri.py"""
import os, sys, numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'animale'))
from cadre import key
SRC_H = 560                                   # how tall each game picture was put in the sheet sent to Krea
ITEMS = [('kid_penguin', 'skate'), ('kid_bat', 'skate'), ('kid_boy', 'ski'), ('kid_cyclops', 'ski')]

def main():
    im = np.array(Image.open(os.path.join(ROOT, 'art/krea-ref/iarna-monstri.png')).convert('RGB'))
    H, W = im.shape[:2]; cw, ch = W // 2, H // 2
    for i, (n, g) in enumerate(ITEMS):
        x0, y0 = (i % 2) * cw, (i // 2) * ch
        cell = key(cv2.cvtColor(np.ascontiguousarray(im[y0:y0 + ch, x0:x0 + cw]), cv2.COLOR_RGB2BGR))
        b = Image.fromarray(cell); b = b.crop(b.getbbox())
        h0 = Image.open(os.path.join(ROOT, 'art/krea', n + '.png')).height
        s = h0 / SRC_H * (W / 2048)
        b = b.resize((round(b.width * s), round(b.height * s)), Image.LANCZOS)
        out = os.path.join(ROOT, 'art/krea', '%s_%s.png' % (n, g)); b.save(out); print(out, b.size, 'was', h0)

main()
