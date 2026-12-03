#!/usr/bin/env python3
"""I1 (3 December 2026): cuts Boon's boot, WITH its white fur cuff, out of the approved Krea picture art/krea-ref/ghetute-boon.jpg
into art/krea/boot_b.png (240 tall). The first cut lost the cuff: it is cream like the background, so it was taken for background.
Here OpenCV GrabCut starts from the teal felt (sure foreground) and the edges of the crop (sure background), and keeps the
cuff because it is joined to the boot. Then the floor shadow under the sole (beige, in the lowest 30 %) is taken out.
Run it from the repo root, then python3 tools/pack-art.py and ./build.sh."""
import cv2, numpy as np
from PIL import Image
src = cv2.imread('art/krea-ref/ghetute-boon.jpg')
x0, y0, x1, y1 = 1230, 280, 2400, 1640                      # the boot on the right of the picture, with a margin
img = src[y0:y1, x0:x1].copy(); h, w = img.shape[:2]
mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
mask[40:h - 40, 40:w - 20] = cv2.GC_PR_FGD
b = 25; mask[:b, :] = mask[-b:, :] = cv2.GC_BGD; mask[:, :b] = mask[:, -b:] = cv2.GC_BGD
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
mask[(hsv[..., 0] > 75) & (hsv[..., 0] < 100) & (hsv[..., 1] > 70)] = cv2.GC_FGD      # the teal felt
bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
cv2.grabCut(img, mask, None, bgd, fgd, 8, cv2.GC_INIT_WITH_MASK)
fg = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8)
low = np.zeros((h, w), bool); low[int(h * 0.7):, :] = True
fg[low & (hsv[..., 0] < 40) & (hsv[..., 2] > 110)] = 0                                   # the beige floor shadow under the sole
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(fg); fg = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
ff = fg.copy(); m2 = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(ff, m2, (0, 0), 1); fg = fg | (1 - ff)     # no holes
a = cv2.GaussianBlur(fg.astype(np.float32), (5, 5), 0)
rgba = cv2.cvtColor(img, cv2.COLOR_BGR2RGBA); rgba[..., 3] = (a * 255).astype(np.uint8)
ys, xs = np.where(a > 0.05); rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
im = Image.fromarray(rgba); H = 240; W = round(im.size[0] * H / im.size[1])
im.resize((W, H), Image.LANCZOS).save('art/krea/boot_b.png'); print('art/krea/boot_b.png', W, H)
