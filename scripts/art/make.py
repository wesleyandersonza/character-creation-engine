"""Paints the pictures of the game and writes them as WebP files: python make.py [places|things|golds|glory|folk|all] [names...]
Needs the Scriptorium skill (set SCRIPTORIUM to its scripts folder), numpy, numba, opencv, scikit-image and Pillow."""
import sys, os
from places import *
from beasts import BEASTS
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/tavern/art/pages')
os.makedirs(OUT, exist_ok=True)

def save(name, A, al=None, size=None, q=80):
    im = Image.fromarray(A if al is None else np.dstack([A, (np.clip(al, 0, 1) * 255).astype(np.uint8)]))
    if size: im = im.resize(size, Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=q, method=6, alpha_quality=90)

def cut(p, draw, m):
    """paint something alone on the page and return it with a clear background; m is the margin in mm"""
    al = cv2.GaussianBlur(np.clip(p.outline(draw), 0, 1), (0, 0), .7); draw(); m = int(m * p.pp); e = lambda a: a[m:-m, m:-m]
    return e(p.image()), e(al)

def places(ns):
    if not ns or 'tavern' in ns:  # the main page has its own folder, and it needs a larger picture
        global OUT; pages, OUT = OUT, os.path.join(OUT, '../../../editions/home'); save('tavern', paint('tavern', 14), size=(2000, 1000), q=80); OUT = pages
    for n in [q for q in ns or PLACES if q != 'tavern']: save(f'place-{n}', paint(n, 10), size=(1200, 600), q=74)

def small(table, gold, ns):
    for n in ns or table:
        p = Page(26, 26, 16, seed=4, age=.1)
        if gold: f = lambda: table[n](Gilt(p, (13, 13), .2))
        else:
            g, z, r, o = table[n]; f = lambda: g(Kit(p, (13 + o[0] * .2, 13 + o[1] * .2), .2 * z, np.radians(r)))
        A, al = cut(p, f, 2); save(f"{'gold' if gold else 'thing'}-{n}", A, al, (224, 224) if gold else (160, 160), 82)

def glory(ns):
    p = Page(48, 48, 12, seed=6, age=.1)
    def f():
        k = Kit(p, (24, 24), 1, lw=.2)
        for i in range(32): a = i * np.pi / 16; q = 17.6 if i % 2 == 0 else 14.4; k.fill(poly((np.cos(a - .05) * 11, np.sin(a - .05) * 11), (np.cos(a) * q, np.sin(a) * q), (np.cos(a + .05) * 11, np.sin(a + .05) * 11)), 'gold', w=.1)
        k.fill(circle((0, 0), 12.4), 'gold', w=.2, relief=.5); k.fill(circle((0, 0), 11), 'murrey', width=.5)
    A, al = cut(p, f, 4); save('glory', A, al, (400, 400), 82)
    p = Page(48, 60, 12, seed=6, age=.1); A, al = cut(p, lambda: gold_door(Gilt(p, (24, 30), .46)), 4); save('gold-door', A, al, (400, 520), 82)

# size of the people, and the size of the picture in mm (the feet are 3 mm above its lower edge)
FOLK = dict(guard=(guard, 41), shadow=(shadow, 40), knight=(knight, 42), ghost=(ghost, 40), paper=(paper, 38), giant=(giant, 47), king=(king, 43), bones=(bones, 40))
def folk(ns):
    for n in ns or [*FOLK, *BEASTS, 'you', 'you2']:
        p = Page(72, 72, 14, seed=5, age=.1)
        if n in ('you', 'you2'): f = lambda: traveller(p, (36, 63), 41, **({} if n == 'you' else dict(near_at=(23, -70.5))))
        elif n in FOLK: f = lambda: FOLK[n][0](p, (36, 63), FOLK[n][1])
        else: f = lambda: BEASTS[n](p, (dict(wolf=38, bear=39).get(n, 36), 63))
        A, al = cut(p, f, 6); save(f'foe-{n}' if n[:3] != 'you' else n, A, al, (600, 600), 82)

if __name__ == '__main__':
    what, ns = (sys.argv[1] if len(sys.argv) > 1 else 'all'), sys.argv[2:]
    for n, f in dict(places=places, things=lambda a: small(THINGS, False, a), golds=lambda a: small(GOLDS, True, a), glory=glory, folk=folk).items():
        if what in (n, 'all'): f(ns)
