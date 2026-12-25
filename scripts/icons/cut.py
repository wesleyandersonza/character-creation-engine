"""A small tool that draws woodcuts. A drawing is a list of parts on a grid of 100 by 100, and the light comes from the upper left.
Each part becomes a rounded body. Lines follow its form, and they are thicker where the body turns away from the light."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
S = 1000; K = S / 100
Y, X = np.mgrid[0:S, 0:S] / K
pt = lambda *p: np.array(p, float)

def sp(P, closed=True, n=14):
    """A smooth line through points. A point that is written twice is a corner."""
    P = [np.array(p, float) for p in P]; N = len(P); out = []
    for i in range(N if closed else N - 1):
        a, b, c, d = (P[(i + k) % N] if closed else P[min(max(i + k, 0), N - 1)] for k in (-1, 0, 1, 2))
        if np.allclose(b, c): continue
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(P[-1][None])
    return np.vstack(out)
def E(cx, cy, rx, ry=None, rot=0, a=0, b=360):
    t = np.radians(np.linspace(a, b, 60)); ry = rx if ry is None else ry; r = np.radians(rot); x, y = rx * np.cos(t), ry * np.sin(t)
    return np.c_[cx + x * np.cos(r) - y * np.sin(r), cy + x * np.sin(r) + y * np.cos(r)]
def star(cx, cy, R, r=.42, n=5, rot=-90):
    a = np.radians(rot + np.arange(n * 2) * 180 / n); q = np.where(np.arange(n * 2) % 2 == 0, R, R * r); return np.c_[cx + q * np.cos(a), cy + q * np.sin(a)]
mir = lambda P: np.c_[100 - np.asarray(P, float)[::-1, 0], np.asarray(P, float)[::-1, 1]]
def sym(P, smooth=True):
    """The left half from the top to the bottom becomes a closed shape."""
    L = sp(P, False) if smooth else np.asarray(P, float); return np.vstack([L, mir(L)])
def tf(P, dx=0, dy=0, k=1, rot=0, at=(50, 50)):
    r = np.radians(rot); c = np.array(at, float); Q = (np.asarray(P, float) - c) * k; return np.c_[Q[:, 0] * np.cos(r) - Q[:, 1] * np.sin(r), Q[:, 0] * np.sin(r) + Q[:, 1] * np.cos(r)] + c + (dx, dy)
def band(P, w):
    """A closed shape around a line. The width can change along the line."""
    P = np.asarray(P, float); d = np.gradient(P, axis=0); d /= np.hypot(*d.T)[:, None] + 1e-9; n = np.c_[-d[:, 1], d[:, 0]]
    w = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(w))), np.atleast_1d(w))[:, None] / 2; return np.vstack([P + n * w, (P - n * w)[::-1]])

def blur(a, r): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(float(r * K))), float) / 255
def noise(scale, seed):
    n = max(2, int(100 / scale)); im = Image.fromarray((np.random.default_rng(seed).random((n, n)) * 255).astype('uint8')).resize((S, S), Image.BICUBIC); return np.asarray(im, float) / 255
def fill(*polys):
    im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im)
    for P in polys: d.polygon([tuple(p) for p in np.asarray(P) * K], fill=255)
    return np.asarray(im) > 127
def stroke(P, w, closed=False):
    P = np.asarray(P, float); im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im)
    if closed: P = np.vstack([P, P[:1]])
    m = max(2, int(np.sum(np.hypot(*np.diff(P, axis=0).T)) * 3)); s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; q = np.linspace(0, s[-1], m)
    Q = np.c_[np.interp(q, s, P[:, 0]), np.interp(q, s, P[:, 1])]; W = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(np.atleast_1d(w))), np.atleast_1d(w)) / 2
    for (x, y), r in zip(Q * K, W * K): d.ellipse([x - r, y - r, x + r, y + r], fill=255)
    return np.asarray(im) > 127

class Cut:
    def __init__(s, rot=0, k=1, dx=0, dy=0): s.A = np.zeros((S, S), bool); s.t = lambda P: tf(P, dx, dy, k, rot)
    def part(s, *polys, base=.3, amp=.75, ang=35, gap=2.1, bend=1.6, w=1.5, halo=.9, round=None):
        """base: how dark the material is. amp: how strong the shadow is. ang: the direction of the cuts. bend: how much the cuts follow the form."""
        P = [s.t(p) for p in polys]; m = fill(*P); size = np.sqrt(m.sum()) / K; r = round or np.clip(size * .2, 1.2, 9)
        h = blur(m, r) * .6 + blur(m, r * .45) * .4; gy, gx = np.gradient(h, 1 / K); tone = base + amp * np.clip((gx * .62 + gy * .78) * -r * 1.35, -1, 1) * 1; a = np.radians(ang)
        phase = (X * np.sin(a) - Y * np.cos(a)) / gap + bend * h * size / 14 / gap * 2; wave = np.abs((phase % 1) - .5) * 2
        q = np.clip(tone, 0, 1); q = np.where(q < .14, 0, np.where(q > .86, 1.1, q)); ink = wave < q
        if halo: s.A &= ~np.any([stroke(p, halo * 2 + w, True) for p in P], axis=0)
        s.A = np.where(m, ink, s.A)
        for p in P: s.A |= stroke(p, w, True) | (stroke(p + (.45, .55), w, True) & m)
        return s
    def dark(s, *polys, halo=0):
        if halo: s.A &= ~np.any([stroke(s.t(p), halo * 2, True) for p in polys], axis=0)
        s.A |= fill(*[s.t(p) for p in polys]); return s
    def light(s, *polys): s.A &= ~fill(*[s.t(p) for p in polys]); return s
    def ink(s, P, w=1, closed=False): s.A |= stroke(s.t(P), w, closed); return s
    def carve(s, P, w=1, closed=False): s.A &= ~stroke(s.t(P), w, closed); return s
    def sparks(s, *list):
        for x, y, r in list: s.A |= fill(star(x, y, r, .2, 4))
        return s
    def save(s, path, size=320, worn=True):
        A = s.A.astype(float)
        if worn: A = A * (noise(.7, 3) * .6 + noise(2.2, 4) * .4 > .185)
        A = np.clip((blur(A, .13) - .36) / .28, 0, 1); out = np.zeros((S, S, 4), 'uint8'); out[..., :3] = (58, 40, 22); out[..., 3] = A * 255
        Image.fromarray(out).resize((size, size), Image.LANCZOS).save(path, 'PNG', optimize=True)
