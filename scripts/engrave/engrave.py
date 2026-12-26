"""The engraver: it makes woodcuts with clean lines from flowing outlines, and writes them as SVG files.

It works in the way of an artist:
 1. A form is one closed outline. The engraver lets it swell, so that it becomes a rounded body. Folds and hollows press into this body.
 2. The light comes from the upper left. It decides how dark every place is, and forms in front throw a shadow on the forms behind them.
 3. The lines are flat cuts through the body, so they bend around it. They become thick in the dark, and they end in a point in the light.
The paper is 100 units wide and high. Needs numpy, scipy, opencv and scikit-image.
"""
import numpy as np, cv2
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from skimage.measure import find_contours

R, LOW = 20, 4                      # working pixels for one unit, for the lines and for the bodies
N = 100 * R
Y, X = np.mgrid[0:N, 0:N].astype(np.float32) / R
LIGHT = np.array([-.50, -.62, .60]); LIGHT /= np.linalg.norm(LIGHT)

def curve(P, closed=True, n=14):
    """A smooth line through points. A point with a third number 1 is a sharp corner."""
    P = [tuple(p) + (0,) * (3 - len(p)) for p in P]; L = len(P); out = []
    for i in range(L if closed else L - 1):
        a, b, c, d = P[(i - 1) % L] if closed or i else P[0], P[i], P[(i + 1) % L], P[(i + 2) % L] if closed or i + 2 < L else P[-1]
        A, B, C, D = (np.array(q[:2], float) for q in (a, b, c, d)); l = np.hypot(*(C - B)) or 1e-6
        t1 = np.zeros(2) if b[2] else (C - A) / (np.hypot(*(B - A)) + l + 1e-9) * l
        t2 = np.zeros(2) if c[2] else (D - B) / (l + np.hypot(*(D - C)) + 1e-9) * l
        if b[2]: t1 = (C - B) * .9 - t2 * .3
        if c[2]: t2 = (C - B) * .9 - t1 * .3
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        out.append((2 * t**3 - 3 * t**2 + 1) * B + (t**3 - 2 * t**2 + t) * t1 + (-2 * t**3 + 3 * t**2) * C + (t**3 - t**2) * t2)
    if not closed: out.append(np.array([P[-1][:2]], float))
    return np.concatenate(out)

VIEW = [1., 0., 0.]
def fit(k=1., x=0., y=0.):
    """Makes the complete drawing smaller, or moves it, so that nothing lies outside the paper."""
    VIEW[:] = [k, x, y]
def seen(q): return (np.asarray(q, float) - 50) * VIEW[0] + 50 + np.array(VIEW[1:])

def fill(polys, r=R):
    polys = [seen(p) for p in polys]; m = np.zeros((100 * r, 100 * r), np.uint8); cv2.fillPoly(m, [np.round(p * r * 16).astype(np.int32) for p in polys], 255, cv2.LINE_AA, 4); return m.astype(np.float32) / 255

def ribbon(P, w0, w1=None, mid=None, closed=False):
    """The outline of a band along a line: w0 at the start, "mid" in the middle, and w1 at the end."""
    q = curve(P, False); d = np.gradient(q, axis=0); d /= np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-9; s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); s /= s[-1]
    w1 = w0 if w1 is None else w1; w = np.interp(s, [0, .5, 1], [w0, (w0 + w1) / 2 if mid is None else mid, w1]) / 2 if not callable(w0) else np.array([w0(v) for v in s]) / 2
    nrm = np.stack([-d[:, 1], d[:, 0]], 1); return np.concatenate([q + nrm * w[:, None], (q - nrm * w[:, None])[::-1]])

def swell(m):
    """A rounded body over a flat form (the answer to a soap film under pressure)."""
    k = R // LOW; a = cv2.resize(m, (100 * LOW, 100 * LOW), interpolation=cv2.INTER_AREA) > .5; idx = -np.ones(a.shape, int); n = int(a.sum())
    if not n: return np.zeros_like(m)
    idx[a] = np.arange(n); y, x = np.nonzero(a); rows, cols, vals = [np.arange(n)], [np.arange(n)], [np.full(n, 4.)]
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        yy, xx = np.clip(y + dy, 0, a.shape[0] - 1), np.clip(x + dx, 0, a.shape[1] - 1); j = idx[yy, xx]; ok = j >= 0; rows.append(np.arange(n)[ok]); cols.append(j[ok]); vals.append(np.full(ok.sum(), -1.))
    u = spsolve(coo_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), (n, n)).tocsc(), np.full(n, 1. / LOW**2)); f = np.zeros(a.shape, np.float32); f[a] = np.sqrt(np.maximum(u, 0) * 2)
    f = cv2.GaussianBlur(f, (0, 0), 1.6); return cv2.GaussianBlur(cv2.resize(f, (N, N), interpolation=cv2.INTER_CUBIC), (0, 0), R * .5)

def near(P, closed=False):
    """The distance of every place from a line, and how far along the line it is (0 to 1)."""
    q = seen(curve(P, closed)); s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); r = 5; yy, xx = np.mgrid[0:100 * r, 0:100 * r] / r; best = np.full(xx.shape, 1e9); at = np.zeros(xx.shape)
    for i in range(len(q) - 1):
        a, d = q[i], q[i + 1] - q[i]; l2 = d @ d + 1e-12; t = np.clip(((xx - a[0]) * d[0] + (yy - a[1]) * d[1]) / l2, 0, 1); e = np.hypot(xx - a[0] - t * d[0], yy - a[1] - t * d[1]); w = e < best; best[w] = e[w]; at[w] = (s[i] + t[w] * (s[i + 1] - s[i])) / s[-1]
    up = lambda f: cv2.resize(f.astype(np.float32), (N, N), interpolation=cv2.INTER_LINEAR); return up(best), up(at)

class Plate:
    def __init__(self):
        fit(); self.tone = np.zeros((N, N), np.float32); self.phase = np.zeros((N, N), np.float32); self.body = np.zeros((N, N), np.float32); self.black = np.zeros((N, N), np.float32); self.white = np.zeros((N, N), np.float32)

    def form(self, *paths, ang=35, gap=1.5, bend=1.0, puff=1.0, dark=.0, hard=1.0, folds=(), line=.55, halo=.5, shadow=.55, holes=(), flow=None, polys=(), tone=None, inner=None):
        """Adds one body. "folds" are [points, width, depth]: a positive depth is a ridge, and a negative one is a hollow. "flow" is a line that the cuts follow."""
        P = [curve(p) for p in paths] + list(polys); m = np.maximum.reduce([fill([q]) for q in P])
        for h in holes: m = m * (1 - fill([curve(h) if not isinstance(h, np.ndarray) else h]))
        h = swell(m) * puff
        for f in folds:
            d, s = near(f[0]); taper = np.maximum(np.sin(np.clip(s, 0, 1) * np.pi), 0) ** 1.3 if len(f) < 4 else np.clip(s * 4, 0, 1) if f[3] == 'end' else 1.; h = h + np.exp(-(d / f[1]) ** 2) * f[2] * taper
        gy, gx = np.gradient(cv2.GaussianBlur(h, (0, 0), R * .22)); gx *= R; gy *= R; nz = 1 / np.sqrt(1 + gx**2 + gy**2); lam = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) * nz
        t = np.clip(.62 - lam * .60 * hard + dark + (1 - nz) * .22, 0, 1.2)
        if tone is not None: t = t + tone(X, Y)
        a = np.radians(ang); ph = (X * np.cos(a) + Y * np.sin(a) + h * bend) / gap
        if flow is not None: d, s = near(flow[0]); ph = d / gap + h * bend * .25 / gap if len(flow) < 2 else (s * flow[1] + h * bend * .3) / gap
        # A thin white line keeps this body apart from the one behind it, and its shadow falls to the lower right.
        far = cv2.distanceTransform((m < .5).astype(np.uint8), cv2.DIST_L2, 5) / R; cast = cv2.GaussianBlur(np.roll(np.roll(m, int(1.5 * R), 0), int(1.2 * R), 1), (0, 0), 1.3 * R) * shadow
        self.tone = self.tone + cast * self.body; self.white = np.where((far < halo) & (m < .5) & (self.body > 0), 1, self.white); inside = m > .5
        self.tone[inside] = t[inside]; self.phase[inside] = ph[inside]; self.black[inside] = 0; self.white[inside] = 0; self.body = np.maximum(self.body, m)
        # The line around the body is thicker on the side of the shadow.
        depth = cv2.distanceTransform(inside.astype(np.uint8), cv2.DIST_L2, 5) / R; g = cv2.GaussianBlur(m, (0, 0), R * .8); ey, ex = np.gradient(g); l = np.hypot(ex, ey) + 1e-6; side = np.clip((ex * LIGHT[0] + ey * LIGHT[1]) / l * 1.2 + .15, 0, 1); w = line * (.55 + 1.15 * cv2.GaussianBlur(side.astype(np.float32), (0, 0), R * .5))
        self.black = np.where(inside & (depth < w), 1, self.black); self.last = m; return self

    def cut(self, P, w=.7, w1=None, ink=1, mid=None, inside=True):
        """One single stroke that begins and ends in a point."""
        k = fill([ribbon(P, .05, .05 if w1 is None else w1, w if mid is None else mid)]) > .5
        if inside: k &= self.body > .5
        if ink: self.black[k] = 1; self.white[k] = 0
        else: self.white[k] = 1; self.black[k] = 0
        return self
    def solid(self, *paths, ink=1, polys=()):
        k = fill([curve(p) for p in paths] + list(polys)) > .5
        if ink: self.black[k] = 1; self.white[k] = 0
        else: self.white[k] = 1; self.black[k] = 0
        if ink: self.body = np.maximum(self.body, k.astype(np.float32))
        return self
    def shade(self, P, w, d):
        """Makes the places near a line darker, or lighter with a negative number."""
        q, s = near(P); self.tone += (np.exp(-(q / w) ** 2) * d * (self.body > .5)).astype(np.float32); return self

    def ink_now(self):
        """All places that are black now."""
        t = np.clip((self.tone - .10) / .78, 0, 1); cover = np.where(t > .93, 1.2, t ** .92 * .97); f = np.abs((self.phase % 1) - .5) * 2
        k = ((f < cover) & (t > .025) & (self.body > .5)) | (self.black > .5); return k & ~(self.white > .5)
    def ink(self): return cv2.GaussianBlur(self.ink_now().astype(np.float32), (0, 0), R * .085)
    def svg(self, path):
        v = np.pad(self.ink(), 2); d = []
        for c in find_contours(v, .5):
            if len(c) < 12: continue
            q = (c[:, ::-1] - 2) / R * 10; a = q[:, 0] @ np.roll(q[:, 1], 1) - q[:, 1] @ np.roll(q[:, 0], 1)
            if abs(a) < 14: continue
            p = cv2.approxPolyDP(q[:-1].astype(np.float32).reshape(-1, 1, 2), .5, True).reshape(-1, 2)
            if len(p) < 3: continue
            d.append(smooth(p))
        s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4000 4000"><path fill-rule="evenodd" d="' + ''.join(d) + '"/></svg>'; open(path, 'w').write(s); return len(s)
    def png(self, path, n=1000): v = np.clip((self.ink() - .5) * 3 + .5, 0, 1); cv2.imwrite(path, cv2.resize(255 - v * 255, (n, n), interpolation=cv2.INTER_AREA))

def smooth(p):
    """Turns a line of points into soft curves. Real corners stay sharp. The numbers are whole and relative, so the file stays small."""
    n = len(p); v1 = p - np.roll(p, 1, 0); v2 = np.roll(p, -1, 0) - p; turn = np.abs(np.degrees(np.arctan2(v1[:, 0] * v2[:, 1] - v1[:, 1] * v2[:, 0], (v1 * v2).sum(1)))); sharp = turn > 62
    P = np.round(p * 4).astype(int); M = np.round((p + np.roll(p, -1, 0)) * 2).astype(int); f = lambda *v: ''.join((' ' if i and q >= 0 else '') + str(q) for i, q in enumerate(v)); at = M[-1]; o = [f'M{f(*at)}']
    for i in range(n):
        a, b = P[i] - at, M[i] - at; o.append(f'l{f(*a)}l{f(*(M[i] - P[i]))}' if sharp[i] else f'q{f(*a, *b)}'); at = M[i]
    return ''.join(o) + 'z'
