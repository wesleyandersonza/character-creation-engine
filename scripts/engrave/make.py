"""Draws the icons of the simple edition: python make.py [names...] [--png folder]. Without names, it draws all of them, four at a time."""
import os, sys, importlib
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engrave import Plate
from icons import ICONS
for part in ('people', 'paths', 'paths2', 'lives'):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), part + '.py')): importlib.import_module(part)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/editions/simple/icons')
PNG = sys.argv[sys.argv.index('--png') + 1] if '--png' in sys.argv else ''

def one(n):
    try: p = Plate(); ICONS[n](p); return (n, p.png(f'{PNG}/en-{n}.png', 900) or 0) if PNG else (n, p.svg(f'{OUT}/{n}.svg'))
    except Exception as e: import traceback; return n, traceback.format_exc()[-500:]
if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if a in ICONS] or list(ICONS); os.makedirs(OUT, exist_ok=True)
    with Pool(4) as pool:
        for n, r in pool.imap_unordered(one, names): print(n, r, flush=True)
