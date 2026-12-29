"""Packs the slide and sleep frames.   pack.py <frames> <out> [quality]"""
import sys, glob, os
from PIL import Image
src, out = sys.argv[1:3]; q = int(sys.argv[3]) if len(sys.argv) > 3 else 74; K = 330 / 460
def sheet(files, columns, box, size, name):
    w, h = size; s = Image.new('RGBA', (columns * w, -(-len(files) // columns) * h))
    for i, f in enumerate(files): s.paste(Image.open(f).convert('RGBA').crop(box).convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA'), (i % columns * w, i // columns * h))
    s.save(f'{out}/{name}.webp', quality=q, method=6, alpha_quality=80); print(name, s.size, os.path.getsize(f'{out}/{name}.webp') // 1024, 'KB'); return s
slide, nap = (sorted(glob.glob(f'{src}/{k}_*.png'), key=lambda f: float(f[:-4].split('_')[-1])) for k in 'sn'); print(len(slide), len(nap))
sheet(slide, 8, None, (330, 409), 'rider-slide')
boxes = [Image.open(f).convert('RGBA').getchannel('A').point(lambda a: 255 * (a > 8)).getbbox() for f in nap]; print('nap union', min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
W, H = 444, 445; x0, y0 = 76, 20; box = (x0, y0, x0 + round(W / K), y0 + round(H / K)); print('box', box, 'seat', (534 - x0) * K, (475.7 - y0) * K)
jump = Image.open(glob.glob(f'{src}/j_*.png')[0]).convert('RGBA'); jump.crop(jump.getchannel('A').point(lambda a: 255 * (a > 8)).getbbox()).save(f'{out}/jump.webp', quality=86, method=6, alpha_quality=92)
s = sheet(nap, 4, box, (W, H), 'rider-nap'); s.crop((3 * W, 3 * H, 4 * W, 4 * H)).save(f'{out}/rider-asleep.webp', quality=82, method=6)
