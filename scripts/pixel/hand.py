"""Not used any more: scenes.py paints the pictures of the pixel edition now. This file would replace them with pictures in the medieval form.

The pixel hand. The drawings in "scripts/art" describe their shapes with a few basic operations: fill, shade, line and gold.
The manuscript version carries them out with paint. This file carries them out on a grid of pixels: every colour has five flat tones,
light comes from the upper left, and a dark line goes around every form. Nothing is drawn large and then made smaller."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../art'))
import numpy as np, cv2
import manner
from scriptorium import page as PG, kit as KT, paint as PT, figures as FG, items as IT, heraldry as HR

PIX = dict(ink='#2a1a34', brown_ink='#4c3028', azure='#4274bc', ultramarine='#3854a4', indigo='#2c2c60', vermilion='#cc4440', minium='#f08838', lake='#90304c', rose='#bc8070', murrey='#7e4880', verdigris='#3e8860', sap='#5c7a3c',
  leadtin='#fad468', ochre='#c4904e', umber='#70493a', white='#eee6d6', flesh='#efbc98', skin_tan='#d49a6c', skin_brown='#9c6446', skin_dark='#6a4238', skin_green='#84a45c', skin_grey='#8f98a8', skin_red='#c05848', sable='#302840', straw='#e4be68', chestnut='#8c5638', grey='#a0a2b4', slate='#5e5c7a', gold='#eab444', mist='#c4d4e0', granite='#948c94')
DARK, LIGHT = np.array([29, 20, 48.]), np.array([255, 240, 196.])
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
RAMP, IDS = [], {}
def ident(pig):
    """The number of a colour. Its tones go from the line (0) over the shadow (1, 2) and the colour itself (3) to the light (4, 5)."""
    if pig not in IDS:
        if pig in PIX: c = rgb(PIX[pig])
        else: c = np.array(PG.PIGMENTS[pig][0], float) if pig in PG.PIGMENTS else rgb(pig); g = c.mean(); c = np.clip(g + (c - g) * 1.15 + 6, 0, 255)
        IDS[pig] = len(RAMP)
        r = [c * .16 + DARK * .84, c * .42 + DARK * .58, c * .70 + DARK * .30, c, c * .76 + LIGHT * .24, c * .5 + LIGHT * .5]
        if pig == 'gold': r = [rgb(h) for h in ('#4c2618', '#94541c', '#c88a2c', '#eeb844', '#fbdc70', '#fff6bc')]
        if pig == 'white': r = [rgb(h) for h in ('#33283f', '#8f8296', '#c4b8b8', '#ebe2d2', '#f8f2e4', '#fffdf6')]
        RAMP.append(np.round(r))
    return IDS[pig]
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
SHADOWS = {'ink', 'umber', 'sable', 'indigo', 'lake', 'grey', 'brown_ink', 'sap'}

class Pixels(PG.Page):
    """A page of pixels. It understands everything that a painted page understands."""
    def __init__(s, w, h, ppmm=4, seed=1, **k):
        s.w, s.h, s.pp, s.H, s.W = w, h, ppmm, int(round(h * ppmm)), int(round(w * ppmm)); s.rng = np.random.default_rng(seed); s.hand = PG.Hand(seed + 1, 1.0); s.age = 0; s.ghost = None; s.stats = dict(strokes=0)
        z = np.zeros((s.H, s.W), np.float32); s.fine = s.mid = s.low = s.slow = s.streaks = z; s.R = np.zeros((s.H, s.W, 3), np.float32); s.mat = np.zeros((s.H, s.W), np.int16); s.tone = np.full((s.H, s.W), 3, np.int8); s.on = np.zeros((s.H, s.W), bool); s.glowing = []
    def put(s, m, pig, tone=3):
        """a flat area of one colour"""
        if m is None: return
        M, x, y = m; h, w = M.shape; b = M >= .5; win = np.s_[y:y + h, x:x + w]; s.mat[win][b] = ident(pig); s.tone[win][b] = tone; s.on[win] |= b
    def shift(s, m, by, lo=1, hi=5):
        M, x, y = m; h, w = M.shape; b = M >= .5; win = np.s_[y:y + h, x:x + w]; t = s.tone[win]; t[b] = np.where(t[b] == 0, 0, np.clip(t[b] + by, lo, hi))
    def wash(s, m, pig, load=1.0, **k): s.put(m, pig)
    def gild(s, m, **k): s.put(m, 'gold')
    def glaze(s, X, x0, y0, pig, load=1.0): s.deposit(X, x0, y0, pig)
    def deposit(s, X, x0, y0, pig):
        """soft paint becomes one hard step darker or lighter"""
        t = float(X.max()) if X.size else 0
        if t < .05: return
        s.shift((np.asarray(X > t * .55, np.float32), x0, y0), -1 if pig in SHADOWS else 1)
    def stroke(s, P, w=.17, pig='ink', kind='swell', load=1.0, **k):
        P = np.asarray(P, float); q = np.round(P * s.pp - .5).astype(np.int32); width = float(np.max(w)) * s.pp
        if len(q) < 1: return P
        a, b = q.min(0) - 4 - int(width), q.max(0) + 5 + int(width); a = np.maximum(a, 0); b = np.minimum(b, [s.W, s.H])
        if (b <= a).any(): return P
        M = np.zeros((b[1] - a[1], b[0] - a[0]), np.uint8); cv2.polylines(M, [(q - a).reshape(-1, 1, 2)], False, 1, max(1, int(round(width * .9))), cv2.LINE_8); m = (M.astype(np.float32), int(a[0]), int(a[1]))
        if pig in SHADOWS:
            if pig in ('ink', 'sable') and load > .85 and width > .62: win = np.s_[a[1]:b[1], a[0]:b[0]]; v = M > 0; new = v & ~s.on[win]; s.mat[win][new] = ident('ink'); s.tone[win][v] = 0; s.on[win] |= v
            else: s.shift(m, -2 if load > .85 else -1)
        elif pig == 'white' and (load < .75 or width < .5 or (getattr(s, 'soft', False) and kind == 'lift')): s.shift(m, 1)
        else: s.put(m, pig, 4 if pig == 'white' else 3)
        return P
    def image(s): r = np.array(RAMP); return r[s.mat, s.tone].astype(np.uint8)
    def sprite(s): return np.dstack([s.image(), np.where(s.on, 255, 0).astype(np.uint8)])

def edge(p, m, free=None):
    """the dark line: the outermost pixels of a form"""
    M, x, y = m; b = (M >= .5).astype(np.uint8)
    if b.sum() < 10: return
    e = (b - cv2.erode(np.pad(b, 1), np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8))[1:-1, 1:-1]) > 0
    if free is not None: e &= free > .12
    h, w = b.shape; p.tone[y:y + h, x:x + w][e] = 0
def shading(p, m, width, dark=True, light=True, free=None):
    """a hard shadow at the lower right, and a hard light at the upper left"""
    M, x, y = m; b = (M >= .5).astype(np.float32); n = b.sum()
    if n < 24: return
    r = max(1., min(width * .5, np.sqrt(n) * .16)); B = cv2.GaussianBlur(np.pad(b, 12), (0, 0), r); j = int(max(1, round(r * .9))); cut = np.s_[12:-12, 12:-12]; U = np.roll(B, (-j, -j), (0, 1))[cut]; D = np.roll(B, (j, j), (0, 1))[cut]; f = 1 if free is None else (free > .5)
    if light: p.shift((((1 - D) > .46) * b * f, x, y), 1)
    if dark: p.shift((((1 - U) > .44) * b * f, x, y), -1); n > 260 and p.shift((((1 - U) > .70) * b * f, x, y), -1)

def k_shade(s, m, pig, dark, lo, hi, width=5.0):
    if lo == 0 and hi == 0: return
    shading(s.p, m, width * s.s * s.p.pp, dark=lo is None or lo > .04 or pig in ('white', 'gold', 'ochre'), light=pig != 'sable')
def k_reserve(s, m, tone=None): pass
def contour(p, m, w=.16, pig='ink', **k): edge(p, m) if pig in SHADOWS else None
def white_line(p, P, w=.1, load=.95, gap=0, pig='white', kind='lift'): p.stroke(P, max(w, .3), pig, kind, load=.6)
def dot(p, c, r, pig='white', load=1.1):
    R = r * p.pp; x, y = np.asarray(c) * p.pp - .5
    if R < .8: X, Y = int(round(x)), int(round(y)); 0 <= X < p.W and 0 <= Y < p.H and p.put((np.ones((1, 1), np.float32), X, Y), pig, 4 if pig == 'white' else 0 if pig == 'ink' else 3); return
    n = int(R) + 2; X, Y = int(round(x)), int(round(y)); yy, xx = np.mgrid[-n:n + 1, -n:n + 1]; M = (np.hypot(xx + X - x, yy + Y - y) <= R + .2).astype(np.float32); y0, x0 = Y - n, X - n; a, b = max(0, -y0), max(0, -x0); M = M[a:max(a, p.H - y0), b:max(b, p.W - x0)]
    if M.size: p.put((M, max(0, x0), max(0, y0)), pig, 4 if pig == 'white' else 0 if pig == 'ink' else 3)
def nothing(*a, **k): return None
def form(k, m, mat, root=None, r=6.0, over=None, ink='ink', w=1.05, lo=.8, width=3.4):
    if m is None or m[0].max() < .3: return m
    p = k.p; M, x, y = m; pig = KT.MATERIALS[mat][0] if mat in KT.MATERIALS else mat; p.put(m, pig); free = None
    if root is not None: c = (k.T(np.array([root], float))[0] * p.pp) - [x, y]; yy, xx = np.mgrid[0:M.shape[0], 0:M.shape[1]]; free = np.clip((np.hypot(xx - c[0], yy - c[1]) / (r * k.s * p.pp) - .75) / .7, 0, 1)
    shading(p, m, width * k.s * p.pp, light=pig != 'sable', free=free)
    if mat in KT.MATERIALS: getattr(k, '_' + KT.MATERIALS[mat][5])(m)
    keep = free
    if free is not None and over is not None:
        O, ox, oy = over; h, w_ = M.shape; inside = np.zeros((h, w_), bool); a, b = max(y, oy), min(y + h, oy + O.shape[0]); c, d = max(x, ox), min(x + w_, ox + O.shape[1])
        if b > a and d > c: inside[a - y:b - y, c - x:d - x] = O[a - oy:b - oy, c - ox:d - ox] > .5
        keep = np.where(inside, free, 1.)
    edge(p, m, keep); return m
def k_mail(s, m):
    M, x, y = m; h, w = M.shape; yy, xx = np.mgrid[y:y + h, x:x + w]; s.p.shift((((xx + (yy // 2 % 2) * 2) % 4 < 2) * (yy % 2 == 0) * (M >= .5) * 1., x, y), -1)
def k_fur(s, m):
    M, x, y = m; h, w = M.shape; yy, xx = np.mgrid[y:y + h, x:x + w]; s.p.shift((((xx * 3 + (yy // 3) * 5) % 9 == 0) * (M >= .5) * 1., x, y), -1)
K_ = KT.Kit; K_.shade, K_.reserve, K_._mail, K_._fur, K_._steel = k_shade, k_reserve, k_mail, k_fur, nothing
for mod in (KT, PT, HR): mod.ink_contour, mod.white_line, mod.dot = contour, white_line, dot
KT.dot = dot; manner.form = form
PG.Page = Pixels
import scriptorium; scriptorium.Page = Pixels
