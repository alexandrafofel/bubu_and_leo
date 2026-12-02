#!/usr/bin/env python3
"""Puii Lolei: decupeaza cei cinci pui dintr-o foaie Krea fara fundal (2 decembrie 2026).

    python3 tools/animale/pui.py FOAIE_FARA_FUNDAL.png ghem   ->  art/krea/pet_kitball0..4.png
    python3 tools/animale/pui.py FOAIE_FARA_FUNDAL.png salt   ->  art/krea/pet_kitleap0..4.png

Foaia are cinci pui pe un rand, care nu se ating (vezi tools/animale/prompturi.md, "Puii Lolei").
Fiecare pui se gaseste ca bucata separata (nu atinge ceilalti pui), se strange la marginile lui si se micsoreaza la inaltimea H.
"""
import sys
from PIL import Image

src, kind = sys.argv[1], sys.argv[2]
NAME = {'ghem': 'pet_kitball', 'salt': 'pet_kitleap'}[kind]
H = {'ghem': 200, 'salt': 170}[kind]          # inaltimea imaginii in pixeli (in joc se deseneaza mult mai mic)

import numpy as np
from scipy import ndimage

im = Image.open(src).convert('RGBA')
a = np.array(im.getchannel('A'))
lab, n = ndimage.label(a > 40)                       # fiecare pui e o bucata care nu atinge altele
sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
big = sorted(np.argsort(sizes)[-5:] + 1, key=lambda k: ndimage.center_of_mass(lab == k)[1])   # cei cinci pui, de la stanga la dreapta
assert len(big) == 5 and min(sizes[k - 1] for k in big) > 20000, ('nu am gasit cinci pui', n)
cx = [ndimage.center_of_mass(lab == k)[1] for k in big]
own = np.zeros_like(lab)
for k in range(1, n + 1):                            # firele de blana mici, desprinse, merg la puiul cel mai apropiat
    ys, xs = np.nonzero(lab == k)
    i = min(range(5), key=lambda j: abs(cx[j] - xs.mean())) if k not in big else big.index(k)
    own[lab == k] = i + 1
soft = (a > 0) & (lab == 0)                          # marginea moale a blanii (sub prag) merge la puiul cel mai apropiat
for i in range(5):
    near = ndimage.binary_dilation(own == i + 1, iterations=4) & soft
    own[near & (own == 0)] = i + 1
arr = np.array(im)
for i in range(5):
    piece = arr.copy(); piece[..., 3] = np.where(own == i + 1, piece[..., 3], 0)
    ys, xs = np.nonzero(piece[..., 3] > 12)
    piece = Image.fromarray(piece[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    pw, ph = piece.size
    piece = piece.resize((round(pw * H / ph), H), Image.LANCZOS)
    piece.save(f'art/krea/{NAME}{i}.png')
    print(f'{NAME}{i}', piece.size)
