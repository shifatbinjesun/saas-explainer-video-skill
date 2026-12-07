"""1:1 crop sheets from 4K snapshots (hyperframes snapshot --zoom 0,0,1920,1080 --zoom-scale 2).
Usage: python crop_sweep.py <snapshot_dir>  -> sweepN.jpg (auto detail crops) + icons.jpg (colour-targeted)
Edit TARGETS for the project's hero colours (default: royal-blue icons, crimson drop)."""
from PIL import Image, ImageFilter, ImageDraw
import numpy as np, glob, os, sys
d = sys.argv[1]; fs = sorted(glob.glob(os.path.join(d, 'frame-*.png')))
TARGETS = {'royal': lambda r, g, b: (b > 180) & (r < 120) & (g < 130) & (b - r > 90), 'crimson': lambda r, g, b: (r > 200) & (g < 120) & (b < 130)}
def sheet(crops, name):
    for k in range(0, len(crops), 8):
        sh = Image.new('RGB', (1800, 2400), 'black')
        for i, c in enumerate(crops[k:k + 8]): sh.paste(c, ((i % 2) * 900, (i // 2) * 600))
        sh.save(os.path.join(d, f'{name}{k // 8 + 1}.jpg'), quality=90)
auto, tgt = [], []
for f in fs:
    t = f.split('-at-')[1][:-5]; im = Image.open(f).convert('RGB'); W, H = im.size
    g = np.asarray(im.convert('L').filter(ImageFilter.FIND_EDGES), dtype=float); best = None
    for y in range(0, H - 600 + 1, 150):
        for x in range(0, W - 900 + 1, 150):
            v = g[y:y + 600, x:x + 900].mean(); best = max(best or (v, x, y), (v, x, y))
    c = im.crop((best[1], best[2], best[1] + 900, best[2] + 600)); ImageDraw.Draw(c).text((10, 10), t + 's', fill=(255, 0, 0)); auto.append(c)
    a = np.asarray(im).astype(int)
    for nm, cnd in TARGETS.items():
        ys, xs = np.where(cnd(a[..., 0], a[..., 1], a[..., 2]))
        if len(xs) < 500: continue
        x = max(0, min(W - 900, int(np.median(xs)) - 450)); y = max(0, min(H - 600, int(np.median(ys)) - 300))
        c = im.crop((x, y, x + 900, y + 600)); ImageDraw.Draw(c).text((10, 10), f'{t}s {nm}', fill=(255, 0, 0)); tgt.append(c)
sheet(auto, 'sweep'); sheet(tgt, 'icons'); print(len(auto), 'auto crops,', len(tgt), 'target crops')
