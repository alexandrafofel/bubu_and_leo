#!/usr/bin/env python3
"""I13 (4 December 2026): George's tail, for his filmed walk. In the Krea walk clips the long tail hides behind his body (two tries),
so the game draws the tail of his game picture behind the walk frames (drawWalkFrame). This cuts it out of art/krea/george.png:
the green and blue pixels behind the body (the body is pink), with a soft edge. Writes art/krea/george_tail.png and prints where it
sits on the picture (CONFIG.look.face.walk.george.tail = [x, y]: its top-left corner, in pixels of the picture).
Run from the repo root: python3 tools/expresii/coada.py"""
import numpy as np, cv2
from PIL import Image
sp = np.array(Image.open('art/krea/george.png').convert('RGBA')).astype(np.float32)
hsv = cv2.cvtColor(sp[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
H, W = sp.shape[:2]; xs = np.arange(W)[None, :].repeat(H, 0)
tail = (sp[..., 3] > 20) & (hsv[..., 0] >= 30) & (hsv[..., 0] <= 125) & (hsv[..., 1] > 50) & (xs > W * 0.7)      # green to blue, at the back
n, lab, st, _ = cv2.connectedComponentsWithStats(tail.astype(np.uint8), 8); keep = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
m = (lab == keep).astype(np.uint8); m = cv2.dilate(m, np.ones((3, 3), np.uint8))       # the one big piece, a little wider (its painted edge)
alpha = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.8) * (sp[..., 3] / 255)
ys, xs2 = np.where(m > 0); x0, x1, y0, y1 = xs2.min(), xs2.max() + 1, ys.min(), ys.max() + 1
out = sp.copy(); out[..., 3] = alpha * 255
Image.fromarray(out[y0:y1, x0:x1].astype(np.uint8), 'RGBA').save('art/krea/george_tail.png')
print('art/krea/george_tail.png', (x1 - x0, y1 - y0), 'tail: [%d, %d]' % (x0, y0))
