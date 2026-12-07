"""Render vector brand art (.ai / .pdf, page 1) at high dpi and auto-crop every card/logo face.
Usage: python extract_ai_art.py file.ai out_dir key [dpi=900]
900 dpi gave ~3100 px card faces, sharper than any 4K close-up needs. uint16 maths keeps memory low."""
import pymupdf as fitz, numpy as np, os, sys
from PIL import Image
from scipy import ndimage
src, out, key = sys.argv[1:4]; dpi = int(sys.argv[4]) if len(sys.argv) > 4 else 900; os.makedirs(out, exist_ok=True)
s = dpi / 600
p = fitz.open(src)[0]; pix = p.get_pixmap(dpi=dpi, alpha=True)
im = Image.frombytes('RGBA', (pix.width, pix.height), pix.samples); a = np.array(im)
rgb = a[..., :3].astype(np.uint16); mask = (a[..., 3] > 10) & (rgb.sum(-1) < 720)
lab, n = ndimage.label(ndimage.binary_dilation(mask, iterations=int(8 * s)))
boxes = sorted([o for o in ndimage.find_objects(lab) if (o[0].stop - o[0].start) * (o[1].stop - o[1].start) > 200000 * s * s], key=lambda o: o[1].start)
for i, o in enumerate(boxes):
    c = im.crop((o[1].start, o[0].start, o[1].stop, o[0].stop)); name = f'{key}_{i}.png'; c.save(os.path.join(out, name)); print(name, c.size)
