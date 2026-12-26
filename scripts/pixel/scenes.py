"""Paints the pictures of the questions for the pixel edition: python scenes.py [places] [cast] [props] [names...] [--sheet file]. Needs numpy, scipy, opencv, scikit-image and Pillow."""
import os, sys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); OUT = os.path.join(HERE, '../../src/editions/pixel/pages')
from PIL import Image
import brush, places
JOBS = {f'place-{n}': ('places', n) for n in places.PLACES}
for part in ('cast', 'props'):
    if os.path.exists(f'{HERE}/{part}.py'): JOBS.update({k: (part, k) for k in __import__(part).NAMES})
def one(name):
    part, n = JOBS[name]
    if part == 'places': s = brush.Scene(len(n) * 7 + ord(n[0])); places.PLACES[n](s); im = Image.fromarray(s.image())
    else: im = Image.fromarray(__import__(part).draw(n), 'RGBA')
    (im.quantize(255, method=Image.Quantize.MEDIANCUT, dither=0) if im.mode == 'RGB' else im.quantize(255, method=Image.Quantize.FASTOCTREE, dither=0)).save(f'{OUT}/{name}.png', optimize=True); return name
if __name__ == '__main__':
    want = sys.argv[1:]; sheet = want[want.index('--sheet') + 1] if '--sheet' in want else ''; names = [k for k, (p, n) in JOBS.items() if k in want or p in want or n in want] or list(JOBS)
    def safe(n):
        return one(n)
    with Pool(4) as pool:
        for n, r in [(n, pool.apply_async(one, (n,))) for n in names]:
            try: r.get()
            except Exception as e: import traceback; print(n, traceback.format_exc()[-400:])
    if sheet:
        ims = [Image.open(f'{OUT}/{n}.png').convert('RGBA') for n in names]; w, h = max(i.width for i in ims) + 6, max(i.height for i in ims) + 6; c = max(1, 1980 // w); s = Image.new('RGB', (c * w, -(-len(ims) // c) * h), '#8c8494')
        for i, a in enumerate(ims): s.paste(a, (i % c * w, i // c * h), a)
        s.save(sheet)
