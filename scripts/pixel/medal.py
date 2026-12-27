"""The medal behind a golden thing, and the golden door."""
import numpy as np
TONES = dict(g='5c2c10 a05c18 dc9c28 fccc4c fff4a4', r='40101c 7c1c2c b83434 e46444 fca46c', b='101c44 20407c 346cb0 64a0d4 b0dcf0', e='5c4450 9c8478 d8c8a4 f0e6c8 fffbe8')
RAMP = {k: [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in v.split()] for k, v in TONES.items()}; RAMP['a'] = RAMP['g']; INK = (26, 14, 28)
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + .5) / 16
def glory():
    """The medal behind a golden thing: a night sky in a golden ring, with rays."""
    n = 104; y, x = np.mgrid[0:n, 0:n] - (n - 1) / 2; r = np.hypot(x, y); a = np.arctan2(y, x); o = np.zeros((n, n, 4), np.uint8); G_ = RAMP['g']; k = (np.arctan2(np.sin(a * 8), np.cos(a * 8)) / 8); long = np.cos(a * 8) > 0; w = (51.5 - r) / 16
    ray = (r > 36) & (np.abs((a * 16 / (2 * np.pi)) % 1 - .5) > .5 - .30 * np.clip(np.where(np.floor(a * 16 / (2 * np.pi) + .5).astype(int) % 2 == 0, (51.5 - r) / 14, (45.5 - r) / 8), 0, 1)); o[ray] = (*G_[3], 255); o[ray & (x + y > 0)] = (*G_[2], 255)
    rim = (r <= 39) & (r > 33); o[rim] = [(*G_[int(np.clip(2.4 - (q + w_) / 26, 1, 4))], 255) for q, w_ in zip(x[rim], y[rim])]; o[(r <= 33) & (r > 32)] = (*G_[0], 255); d = r <= 32; B = np.tile(BAYER, (n // 4 + 1, n // 4 + 1))[:n, :n]; S = [(30, 24, 66), (42, 36, 92), (58, 52, 120)]; t = np.clip(1.7 - r / 20 + (B - .5) * .9, 0, 2.4).astype(int); o[d] = [(*S[i], 255) for i in t[d]]
    for i in range(16): q = i * np.pi / 8; cx, cy = np.cos(q) * 36, np.sin(q) * 36; o[(np.hypot(x - cx, y - cy) < 1.4)] = (*(RAMP['r'][3] if i % 4 == 0 else RAMP['e'][4]), 255)
    rr = np.random.default_rng(4)
    for _ in range(26): q, e = rr.uniform(0, 6.3), rr.uniform(8, 30); o[int(n / 2 + np.sin(q) * e), int(n / 2 + np.cos(q) * e)] = (214, 210, 250, 255)
    m = o[..., 3] > 0; b = np.pad(m, 1); g = (b[:-2, 1:-1] | b[2:, 1:-1] | b[1:-1, :-2] | b[1:-1, 2:]) & ~m; o[g] = (*INK, 255); e = (r > 39) & (r < 40.4); o[e] = (*INK, 255); return o
def door():
    """An arch of gold. The middle is open."""
    w, h = 96, 124; y, x = np.mgrid[0:h, 0:w]; cx = 47.5; top = 38.5; o = np.zeros((h, w, 4), np.uint8); Gs = RAMP['g']; A = RAMP['a']; inn = ((np.abs(x - cx) < 21.6) & (y >= top)) | ((((x - cx) / 21.6)**2 + ((y - top) / 28.8)**2 < 1) & (y < top)); ou = ((np.abs(x - cx) < 40) & (y >= top)) | ((((x - cx) / 40)**2 + ((y - top) / 37.4)**2 < 1) & (y < top)); f = ou & ~inn & (y < 122); B = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    d = np.where(y >= top, np.abs(x - cx), 0) ; el = np.where(y < top, np.hypot((x - cx) / 40, (y - top) / 37.4), np.abs(x - cx) / 40); t = 2.5 - (x - cx) / 50 - (y - 60) / 130 + 0; o[f] = [(*Gs[int(np.clip(v, 1, 4))], 255) for v in t[f]]
    for a, b, k in ((.90, .94, 0), (.60, .64, 0), (.86, .90, 4), (.64, .68, 4)): m = f & (el > a) & (el < b); o[m] = (*Gs[k], 255)
    band_ = f & (el > .68) & (el < .86); 
    s = np.where(y < top, (np.arctan2(top - y, x - cx) % (2 * np.pi)) * 30, y - top); z = band_ & (np.abs((s % 15) - 7.5) + np.abs(el - .77) * 40 < 4.6); o[z] = (*RAMP['r'][2], 255); z2 = band_ & (np.abs((s % 15) - 7.5) + np.abs(el - .77) * 40 < 2.2); o[z2] = (*RAMP['r'][4], 255); z3 = band_ & ((s % 15) < 1.1); o[z3] = (*Gs[0], 255)
    for q in (0, 1):
        bx = 1 if q == 0 else w - 29; m = (x >= bx) & (x < bx + 28) & (y >= 111) & (y < 123); o[m] = [(*Gs[int(np.clip(3.4 - (yy - 111) / 5, 1, 4))], 255) for yy, bb in zip(y[m], B[m])]; o[m & ((y == 114) | (y == 119))] = (*Gs[0], 255)
    k = np.hypot((x - cx), (y - 6) * 1.0) < 7.4; o[k] = (*Gs[3], 255); k = np.hypot(x - cx + 0, y - 6) < 5; o[k] = (*RAMP['b'][2], 255); o[np.hypot(x - cx + 1.6, y - 4.6) < 1.8] = (*RAMP['b'][4], 255)
    m = o[..., 3] > 0; b = np.pad(m, 1); g = (b[:-2, 1:-1] | b[2:, 1:-1] | b[1:-1, :-2] | b[1:-1, 2:]) & ~m; o[g] = (*INK, 255); return o
