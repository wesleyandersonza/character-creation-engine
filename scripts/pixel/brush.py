"""The brush for the pixel scenes. Everything is painted directly on a small grid of 480 x 240 pixels, the size of the tavern room, and in the same way as the tavern:
colours that turn to violet in the dark, clear dark outlines, patterns of single pixels between two tones, and warm lamps."""
import numpy as np, colorsys, cv2
W, H = 480, 240
Y, X = np.mgrid[0:H, 0:W]
_b = np.array([[0]]);
for _ in range(3): _b = np.block([[4 * _b, 4 * _b + 2], [4 * _b + 3, 4 * _b + 1]])
BAYER = (np.tile(_b, (H // 8 + 1, W // 8 + 1))[:H, :W] + .5) / 64
INK = np.array([26, 15, 28], float)
def rgb(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) if isinstance(c, str) else np.asarray(c, float)
def ramp(c, n=6, dark=.30, light=1.0):
    """From a deep violet shadow to a warm light, with the colour itself in the middle."""
    c = rgb(c) / 255; h, l, s = colorsys.rgb_to_hls(*c); o = []
    for i in range(n):
        t = i / (n - 1) * 2 - 1
        if t < 0: q = c * (1 + t * (1 - dark)) * (1 - .30 * -t) + np.array([.17, .09, .24]) * (.30 * -t)
        else: q = c + (np.array([1, .93, .74]) - c) * t * .55 * light
        o.append(np.clip(q, 0, 1) * 255)
    return np.array(o)
def noise(seed, sx, sy=None, octaves=3, w=W, h=H):
    r = np.random.default_rng(abs(int(seed))); out = np.zeros((h, w)); a = 1; tot = 0; sy = sy or sx
    for o in range(octaves):
        gw, gh = max(2, int(w / sx * 2**o) + 2), max(2, int(h / sy * 2**o) + 2); g = r.random((gh, gw)).astype(np.float32); out += a * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); tot += a; a *= .5
    return np.clip(out / tot, 0, 1)
def rough(seed, scale, amp, base=0, octaves=4): return base + (noise(seed, scale, 1e9, octaves, W, 2)[0] - .5) * 2 * amp
def poly(P, h=H, w=W): m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.round(np.array(P, float) * 16).astype(np.int32)], 1, cv2.LINE_8, 4); return m > 0
def smooth(P, closed=True, n=10):
    P = np.array(P, float); L = len(P); o = []
    for i in range(L if closed else L - 1):
        a, b, c, d = (P[(i + k) % L] if closed else P[min(max(i + k, 0), L - 1)] for k in (-1, 0, 1, 2)); t = np.linspace(0, 1, n, endpoint=False)[:, None]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    if not closed: o.append(P[-1:])
    return np.concatenate(o)
def blob(P): return poly(smooth(P))
def disc(x, y, r, ry=None): return ((X - x) / r)**2 + ((Y - y) / (ry or r))**2 <= 1
def box(x, y, w, h): return (X >= x) & (X < x + w) & (Y >= y) & (Y < y + h)
def band(P, w0, w1=None):
    """A line that becomes thinner or thicker."""
    q = smooth(P, False); w = np.linspace(w0, w0 if w1 is None else w1, len(q)); m = np.zeros((H, W), np.uint8)
    for (a, b), k in zip(zip(q[:-1], q[1:]), w): cv2.line(m, tuple(np.round(a).astype(int).tolist()), tuple(np.round(b).astype(int).tolist()), 1, max(1, int(round(k))))
    return m > 0
def shift(m, dx, dy): o = np.zeros_like(m); o[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] = m[max(0, -dy):H + min(0, -dy), max(0, -dx):W + min(0, -dx)]; return o
def grow(m, k=1): return cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_CROSS, (2 * k + 1, 2 * k + 1))) > 0
def edge(m): return grow(m) & ~m

class Scene:
    def __init__(s, seed=1): s.c = np.zeros((H, W, 3)); s.keep = np.zeros((H, W), bool); s.lamps = []; s.r = np.random.default_rng(abs(int(seed))); s.seed = seed; s.top = None
    def flat(s, m, c): s.c[m] = rgb(c); s.keep &= ~m; return m
    def tone(s, m, t, r, d=.9):
        """Fills a form with tones from 0 to 1. "d" is the strength of the pattern between two tones."""
        r = ramp(r) if isinstance(r, str) else r; n = len(r); i = np.clip(np.floor(np.broadcast_to(t, (H, W)) * (n - 1) + .5 + (BAYER - .5) * d), 0, n - 1).astype(int); s.c[m] = r[i][m]; s.keep &= ~m; return m
    def line(s, m, c=INK, k=1.): s.c[m] = s.c[m] * (1 - k) + rgb(c) * k
    def out(s, m, c=INK): s.line(edge(m), c); return m
    def solid(s, m, c, side=-1, sh=4, li=2, base=.5, ink=True, d=.0, tex=0.):
        """A body in flat tones, as in a cartoon: a shadow on one side, and a light edge on the other."""
        t = np.full((H, W), base); t[m & ~shift(m, side * sh, -sh // 2)] -= .22; t[m & ~shift(m, side * sh * 2 // 5, -sh // 4)] -= .16; t[m & ~shift(m, -side * li, li)] += .24
        if tex: t = t + (noise(s.seed + 5, 5, 5, 2) - .5) * tex
        s.tone(m, t, c, d)
        if ink: s.out(m)
        return m
    def shine(s, m): s.keep |= m
    def lamp(s, x, y, r, c='#ffb050', k=1., wide=1.): s.lamps.append((x, y, r, rgb(c) / 255, k, wide))
    # ---- The sky and the distance ----
    def sky(s, stops, low=150, d=1.):
        """Bands of colour that are mixed with a pattern."""
        R = np.array([rgb(c) for c in stops]); n = len(R); t = np.clip(Y / low, 0, 1) * (n - 1); i = np.floor(t); f = t - i; k = (i + (np.floor(f * 6 + .5) / 6 > BAYER)).clip(0, n - 1).astype(int); s.c[:] = R[k]
    def stars(s, n=90, low=120, c='#e8e0f4'):
        for _ in range(n): x, y = int(s.r.integers(0, W)), int(s.r.integers(0, low)); k = s.r.random(); s.c[y, x] = s.c[y, x] * (1 - k) + rgb(c) * k; s.keep[y, x] = True
        for _ in range(n // 14):
            x, y = int(s.r.integers(4, W - 4)), int(s.r.integers(4, low - 10))
            for a, b in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)): s.c[y + b, x + a] = rgb(c) * (1 if a == b == 0 else .72); s.keep[y + b, x + a] = True
    def moon(s, x, y, r, c='#f4e8c8', full=True):
        m = disc(x, y, r); 
        for k, a in ((2.1, .10), (1.7, .12), (1.35, .16)): q = disc(x, y, r * k) & (BAYER > .5); s.line(q, c, a)
        if not full: m &= ~disc(x + r * .55, y - r * .2, r * .95)
        s.tone(m, np.where(disc(x - r * .25, y - r * .25, r * .8), .7, .52), ramp(c, 5, .6)); 
        if full:
            for a, b, q in ((-.3, -.2, .22), (.3, .3, .26), (.35, -.4, .13), (-.2, .5, .13)): s.line(disc(x + a * r, y + b * r, q * r), '#c8b098', .6)
        s.shine(m)
    def streak(s, x, y, w, c, seed=0):
        """A long thin cloud, as over the tavern."""
        r = np.random.default_rng(seed + int(x)); m = np.zeros((H, W), bool)
        for i in range(5): a = r.random() * w * .5; m |= box(int(x + a), y + i * 2 - 4, int(w * (.35 + r.random() * .5)), 2 + (i % 2))
        s.flat(m, c); s.line(m & ~shift(m, 0, -2), ramp(c)[2]); return m
    def cumulus(s, x, y, k, c, seed=0):
        r = np.random.default_rng(abs(int(seed))); m = np.zeros((H, W), bool); t = np.full((H, W), .3)
        for i in range(11): a = (i / 10 - .5) * 2; q = k * (.22 + .22 * r.random()) * (1.15 - a * a * .6); cx, cy = x + a * k, y - q * (.45 + .5 * r.random() * (1 - a * a)); b = disc(cx, cy, q, q * .84) & (Y <= y); t[b] = np.where(disc(cx - q * .22, cy - q * .26, q * .74, q * .64), np.where(disc(cx - q * .3, cy - q * .4, q * .42, q * .36), .95, .72), .45)[b]; m |= b
        t = np.where(Y > y - k * .14, np.minimum(t, .3), t); s.tone(m, t, c, .5); return m
    def range_(s, base, amp, scale, c, seed, snow=None, haze=0.):
        """Mountains: every peak has a light side and a dark side, and small ridges run down from it."""
        r = np.random.default_rng(abs(int(seed))); n = int(W / scale) + 3; px = np.arange(-1, n) * scale + r.uniform(-.3, .3, n + 1) * scale; ph = base - amp * r.uniform(.45, 1, n + 1); q = rough(seed + 1, 9, 5, 0, 3); hgt = np.full((H, W), 1e9); lit = np.zeros((H, W))
        for a, b in zip(px, ph):
            slope = r.uniform(.62, .95); top = b + np.abs(X - a) * slope * amp / (scale * .75) + q[X % W] * np.clip(np.abs(X - a) / 12, 0, 1); near = top < hgt; wob = a + np.sin(Y * .19 + a) * 2.6 + (noise(int(a) + seed + 99, 1e9, 9, 3, 2, H)[:, :1] - .5) * 16 * np.clip((Y - b) / 24, 0, 1); rid = np.sin((X - a) * .34 + (Y - b) * .42 * np.sign(wob - X)) > .55; lit[near] = np.where(X < wob, .64 - .14 * rid, .24 + .10 * rid)[near]; hgt = np.minimum(hgt, top)
        m = Y >= hgt; t = lit + np.clip((hgt - Y + 30) / 160, -.2, .2); s.tone(m, t + haze * np.clip((Y - base + 26) / 60, 0, 1) * .3, c, .7)
        if snow is not None: cap = m & (Y < hgt + snow + rough(seed + 7, 7, 6)[X] + (lit < .4) * -4); s.tone(cap, np.where(lit > .4, .9, .42), '#b8bcd8')
        return m
    def hill(s, y0, y1, c, seed, amp=7, scale=120, tex=1., bow=0):
        """A meadow with tufts of grass. The far edge is y0 on the left and y1 on the right."""
        top = np.linspace(y0, y1, W) + rough(seed, scale, amp, 0, 3) - np.sin(np.linspace(0, np.pi, W)) * bow; m = Y >= top[X]; dep = np.clip((Y - top[X]) / 90, 0, 1); t = .58 - dep * .22 + (noise(seed + 2, 60, 14, 3) - .5) * .5 * tex; s.tone(m, t, c); r = np.random.default_rng(seed + 3); R = ramp(c)
        for _ in range(int(420 * tex)):
            x = int(r.integers(0, W)); y = int(top[x] + r.random()**1.5 * (H - top[x])); k = 1 + int((y - top[x]) / 45)
            for j in range(-1, 2):
                for i in range(k + 1 - abs(j)):
                    if 0 <= y - i < H and 0 <= x + j < W and m[min(H - 1, y), x]: s.c[y - i, x + j] = R[4 if i == k - abs(j) else 1 if j > 0 else 3]
        s.line(m & ~shift(m, 0, 1), R[4]); s.keep &= ~m; return m
    def path(s, pts, c, seed=0):
        """A path that becomes narrow far away. Points: x, y, width."""
        q = smooth([(a, b, w) for a, b, w in pts], False, 24); L, Q = [], []
        for a, b, w in q: L.append((a - w / 2, b)); Q.insert(0, (a + w / 2, b))
        m = poly(L + Q); j = (noise(seed + 1, 6, 4, 2) - .5) * 1; m = (cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.6) + j * .5) > .5; s.tone(m, .5 + (noise(seed + 2, 40, 5, 3) - .5) * .8, c, .8); R = ramp(c); s.line(m & ~shift(m, 0, 1), R[1]); r = np.random.default_rng(abs(int(seed)))
        ys, xs = np.nonzero(m)
        for _ in range(min(60, len(ys) // 60)):
            i = r.integers(len(ys)); x, y = xs[i], ys[i]; k = 1 + (y - ys.min()) // 34; b = disc(x, y, k + .5, max(1, k * .6)) & m; s.line(b, R[4]); s.line(shift(b, 0, 1) & ~b & m, R[1])
        return m
    # ---- Plants ----
    def tree(s, x, y, h, leaf='#5c8a3c', bark='#6a4634', seed=0, wide=.5, side=-1, bare=False, trunk=.09):
        """A tree with real branches, and with clumps of leaves that have a light side and a dark side."""
        r = np.random.default_rng(abs(int(seed))); ends = []; wood = np.zeros((H, W), bool); q0 = h * trunk
        def grow_(px, py, a, l, w, d):
            ex, ey = px + np.cos(a) * l, py + np.sin(a) * l; nonlocal wood; wood |= band([(px, py), ((px + ex) / 2 + r.uniform(-.1, .1) * l, (py + ey) / 2), (ex, ey)], w, w * .62)
            if d == 0: ends.append((ex, ey)); return
            if d < 3: ends.append((ex, ey))
            for k in range(3 if d > 1 else 2): grow_(ex, ey, a + r.uniform(-.85, .85) * (.8 if k else .45), l * r.uniform(.58, .8), w * .6, d - 1)
        grow_(x, y, -np.pi / 2 + r.uniform(-.08, .08), h * .36, q0, 3)
        for a in (-1, -.45, .5, 1): wood |= band([(x, y - q0), (x + a * q0, y), (x + a * q0 * 1.9, y + 2 + r.random() * 2)], q0 * .5, 1)
        if not bare:
            cx, cy = x, y - h * .66; blobs = [(ex + r.uniform(-4, 4), ey + r.uniform(-4, 4), h * r.uniform(.085, .15)) for ex, ey in ends] + [(cx + np.cos(a) * h * wide * .5 * q, cy + np.sin(a) * h * .26 * q, h * r.uniform(.09, .14)) for a, q in zip(r.uniform(0, 6.3, 26), r.uniform(.2, 1, 26)**.5)]; blobs.sort(key=lambda b: b[1] + b[0] * side * -.12)
            crown = np.zeros((H, W), bool); t = np.zeros((H, W)); jag = noise(seed + 11, 3.2, 3.2, 1); clump = []
            for bx, by, br in blobs:
                f = np.hypot((X - bx) / br, (Y - by) / (br * .82)); b = f + (jag - .5) * .55 < 1; crown |= b; clump.append((b, bx, by, br))
            dark = crown.copy(); s.tone(crown, .12, leaf, .3); lx = side
            for b, bx, by, br in clump: g = ((X - bx) * lx * .62 + (Y - by) * -.78) / br; g = g + (jag - .5) * .9; hi = .34 + g * .34 + ((cy - by) / (h * .5)) * .18 + ((bx - x) * lx) / (h * wide) * .14; s.tone(b & ~grow(~b, 1) if br > 9 else b, hi, leaf, .5)
            low = wood & ~(crown & (Y < y - h * .40)); s.solid(low, bark, side, max(2, int(q0 * .45)), 1, .42, False, .5, .5); s.line(edge(crown | low) , INK, .8)
            hol = crown & (noise(seed + 21, 7, 7, 2) > .74) & ~grow(~crown, 3); s.line(hol, ramp(leaf)[0], .8)
        else: s.solid(wood, bark, side, max(2, int(q0 * .45)), 1, .42, True, .5, .5)
        return wood
    def pine(s, x, y, h, c='#3c6a54', seed=0, ink=True, side=-1):
        r = np.random.default_rng(abs(int(seed))); m = np.zeros((H, W), bool); t = np.zeros((H, W)); n = max(4, int(h / 11)); tr = box(int(x - h * .025), int(y - h * .14), max(2, int(h * .05)), int(h * .15)); s.solid(tr, '#5a3c34', side, 2, 1, .35, ink)
        for i in range(n):
            q = i / (n - 1); cy = y - h * .10 - (1 - q) * 0 - (n - 1 - i) / n * h * .88; w = h * (.06 + .24 * ((i + 1) / n)**.9); l = (X - x) / w; dip = cy + np.abs(l)**1.5 * h * .085 + (noise(seed + i, 3, 1e9, 1)[0][X] - .5) * 6; top = cy - h * .16 * (1 - np.abs(l)); b = (np.abs(l) < 1) & (Y < dip) & (Y > top); m |= b; t[b] = (.42 - l * -side * -.22 + np.clip((dip - Y) / (h * .2), 0, 1) * .3 - .22 * (Y > dip - 2))[b]
        s.tone(m, t, c, .6)
        if ink: s.line(edge(m), INK, .75)
        return m
    def wood(s, y, h, c, seed, dense=9, ink=False):
        """A line of trees, far away."""
        r = np.random.default_rng(abs(int(seed))); top = y - h * (.5 + .5 * noise(seed, 60, 1e9, 2, W, 2)[0]); 
        for x in range(-6, W + 6, dense): k = r.uniform(.6, 1.1); s.pine(x + r.integers(-3, 4), y + 2, h * k, c, seed + x + 50, ink)
    def bush(s, x, y, w, c='#4c7a3c', seed=0):
        r = np.random.default_rng(abs(int(seed))); jag = noise(seed + 1, 3, 3, 1)
        for i in range(7): a = (i / 6 - .5) * 2; q = w * .26 * (1.2 - abs(a) * .5); cx, cy = x + a * w * .42, y - q * .6; b = (np.hypot((X - cx) / q, (Y - cy) / q) + (jag - .5) * .5 < 1) & (Y <= y); s.tone(b, .4 + ((cx - X) * .3 + (cy - Y)) / q * .3 + (jag - .5) * .4, c, .5)
    def ferns(s, y, c, seed, n=14, size=16):
        r = np.random.default_rng(abs(int(seed))); R = ramp(c)
        for _ in range(n):
            x = r.integers(0, W); b = y + r.integers(-4, 6)
            for k in range(6):
                a = -np.pi / 2 + (k - 2.5) * .42; l = size * r.uniform(.7, 1.1); P = [(x, b), (x + np.cos(a) * l * .6, b + np.sin(a) * l * .8), (x + np.cos(a) * l * 1.15, b + np.sin(a) * l * .62)]; s.line(band(P, 2, 1), R[2 + k % 3])
    def rock(s, x, y, w, h, c='#8c8894', seed=0, moss=None, ink=True):
        """A stone with flat sides."""
        r = np.random.default_rng(abs(int(seed))); n = 9; a = np.linspace(np.pi, 2 * np.pi, n); P = [(x + np.cos(q) * w / 2 * r.uniform(.86, 1.05), y + np.sin(q) * h * r.uniform(.8, 1.05)) for q in a]; P = [(x - w / 2, y)] + P[1:-1] + [(x + w / 2, y)]; m = poly(P + [(x + w * .4, y + h * .08), (x - w * .4, y + h * .08)]); K = [(x + r.uniform(-.34, .34) * w, y - r.uniform(.1, .85) * h) for _ in range(max(4, int(w / 9)))]; d = np.stack([np.hypot((X - a), (Y - b) * 1.1) for a, b in K]); i = d.argmin(0); v = np.array([.36 - (a - x) / w * .5 + (y - b) / h * .34 + r.uniform(-.1, .1) for a, b in K]); s.tone(m, v[i] + (noise(seed + 2, 5, 5, 2) - .5) * .3, c, .7)
        if moss: s.tone(m & (Y < y - h * .55 + noise(seed + 4, 9, 9, 2) * h * .5 - h * .2) & (v[i] > .3), .5 + (noise(seed + 5, 4, 4, 1) - .5) * .7, moss, .6)
        if ink: s.out(m)
        return m
    # ---- Things that people build ----
    def stones(s, m, c, bw=20, bh=10, seed=0, gap=None, vary=.32, moss=None, wear=.5):
        """A wall of single stones. No two of them are the same."""
        r = np.random.default_rng(abs(int(seed))); R = ramp(c); g = rgb(gap) if gap else R[0]; s.c[m] = g; y = 0; row = 0
        while y < H:
            hh = max(4, int(bh * r.uniform(.8, 1.2))); x = -int(r.integers(0, bw))
            while x < W:
                ww = max(5, int(bw * r.uniform(.6, 1.35))); v = .46 + r.uniform(-vary, vary) * .7; b = np.s_[max(0, y):min(H, y + hh - 1), max(0, x):min(W, x + ww - 1)]; sub = m[b]
                if sub.any():
                    yy, xx = np.mgrid[0:sub.shape[0], 0:sub.shape[1]]; hh_, ww_ = sub.shape; t = np.full(sub.shape, v); t[(yy == 0)] += .2; t[:, 0] += .1; t[-1:] -= .2; t[:, -1] -= .12; cor = ((yy + xx) < 1) | ((yy + ww_ - 1 - xx) < 1) | ((hh_ - 1 - yy + xx) < 1) | ((hh_ + ww_ - 2 - yy - xx) < 1)
                    k = np.clip(np.floor(t * 5 + .5 + (BAYER[b] - .5) * .9 * wear), 0, 5).astype(int); px = R[k]; keep = sub & ~cor; s.c[b][keep] = px[keep]
                x += ww
            y += hh; row += 1
        s.keep &= ~m; sp = m & (noise(seed + 3, 3, 3, 1) > .86); s.line(sp, R[1], .5)
        if moss: q = m & (noise(seed + 9, 26, 20, 3) > .66); s.tone(q & (BAYER > .3), .5 + (noise(seed + 8, 4, 4, 1) - .5), moss)
        return m
    def boards(s, m, c, w=9, way='x', seed=0, d=.7):
        r = np.random.default_rng(abs(int(seed))); A, B = (Y, X) if way == 'x' else (X, Y); n = A // w; v = r.uniform(-.13, .13, 200); sh = r.integers(0, 90, 200); g = noise(seed + 1, 34 if way == 'x' else 3, 3 if way == 'x' else 34, 2); t = .46 + v[n % 200] + (g - .5) * .6; R = ramp(c); s.tone(m, t, R, d); s.line(m & (A % w == 0), R[0], .85); s.line(m & (A % w == 1), R[4], .35); s.line(m & ((B + sh[n % 200]) % 84 == 0) & (A % w > 0), R[0], .8); s.keep &= ~m; return m
    def tiles(s, m, c1, c2, y0, vx=215, size=34, seed=0):
        """A floor of squares that becomes narrow far away."""
        z = 60 / np.maximum(Y - y0 + 14, 1); u = (X - vx) * z / size * 1.4; v = z * 9; k = (np.floor(u) + np.floor(v)).astype(int) % 2; tx = (noise(seed, 9, 5, 2) - .5) * .5 + np.clip((Y - y0) / 200, 0, .2); s.tone(m & (k == 0), .5 + tx, c1); s.tone(m & (k == 1), .5 + tx, c2); e = (np.abs(u - np.round(u)) < .5 * z / size * 1.2) | (np.abs(v - np.round(v)) < .02 + z * .012); s.line(m & e, ramp(c1)[1], .5); return m
    def cobbles(s, m, c, y0, seed=0, big=1.):
        """Round street stones. They become larger near the front."""
        r = np.random.default_rng(abs(int(seed))); R = ramp(c); s.c[m] = R[0]; y = float(y0)
        while y < H + 8:
            k = (.35 + (y - y0) / (H - y0) * 1.0) * big; hh = 9 * k; x = -r.uniform(0, 14)
            while x < W: ww = 17 * k * r.uniform(.75, 1.3); b = disc(x + ww / 2, y + hh / 2, ww / 2 - .4, hh / 2 - .2) & m; v = .44 + r.uniform(-.15, .15); s.tone(b, np.where(Y < y + hh * .34, v + .22, np.where(Y > y + hh * .7, v - .16, v)), R, .7); x += ww
            y += hh
        return m
    def post(s, x, y, w, h, c, side=-1, ink=True, tex=.5): return s.solid(box(int(x), int(y), int(w), int(h)), c, side, max(1, w // 3), 1, .45, ink, .6, tex)
    def column(s, x, y0, y1, w, c, side=-1):
        t = .5 - np.abs((X - x) / (w / 2) + side * -.4)**1.5 * .34 + .1; m = box(int(x - w / 2), y0, w, y1 - y0); s.tone(m, t + (noise(s.seed + int(x), 4, 20, 2) - .5) * .25, c); s.line(m & ((X - int(x - w / 2)) % 5 == 4), ramp(c)[1], .5); s.out(m)
        for yy, hh, k in ((y0 - 2, 5, 6), (y0 + 3, 3, 3), (y1 - 8, 4, 3), (y1 - 4, 6, 7)): s.solid(box(int(x - w / 2 - k), yy, w + 2 * k, hh), c, side, 2, 1, .52, True, .4)
    def glass(s, m, warm=True, c=None, cell=8, lead='#2c2030', diamond=False):
        """A window with light behind it."""
        s.tone(m, .55 + (noise(s.seed + 40, 14, 14, 2) - .5) * .7 + (.12 if warm else 0), c or ('#e8a048' if warm else '#5878b0'), .9); e = ((X + Y) % cell == 0) | ((X - Y) % cell == 0) if diamond else (X % cell == 0) | (Y % cell == 0); s.line(m & e, lead); s.keep |= m & ~e; return m
    def arch(s, x, y, w, h, point=1.25):
        """The form of a pointed window or door. y is its lowest line."""
        r = w / 2; top = y - h + r * point; up = ((np.abs(X - x) + r * (point - 1)) / (r * point))**2 + ((Y - top) / (r * point * 1.02))**2 <= 1; return ((np.abs(X - x) <= r) & (Y >= top) & (Y <= y)) | (up & (Y < top) & (np.abs(X - x) <= r))
    def flame(s, x, y, k=1., c=('#fff4c0', '#ffc850', '#f07828', '#a83420'), light=60, power=.9, hue='#ffa848'):
        for q, col in ((1, c[3]), (.8, c[2]), (.55, c[1]), (.3, c[0])): m = blob([(x, y - 9 * k * q - 3 * k * (1 - q)), (x + 2.6 * k * q, y - 4 * k * q), (x + 2.4 * k * q, y), (x, y + 1.6 * k * q), (x - 2.4 * k * q, y), (x - 2.2 * k * q, y - 4 * k * q)]); s.flat(m, col); s.shine(m)
        if light: s.lamp(x, y - 3 * k, light, hue, power)
    def torch(s, x, y, side=-1, light=74): s.solid(band([(x, y + 13), (x, y)], 3), '#6a4630', side, 1, 1, .5); s.solid(box(x - 3, y - 1, 7, 3), '#5c5668', side, 1, 1); s.flame(x, y - 2, 1.35, light=light)
    def banner(s, x, y, w, h, c, sign=None, trim='#d8a840'):
        m = box(x, y, w, h) & (Y < y + h - 7 + np.abs(X - x - w / 2) * .8 * 7 / (w / 2)); t = .5 + np.sin((X - x) * .55 + 1 + Y * .02) * .16 - (Y - y) / h * .12; s.tone(m, t, c, .5); s.line(m & ~shift(m, 0, -2) | (m & ((X == x + 1) | (X == x + w - 2))), trim); s.out(m); s.solid(box(x - 3, y - 2, w + 6, 3), '#a87838', -1, 1, 1)
        if sign: cx, cy = x + w / 2 - .5, y + h * .42; q = dict(sun=disc(cx, cy, w * .2) | ((np.abs(np.sin(np.arctan2(Y - cy, X - cx) * 4)) > .8) & disc(cx, cy, w * .34)), crown=poly([(cx - w * .3, cy + 5), (cx - w * .32, cy - 5), (cx - w * .14, cy), (cx, cy - 8), (cx + w * .14, cy), (cx + w * .32, cy - 5), (cx + w * .3, cy + 5)]), tower=box(int(cx - 4), int(cy - 6), 8, 13) | box(int(cx - 6), int(cy - 9), 3, 4) | box(int(cx - 1), int(cy - 9), 3, 4) | box(int(cx + 4), int(cy - 9), 3, 4), eye=disc(cx, cy, w * .34, 4) & ~disc(cx, cy, 2))[sign]; s.line(q & m, trim)
    def barrel(s, x, y, w=20, h=26, c='#8a5a34'):
        m = (np.abs(X - x) <= w / 2 - ((Y - y + h / 2) / (h / 2))**2 * w * .1) & (Y <= y) & (Y > y - h); s.tone(m, .54 - (X - x) / w * .7 + (np.floor((X - x + 50) / 4) % 2) * .06, c, .6); s.line(m & ((X - int(x)) % 4 == 0), ramp(c)[1], .5); s.out(m)
        for q in (.16, .78): b = m & (Y >= y - h + int(h * q)) & (Y < y - h + int(h * q) + 3); s.tone(b, .6 - (X - x) / w * .8, '#6c6a7c')
        s.tone(disc(x, y - h + 1, w * .39, 2) & m, .25, c)
    def crate(s, x, y, w, h, c='#9a6a3c'):
        m = box(x, y - h, w, h); s.boards(m, c, 5, 'x', x); e = m & ~box(x + 3, y - h + 3, w - 6, h - 6); s.tone(e, .62, c, .3); s.line(edge(box(x + 3, y - h + 3, w - 6, h - 6)) & m, ramp(c)[1]); s.out(m)
    def books(s, x0, x1, y, h, seed=0, full=.92):
        r = np.random.default_rng(abs(int(seed))); x = x0; C = ['#8c3438', '#34507c', '#40704c', '#8a6430', '#644478', '#2c6870', '#b08c50', '#584848', '#a05030']
        while x < x1 - 2:
            w = int(r.integers(3, 7)); w = min(w, x1 - x); k = int(h * r.uniform(.68, .97)); c = C[r.integers(len(C))]
            if r.random() < full:
                R = ramp(c); b = box(x, y - k, w, k); s.tone(b, .46, R, 0); s.line(box(x, y - k, 1, k), R[4]); s.line(box(x + w - 1, y - k, 1, k), R[1])
                if w > 3 and r.random() < .7: s.line(box(x + 1, y - k + 3, w - 2, 1), '#d8b060'); s.line(box(x + 1, y - 5, w - 2, 1), '#d8b060')
            elif r.random() < .6: q = ['#5c9ca8', '#a86ca8', '#6ca070'][r.integers(3)]; s.solid(disc(x + 3, y - 4, 3.4), q, -1, 2, 1); s.solid(box(x + 2, y - 11, 3, 5), q, -1, 1, 1); w = 8
            x += w
    def water(s, m, y0, c, k=.55, seed=0):
        """Still water shows everything above it, with small dark and light lines."""
        src = np.clip(2 * y0 - Y - 1, 0, H - 1); wob = (np.sin(Y * 1.3 + np.sin(X * .05) * 2) * np.clip((Y - y0) / 22, .3, 3)).astype(int); ref = s.c[src, np.clip(X + wob, 0, W - 1)]; mix = ref * k + rgb(c) * (1 - k); s.c[m] = mix[m]; s.keep &= ~m; n = noise(seed, 38, 2.2, 2); R = ramp(c); dep = np.clip((Y - y0) / (H - y0), 0, 1); s.line(m & (n > .70 - dep * .04), R[4], .5); s.line(m & (n < .27), R[1], .5); return m
    def fog(s, y, h, c, k=.6, seed=0):
        n = noise(seed, 120, 12, 3); a = np.clip(1 - np.abs(Y - y - (n - .5) * h) / h, 0, 1) * k; a = np.floor(a * 5 + BAYER) / 5; s.c = s.c * (1 - a[..., None]) + rgb(c) * a[..., None]
    def rays(s, x, y, w, l, lean, c='#ffe8b0', k=.24):
        """Light that falls through a window."""
        a = (Y - y) / l; m = (Y > y) & (a < 1) & (X > x + a * l * lean - w / 2 - a * w * .3) & (X < x + a * l * lean + w / 2 + a * w * .3); f = np.floor((1 - a) * 4 + BAYER) / 4 * k; f = np.where(m, f, 0); s.c = s.c + (rgb(c) - s.c) * f[..., None]
    # ---- The end ----
    def light(s, base=(.62, .56, .78), corner=.25):
        L = np.ones((H, W, 3)) * np.array(base); v = np.hypot((X - W * .5) / W, (Y - H * .52) / H * .8); L = L * (1 - np.clip(v - .28, 0, 1) * corner * 2.4)[..., None]
        for x, y, r, c, k, wide in s.lamps: d = np.hypot((X - x) / wide, Y - y) / r; f = np.clip(1 - d, 0, 1)**1.35; f = np.floor(f * 6 + BAYER * .95) / 6; L += (f * k)[..., None] * c
        o = s.c * np.minimum(L, 1.75); s.c = np.where(s.keep[..., None], s.c, np.clip(o, 0, 255)); return s
    def image(s): return np.clip(s.c, 0, 255).astype(np.uint8)
