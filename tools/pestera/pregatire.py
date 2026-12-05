#!/usr/bin/env python3
"""Pestera vie: imaginile de pornire pentru clipurile Krea (prim si ultim cadru).
  python3 tools/pestera/pregatire.py out_dir cave_tree1 cave_spark ...
Fiecare imagine a jocului e pusa pe 960 x 960, fundal verde plin, cel mult 700 de pixeli inalta, cu baza la 880.
Unde a fost pusa se scrie in tools/pestera/geo.json (cadre.py o cauta acolo)."""
import json, os, sys
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')

def main(dst, names):
    os.makedirs(dst, exist_ok=True); gp = os.path.join(os.path.dirname(__file__), 'geo.json')
    geo = json.load(open(gp)) if os.path.exists(gp) else {}
    for n in names:
        im = Image.open(os.path.join(ROOT, 'art', 'krea', n + '.png')).convert('RGBA'); H = 700; s = H / im.height; w = int(im.width * s)
        if w > 760: s = 760 / im.width; w = 760; H = int(im.height * s)
        bg = Image.new('RGBA', (960, 960), (0, 177, 64, 255)); x = (960 - w) // 2; y = 880 - H
        bg.alpha_composite(im.resize((w, H), Image.LANCZOS), (x, y)); bg.convert('RGB').save(os.path.join(dst, n + '.png'))
        geo[n] = dict(x=x, y=y, w=w, h=H, s=s)
    json.dump(geo, open(gp, 'w'), indent=1)

if __name__ == '__main__': main(sys.argv[1], sys.argv[2:])
