"""Not used any more: scenes.py paints the pictures of the pixel edition now. This file would replace them with pictures in the medieval form.

Draws the pictures of the story in pixel art: python make.py [places|things|golds|folk|all] [names...] [--sheet file]
Needs the Scriptorium skill (SCRIPTORIUM is its scripts folder), numpy, opencv, scikit-image and Pillow. The pictures go to src/editions/pixel/pages."""
import hand
from hand import *
import things, folk as FK, places as PL
from beasts import BEASTS
from PIL import Image
from scriptorium.kit import Kit, curve, poly, circle
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/editions/pixel/pages')
W, H, M = PL.W, PL.H, PL.M

# ---- The sky and the walls. They replace the patterns of the painted pages. ----
SKY = dict(azure=('#3c62a8', '#5c8cc8', '#94bcd8', '#e4d8bc'), indigo=('#171638', '#26255a', '#3f3a7c', '#75538c'), rose=('#6c5a94', '#b0708c', '#e49a78', '#f8d090'), leadtin=('#c07848', '#e8a050', '#f8c868', '#fcecb0'), verdigris=('#22504c', '#2f6c58', '#469070', '#86b484'), murrey=('#38244c', '#54305c', '#7c4478', '#a8648c'), slate=('#242236', '#343250', '#4c4a68', '#68688a'), white=('#8c94b0', '#b4bccc', '#d4d8dc', '#f0ead8'), vermilion=('#5c2038', '#8c3040', '#c04c44', '#e88458'))
def blend(p, y0, y1, cols, x0=0, x1=None):
    """rows of colour that run into each other through a pattern of dots"""
    n = max(1, y1 - y0); yy, xx = np.mgrid[y0:y1, x0:x1 or p.W]; t = (yy - y0) / n * (len(cols) - 1); i = np.floor(t).astype(int); f = t - i; i = np.minimum(i + (f > BAYER[yy % 4, xx % 4] * .9 + .05), len(cols) - 1); ids = np.array([ident(c) for c in cols]); s = np.s_[y0:y1, x0:x1 or p.W]; p.mat[s] = ids[i]; p.tone[s] = 3; p.on[s] = True
def puff(p, x, y, s, a, b):
    for k, c, dy in ((1.0, b, 1), (1.0, a, -1)):
        for dx, r in ((-13, 4), (-7, 6), (0, 8), (8, 6), (14, 4)):
            q = np.array([x + dx * s, y + dy - r * s * .35]); yy, xx = np.mgrid[0:p.H, 0:p.W]; m = ((xx - q[0]) ** 2 + ((yy - q[1]) * 1.5) ** 2 < (r * s) ** 2) & (yy < y + 1 + dy); p.mat[m] = ident(c); p.tone[m] = 3
def field(p, col, top=0, bottom=H, light='white', load=.5, kind='scroll', step=5.2):
    # Outside, the patterns become a sky. The study is a room, so its sky becomes a wall.
    if kind == 'lattice' and (col == 'rose' or bottom < 20): kind, col = 'scroll', 'azure' if col == 'verdigris' else col
    elif col == 'rose' and bottom == 58: kind = 'lattice'
    y0, y1 = int((top + (M if top else 0)) * p.pp), int((bottom + M) * p.pp); y1 = min(y1, p.H); C = SKY.get(col) or SKY['azure']; r = np.random.default_rng(len(col) * 7 + y1)
    if kind == 'lattice':
        # a wall: soft panels of one colour
        blend(p, y0, y1, C[:3]); d = int(7.5 * p.pp / 2) * 2; yy, xx = np.mgrid[y0:y1, 0:p.W]; a, b = (xx + yy) % d, (xx - yy) % d; m = (a == 0) | (b == 0); s = np.s_[y0:y1, :]; p.mat[s][m] = ident(C[2]); p.tone[s][m] = 2; k = ((a <= 1) | (a >= d - 1)) & ((b <= 1) | (b >= d - 1)); p.mat[s][k] = ident(C[3]); p.tone[s][k] = 3; return
    blend(p, y0, y1, C)
    if kind == 'stars' or col == 'indigo':
        for i in range(150):
            x, y = r.integers(0, p.W), y0 + int((y1 - y0) * r.random() ** 1.5 * .82); t = r.random(); big = t > .9; p.mat[y, x] = ident('#fff4c8' if t > .4 else '#a8a4d8'); p.tone[y, x] = 3
            if big and 1 < x < p.W - 2 and y > 1: [p.mat.__setitem__((y + b, x + a), ident('#b8a8dc')) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; [p.tone.__setitem__((y + b, x + a), 3) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    else:
        hi = {'azure': ('#f4ead4', '#b8cce0'), 'rose': ('#fce0b0', '#dc8c80'), 'leadtin': ('#fff4cc', '#f0b060')}.get(col)
        if hi: [puff(p, r.uniform(.03, .97) * p.W, y0 + (y1 - y0) * f, r.uniform(1.1, 2.4), *hi) for f in (.24, .3, .42, .5, .36, .58)]
def hill(p, pts, col, rows=3, load=.8):
    k = PL.K(p, lw=.2); top = curve(*pts); X = p.pp * (np.array(top) + M); xs = np.arange(p.W); ys = np.interp(xs, X[:, 0], X[:, 1]).round().astype(int); far = col == 'sap'; c = '#6c8c50' if far else '#4c9058'; r = np.random.default_rng(int(ys.sum()) % 9999); yy = np.arange(p.H)[:, None]; d = yy - ys[None]; on = d >= 0; B = BAYER[np.arange(p.H)[:, None] % 4, xs[None] % 4]; dep = 52 if far else 84
    p.mat[on] = ident(c); p.on |= on; t = np.where(d < 2, 5, np.where(d < 6 + 5 * B, 4, np.where(d < dep * (.5 + .5 * B), 3, np.where(d < dep * (1.2 + .8 * B), 2, 2)))); p.tone[on] = t[on]
    for _ in range(int(p.W * (.35 if far else 1.1))):
        x = r.integers(2, p.W - 3); y = ys[x] + int(r.integers(5, max(8, p.H - ys[x]))) if p.H - ys[x] > 8 else 0
        if not y or y >= p.H - 2: continue
        u = r.random()
        if u < .8: b = 1 if u < .45 else -1; [p.tone.__setitem__((yy_, xx_), int(np.clip(p.tone[yy_, xx_] + b, 1, 5))) for yy_, xx_ in ((y, x), (y - 1, x), (y - 1, x + 1), (y - 2, x + 2), (y, x - 1), (y - 1, x - 2))]
        elif u < .86 and not far: p.mat[y, x] = ident(('#f8f0d8', '#f0c050', '#d86c78', '#a890e0')[int(r.integers(4))]); p.tone[y, x] = 4; p.tone[y + 1, x] = 1
PL.field, PL.hill = field, hill
_put = PL.put
def put(p, name, x, y, size, rot=0, **o):
    _put(p, name, x, y, size, rot, **o); lamp = dict(lantern=(.5, 1.7), torch=(.86, 2.6), candle=(.92, 2.0), campfire=(.5, 3.4), lamp=(.5, 1.8)).get(name)
    if lamp: p.glowing.append(((x + M) * p.pp, (y - size * lamp[0] + M) * p.pp, size * p.pp * lamp[1], 1.0))
PL.put = put

def lit(p, ambient, tint, warm='#ffb860'):
    """The light of the scene in steps, with dots between the steps. Lamps and bright windows shine on their surroundings."""
    I = p.image().astype(float); yy, xx = np.mgrid[0:p.H, 0:p.W]; L = np.full((p.H, p.W), ambient, float); E = np.zeros((p.H, p.W)); lamps = list(p.glowing); g = ((p.mat == ident('leadtin')) | (p.mat == ident('minium'))) & (p.tone >= 3) & p.on
    n, lab, st, ce = cv2.connectedComponentsWithStats(g.astype(np.uint8), connectivity=8)
    if ambient < .98:
        for i in range(1, n):
            if 14 < st[i][4] < 900: lamps.append((*ce[i], 7 + np.sqrt(st[i][4]) * 3.0, .55))
    for x, y, r, k in lamps: d = np.clip(1 - np.hypot(xx - x, (yy - y) * 1.1) / r, 0, 1); q = d ** 1.4 * k; L += q * (1.1 - ambient); E += q
    B = BAYER[yy % 4, xx % 4] - .5; q = lambda v, n: np.clip(np.floor(v * n + .5 + B * .95) / n, 0, 1); l = q(np.clip(L, 0, 1), 10)[..., None]; e = q(np.clip(E, 0, 1), 7)[..., None]; T = rgb(tint) / 255; O = I * (T * (1 - l) * .62 + l * (1 - .0)) + (rgb(warm) - 90) * e * .20 * (I / 255 * .8 + .2); keep = g[..., None]; return np.clip(np.where(keep, I, O), 0, 255).astype(np.uint8)
NIGHT, DUSK, ROOM = (.50, '#6c70d0'), (.80, '#8c80d8'), (.66, '#8468a8')
MOOD = dict(market=NIGHT, roofs=NIGHT, stage=(.62, '#7c68c8'), peak=(.62, '#7078d0'), lake=(.9, '#8890e0'), door=(.7, '#7c74d0'), library=ROOM, study=ROOM, vault=(.58, '#6c6ab8'), hall=(.8, '#9078c0'), ballroom=(.74, '#8c68b0'), throne=(.74, '#7c68b8'), chapel=(.86, '#8c84d0'), camp=(.72, '#7c74d0'), tavern=(.54, '#6c70d0'))
def save(name, A):
    im = Image.fromarray(A); im = im.quantize(255, method=Image.Quantize.FASTOCTREE if A.shape[2] == 4 else Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE); im.save(f'{OUT}/{name}.png', optimize=True)
def place(n, seed=7): p = Pixels(W + 2 * M, H + 2 * M, 4, seed=seed); PL.PLACES[n](p); m = M * 4; a, t = MOOD.get(n, (1.0, '#ffffff')); return lit(p, a, t)[m:-m, m:-m]
def small(n, gold):
    p = Pixels(26, 26, 92 * .8 / 22 if gold else 60 / 22, seed=4)
    if gold: things.GOLDS[n](things.Gilt(p, (13, 13), .2))
    else: g, z, r, o = things.THINGS[n]; g(Kit(p, (13 + o[0] * .2, 13 + o[1] * .2), .2 * z, np.radians(r)))
    c = int(round(2 * p.pp)); return p.sprite()[c:-c, c:-c]
FOLK = dict(guard=41, shadow=40, knight=42, ghost=40, paper=38, giant=47, king=43, bones=40)
def person(n):
    p = Pixels(72, 72, 4, seed=5)
    if n in ('you', 'you2'): FK.traveller(p, (36, 63), 41, **({} if n == 'you' else dict(near_at=(23, -70.5))))
    elif n in FOLK: getattr(FK, n)(p, (36, 63), FOLK[n])
    else: p.soft = True; BEASTS[n](p, (dict(wolf=38, bear=39).get(n, 36), 63))
    return p.sprite()[24:-24, 24:-24]
def glory():
    p = Pixels(48, 48, 146 * .8 / 40, seed=6); k = Kit(p, (24, 24), 1, lw=.3)
    for i in range(16): a = i * np.pi / 8; q = 18.6 if i % 2 == 0 else 15.4; k.fill(poly((np.cos(a - .11) * 11, np.sin(a - .11) * 11), (np.cos(a) * q, np.sin(a) * q), (np.cos(a + .11) * 11, np.sin(a + .11) * 11)), 'gold')
    k.fill(circle((0, 0), 12.6), 'gold', width=2); k.fill(circle((0, 0), 10.8), 'indigo', width=5); c = int(round(4 * p.pp)); return p.sprite()[c:-c, c:-c]
def gold_door(): p = Pixels(48, 60, 158 * .8 / 40, seed=6); things.gold_door(things.Gilt(p, (24, 30), .46)); c = int(round(4 * p.pp)); return p.sprite()[c:-c, c:-c]
JOBS = dict(places=({n: (lambda n=n: place(n)) for n in PL.PLACES if n != 'tavern'}, 'place-'), things=({n: (lambda n=n: small(n, False)) for n in things.THINGS}, 'thing-'), golds=({**{n: (lambda n=n: small(n, True)) for n in things.GOLDS}, 'door': gold_door}, 'gold-'), folk=({n: (lambda n=n: person(n)) for n in [*FOLK, *BEASTS]}, 'foe-'), more=({'you': lambda: person('you'), 'you2': lambda: person('you2'), 'glory': glory}, ''))
if __name__ == '__main__':
    a = sys.argv[1:]; sheet = a.pop(a.index('--sheet') + 1) if '--sheet' in a else ''; a = [q for q in a if q != '--sheet']; what, ns = a[0] if a else 'all', a[1:]; os.makedirs(OUT, exist_ok=True); L = []
    for w, (jobs, pre) in JOBS.items():
        if what in (w, 'all'):
            for n, f in jobs.items():
                if not ns or n in ns:
                    A = f(); L.append(A)
                    if not sheet: save(pre + n, A)
    if sheet:
        w = max(q.shape[1] for q in L); h = max(q.shape[0] for q in L); c = max(1, 1290 // (w + 4)); s = Image.new('RGB', (c * (w + 4), -(-len(L) // c) * (h + 4)), '#64748c')
        for i, q in enumerate(L): im = Image.fromarray(q); s.paste(im, ((i % c) * (w + 4), (i // c) * (h + 4)), im if q.shape[2] == 4 else None)
        s.save(sheet)
