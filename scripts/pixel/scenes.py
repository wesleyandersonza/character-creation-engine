"""Paints the pictures of the questions for the pixel edition: python scenes.py [places] [cast] [props] [names...] [--sheet file]. Needs numpy, opencv and Pillow, and Node.js with the packages of this project.

The places are painted here (places.py). The people, creatures and objects are flat pixel art, drawn with the tool of the barkeepers: see the folder "flat"."""
import os, subprocess, sys, tempfile
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); OUT = os.path.join(HERE, '../../src/editions/pixel/pages')
from PIL import Image
import brush, places
JOBS = {f'place-{n}': ('places', n) for n in places.PLACES}
FLAT = [f[:-4] for f in sorted(os.listdir(OUT)) if f.startswith(('you', 'foe-', 'thing-', 'gold-')) and f != 'gold-door.png']; JOBS.update({n: ('cast' if n.startswith(('you', 'foe-')) else 'props', n) for n in FLAT}); JOBS.update({n: ('medal', n) for n in ('glory', 'gold-door')})
def flat(names):
    with tempfile.TemporaryDirectory() as d: subprocess.run(['npx', 'rolldown', f'{HERE}/flat/make.ts', '--file', f'{d}/make.mjs', '--platform', 'node'], cwd=f'{HERE}/../..', check=True, capture_output=True); subprocess.run(['node', f'{d}/make.mjs', OUT, *names], check=True)
def one(name):
    part, n = JOBS[name]
    if part == 'places': s = brush.Scene(len(n) * 7 + ord(n[0])); places.PLACES[n](s); im = Image.fromarray(s.image())
    else: im = Image.fromarray(getattr(__import__('medal'), n.replace('gold-', ''))(), 'RGBA')
    (im.quantize(255, method=Image.Quantize.MEDIANCUT, dither=0) if im.mode == 'RGB' else im.quantize(255, method=Image.Quantize.FASTOCTREE, dither=0)).save(f'{OUT}/{name}.png', optimize=True); return name
if __name__ == '__main__':
    want = sys.argv[1:]; sheet = want[want.index('--sheet') + 1] if '--sheet' in want else ''; names = [k for k, (p, n) in JOBS.items() if k in want or p in want or n in want] or list(JOBS)
    drawn = [n for n in names if JOBS[n][0] in ('cast', 'props')]
    if drawn: flat(drawn)
    with Pool(4) as pool:
        for n, r in [(n, pool.apply_async(one, (n,))) for n in names if n not in drawn]:
            try: r.get()
            except Exception as e: import traceback; print(n, traceback.format_exc()[-400:])
    if sheet:
        ims = [Image.open(f'{OUT}/{n}.png').convert('RGBA') for n in names]; w, h = max(i.width for i in ims) + 6, max(i.height for i in ims) + 6; c = max(1, 1980 // w); s = Image.new('RGB', (c * w, -(-len(ims) // c) * h), '#8c8494')
        for i, a in enumerate(ims): s.paste(a, (i % c * w, i // c * h), a)
        s.save(sheet)
