"""Trace the Prescon Chambers logo into src/assets/brand/chambers.svg.

    python scripts/trace-chambers.py            (needs numpy, Pillow, potracer)

The client supplied the logo only as raster JPGs (public/assets/presconchambers/), so
the letters are traced with potrace from the black-on-white version (-04). The long
diagonal slash through the A is NOT traced: it is measured (least-squares fit of its
edges on rows where it stands clear of every letter) and written as an exact
parallelogram with data-chambers-slash, so the intro can draw it on its own and line
the strike up with it. Its angle is printed; --blade-angle in theme.css must match.
"""

import math
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.environ.get('POTRACER_PATH', ''))
import potrace  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'public/assets/presconchambers/PRESCON CHAMBERS (LOGO)-04.jpg')
OUT = os.path.join(ROOT, 'src/assets/brand/chambers.svg')

SCALE = 0.5  # trace at half resolution: plenty for a mark shown at most ~36rem wide
PAD = 30

grey = np.asarray(Image.open(SRC).convert('L')).astype(float)
ink = np.clip((255 - grey - 8) / 242, 0, 1)
EDGE = 60  # the JPGs carry a faint frame at the very edge
ink[:EDGE] = 0
ink[-EDGE:] = 0
ink[:, :EDGE] = 0
ink[:, -EDGE:] = 0
mask = ink > 0.5

ys, xs = np.where(mask)
x0, y0, x1, y1 = xs.min() - PAD, ys.min() - PAD, xs.max() + PAD, ys.max() + PAD


# ---------------------------------------------------------------- the slash
def runs(y):
    r = mask[y].astype(int)
    d = np.diff(r)
    return list(zip(np.where(d == 1)[0] + 1, np.where(d == -1)[0] + 1))


# Rows where the slash is the only ink: between PRESCON and CHAMBERS, and between
# CHAMBERS and WORLI. Found by looking for rows with exactly one run of slash width.
rows, lefts, rights = [], [], []
for y in range(ys.min(), ys.max() + 1):
    r = runs(y)
    if len(r) == 1 and 18 <= r[0][1] - r[0][0] <= 32:
        rows.append(y)
        lefts.append(r[0][0])
        rights.append(r[0][1])
rows = np.array(rows, float)
kl, bl = np.polyfit(rows, lefts, 1)
kr, br = np.polyfit(rows, rights, 1)
k = (kl + kr) / 2
width = float(np.median(np.array(rights) - np.array(lefts)))

# Ends: the first and last rows the slash occupies (it is the topmost and lowest ink).
top, bottom = float(ys.min()), float(ys.max() + 1)
def lx(y):
    return k * y + (bl + br - width) / 2

slash_pts = [
    (lx(top), top), (lx(top) + width, top),
    (lx(bottom) + width, bottom), (lx(bottom), bottom),
]
angle = math.degrees(math.atan(-k))
print(f'slash: dx/dy={k:.5f}  angle={angle:.3f}deg  width={width:.1f}px  rows fitted={len(rows)}')

# Erase the slash (slightly fattened) so the letters trace without it.
yy, xx = np.mgrid[0:mask.shape[0], 0:mask.shape[1]]
inside = (yy >= top - 2) & (yy <= bottom + 2) & (xx >= lx(yy) - 3) & (xx <= lx(yy) + width + 3)
letters = mask & ~inside

# ---------------------------------------------------------------- the letters
crop = letters[y0:y1, x0:x1]
small = Image.fromarray((crop * 255).astype(np.uint8)).resize(
    (round(crop.shape[1] * SCALE), round(crop.shape[0] * SCALE)), Image.LANCZOS)
bmp = np.asarray(small) > 127
# potracer's Bitmap inverts its input, so ink has to go in as False.
path = potrace.Bitmap(~bmp).trace(turdsize=8, alphamax=1.0, opticurve=True, opttolerance=0.2)


def f(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def curve_d(c):
    s = c.start_point
    d = [f'M{f(s.x)} {f(s.y)}']
    for seg in c.segments:
        if seg.is_corner:
            d.append(f'L{f(seg.c.x)} {f(seg.c.y)}L{f(seg.end_point.x)} {f(seg.end_point.y)}')
        else:
            d.append(f'C{f(seg.c1.x)} {f(seg.c1.y)} {f(seg.c2.x)} {f(seg.c2.y)} '
                     f'{f(seg.end_point.x)} {f(seg.end_point.y)}')
    return ''.join(d) + 'Z'


def bbox(c):
    pts = [(p.x, p.y) for p in c._path.pt]
    xs_, ys_ = zip(*pts)
    return min(xs_), min(ys_), max(xs_), max(ys_)


outers, holes = [], []
for c in path.curves:
    (outers if c._path.sign else holes).append(c)

groups = []
for o in outers:
    ob = bbox(o)
    mine = [h for h in holes if (lambda hb: hb[0] >= ob[0] and hb[1] >= ob[1]
                                 and hb[2] <= ob[2] and hb[3] <= ob[3])(bbox(h))]
    groups.append((ob, curve_d(o) + ''.join(curve_d(h) for h in mine)))
groups.sort(key=lambda g: (g[0][0], g[0][1]))

W, H = small.size
sp = ' '.join(f'{f((x - x0) * SCALE)},{f((y - y0) * SCALE)}' for x, y in slash_pts)
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" fill="currentColor">']
svg += [f'  <path fill-rule="evenodd" d="{d}"/>' for _, d in groups]
svg.append(f'  <polygon data-chambers-slash points="{sp}"/>')
svg.append('</svg>')
open(OUT, 'w', encoding='utf-8', newline='\n').write('\n'.join(svg) + '\n')
print(f'wrote {OUT}: {len(groups)} letter shapes, viewBox {W}x{H}, {os.path.getsize(OUT)} bytes')
