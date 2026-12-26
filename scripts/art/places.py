"""The places of the game, 160 x 80 mm. The traveller stands at x 24, the gold thing hangs at (54, 39), the creature stands at x 80.
Every page has a margin that is cut away, so that no shade shows at its edges."""
from folk import *
from scriptorium import Page
from scriptorium.paint import filigree
W, H, M = 160, 80, 8
P0 = lambda x, y: (x + M, y + M)

class K(Kit):
    def __init__(s, p, at=(0, 0), scale=1.0, *a, **k):
        Kit.__init__(s, p, np.asarray(at, float) + M, scale, *a, **k)

def put(p, name, x, y, size, rot=0, **o):
    """an object of the library or of our own, with its foot at (x, y)"""
    q = K(p, (x, y - size * .46), size / 100, np.radians(rot)); (OWN.get(name) or IT.ITEMS[name])(q, **o)
OWN = dict(crystal=crystal, chain=chain, net=net, flag=flag, bread=bread, coin=coin, lamp=lamp)
box = lambda x, y, w, h: poly((x, y), (x + w, y), (x + w, y + h), (x, y + h))
arch = lambda x, y, w, h: V([curve((x, y), (x, y - h * .55), (x + w * .16, y - h * .84), (x + w / 2, y - h)), curve((x + w / 2, y - h), (x + w * .84, y - h * .84), (x + w, y - h * .55), (x + w, y)), [(x, y)]])

def field(p, col, top=0, bottom=H, light='white', load=.5, kind='scroll', step=5.2):
    """the painted ground of the period: a colour with white scrolls, a lattice, or stars"""
    k = K(p, lw=.2); k.fill(box(-M, top - (M if top == 0 else 0), W + 2 * M, bottom - top + M), col, line=False, width=.1, lo=0, hi=0)
    lo, hi = top + (M if top else 0), bottom + M; r = p.hand.rng
    if kind == 'scroll': filigree(p, lambda x, y, z=0: 0 < x < W + 2 * M and lo + z < y < hi - z, (0, lo, W + 2 * M, hi), step=step, pig=light, w=.11, load=load)
    elif kind == 'lattice':
        d = 7.5
        for i in range(-14, 34):
            for s in (1, -1): p.stroke(np.array([[i * d, lo], [i * d + s * (hi - lo), hi]]), .13, light, 'even', load=load * .8)
        for j in range(int((hi - lo) / d) + 1):
            for i in range(24):
                c = np.array([i * d + (0 if j % 2 else d / 2) - 0, lo + j * d / 1 + d / 2])
                if lo < c[1] < hi - 1: [k.dot(c - M + [np.cos(a) * .7, np.sin(a) * .7], .3, light) for a in np.arange(4) * np.pi / 2]
    elif kind == 'stars':
        for j in range(int((bottom - top) / 6.5)):
            for i in range(25):
                x, y = i * 7 + (j % 2) * 3.5 - 2, top + 4 + j * 6.5; q = K(p, (x, y), .011 if (i + j) % 3 else .02); q.lw = .06; q.fill(IT._star(6, 46, 16), 'leadtin', width=.2)

def hill(p, pts, col, rows=3, load=.8):
    k = K(p, lw=.2); top = curve(*pts); S = V([top, [(pts[-1][0], H + M + 4), (pts[0][0], H + M + 4)], top[:1]]); k.fill(S, col, width=4, lo=.10, hi=.5, load=load); r = p.hand.rng
    for j in range(rows):
        for i in range(6, len(top) - 8, 9):
            x, y = top[i] + [r.uniform(-1.5, 1.5), 2.2 + j * 3.6 + r.uniform(-.8, .8)]
            if not (0 < x < W and y < H): continue
            for a in (-1, 0, 1): k.line(curve((x + a * .25, y), (x + a * .55, y - .8), (x + a * 1.15, y - 1.5)), .7, 'ink', 'taper', .8)
            if r.random() < .3: k.dot((x + 2.2, y - .4), .32, 'white'); k.dot((x + 2.2, y - .4), .13, 'vermilion')

def bricks(k, x, y, w, h, row=1.7, step=2.4, load=.55, keep=lambda x, y: True):
    for j, yy in enumerate(np.arange(y + row, y + h - .2, row)):
        for xx in np.arange(x, x + w, step):
            a, b = xx, min(xx + step, x + w)
            if keep((a + b) / 2, yy): k.line([(a, yy), (b, yy)], .45, 'ink', 'even', load)
            c = xx + (step / 2 if j % 2 else 0) + step * .5
            if c < x + w - .2 and keep(c, yy - row / 2): k.line([(c, yy - row), (c, yy)], .42, 'ink', 'even', load)

def tower(k, x, y, w, h, col='rose', roof='vermilion', top=9, slit=True):
    k.fill(box(x, y - h, w, h), col, width=w * .5); bricks(k, x + .2, y - h, w - .4, h)
    k.fill(box(x - .7, y - h - 1.2, w + 1.4, 1.2), col, width=.6)
    if roof:
        k.fill(poly((x - 1, y - h - 1.2), (x + w / 2, y - h - 1.2 - top), (x + w + 1, y - h - 1.2)), roof, width=w * .5)
        for t in (.25, .5, .75): k.line([(x + w / 2, y - h - 1 - top), (x - 1 + t * (w + 2), y - h - 1.4)], .45, 'ink', 'taper', .6)
        k.fill(circle((x + w / 2, y - h - 1.6 - top), .55), 'white', width=.2)
    else:
        for xx in np.arange(x - .7, x + w, 1.9): k.fill(box(xx, y - h - 2.5, 1.1, 1.3), col, width=.4)
    if slit: k.fill(arch(x + w / 2 - .6, y - h * .5 + 1.5, 1.2, 2.8), 'sable', width=.2)

def town(p, x, y, s=1.0):
    k = K(p, (x, y), s, lw=.17); tower(k, 0, 0, 6, 14, 'white', None); tower(k, 24, 0, 6, 16, 'white', 'azure', 8); k.fill(box(-3, -7, 37, 7), 'rose', width=2)
    for xx in np.arange(-3, 33.5, 2.4): k.fill(box(xx, -8.6, 1.4, 1.6), 'rose', width=.4)
    bricks(k, -2.8, -7, 36.6, 7); tower(k, 8, -7, 7, 16, 'white', 'vermilion', 11); tower(k, 17, -7, 5, 9, 'rose', 'azure', 7); k.fill(arch(9, 0, 5, 5), 'sable', width=.4)

def crag(p, x, y, s=1.0, col='ochre', shapes=((0, 30, 11), (8, 38, 12), (17, 26, 12), (24, 15, 11))):
    k = K(p, (x, y), s, lw=.2)
    for dx, h, w in shapes:
        k.fill(V([curve((dx, 2), (dx - 1, -h * .35), (dx + 1.4, -h * .62), (dx - .6, -h * .86), (dx + 3, -h)), curve((dx + 3, -h), (dx + w * .6, -h * 1.03), (dx + w - 1, -h * .93)), curve((dx + w - 1, -h * .93), (dx + w - 2, -h * .66), (dx + w + .8, -h * .4), (dx + w, 2)), [(dx, 2)]]), col, width=3.4, lo=.45, hi=.3)
        for t in (.3, .55, .78): k.line(curve((dx + w * t, -h * .88), (dx + w * (t - .08), -h * .55), (dx + w * (t + .03), -h * .2)), .7, 'ink', 'taper', .7)
        k.light(curve((dx + 1.6, -h * .9), (dx + 1.2, -h * .6), (dx + 1.6, -h * .3)), 1)

def leafy(p, x, y, s, col='verdigris', balls=((0, -30, 11), (-11, -22, 9), (11, -22, 9)), trunk=1.0, bare=False, bark='chestnut'):
    """a tree of the period: a turned trunk, and round crowns full of single leaves"""
    k = K(p, (x, y), s / 41, lw=max(.12, min(.24, s / 130))); r = np.random.default_rng(int(x * 7 + s))
    k.fill(V([curve((-5, 1), (-2.2, -2), (-1.7 * trunk, -9), (-2.2 * trunk, -16), (-9, -22)), curve((-7.6, -23.4), (-1, -18.4), (-1, -26)), curve((1, -26), (1.2, -18.4), (7.6, -23.4)), curve((9, -22), (2.2 * trunk, -16), (1.7 * trunk, -9), (2.2, -2), (5, 1)), [(-5, 1)]]), bark, width=3)
    for t in (-.6, .5): k.line(curve((t * 1.6, -1), (t * 1.3, -9), (t * 1.7, -16)), .7, 'ink', 'taper', .7)
    for bx, by, br in balls:
        t = np.linspace(0, 2 * np.pi, 90); w = 1 + .055 * np.abs(np.sin(t * 7)); k.fill(np.c_[bx + np.cos(t) * br * w, by + np.sin(t) * br * w * .95], 'sap', width=2, lo=.2); fine = s > 16
        for q, n in ((.86, 15), (.60, 11), (.34, 7), (0, 3)) if fine else ((.72, 9), (.2, 4)):
            for i in range(n):
                a = i / n * 2 * np.pi + q * 3 + r.uniform(-.12, .12); c = np.array([bx + np.cos(a) * br * q * .92, by + np.sin(a) * br * q * .88]); d = unit(np.array([np.cos(a), np.sin(a) - .25])); m = np.array([-d[1], d[0]]); L = br * (.36 if fine else .5); up = -(np.cos(a) * .5 + np.sin(a) * .85)
                k.fill(V([curve(c - d * L * .5, c + m * L * .42, c + d * L * .75), curve(c + d * L * .75, c - m * L * .42, c - d * L * .5)]), col, width=L * .5, w=k.lw * .55, load=.8, hi=1.3 if up > 0 else .3, lo=0 if up > 0 else .06)
                k.line([c - d * L * .3, c + d * L * .55], .45, 'leadtin' if up > -.2 else 'white', 'lift', .8)

def winding(p, pts, half, col='ochre'):
    k = K(p, lw=.17); P = curve(*pts); h = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(half)), half); k.fill(V([P - np.c_[h, h * 0], (P + np.c_[h, h * 0])[::-1], (P - np.c_[h, h * 0])[:1]]), col, width=2, lo=.25, load=.55, hi=.5); r = p.hand.rng
    for i in range(46): j = int(r.uniform(.12, .98) * (len(P) - 1)); q = P[j] + [r.uniform(-.75, .75) * h[j], 0]; z = h[j] * .13 + .25; k.line(curve(q, q + [z * .8, -z * .45], q + [z * 1.7, 0]), .6, 'umber', 'taper', .7)

def tiles(p, y, a='white', b='rose', rows=5, cols=20):
    """a floor of tiles that comes towards us"""
    k = K(p, lw=.15); ys = y + (H + M - y) * (np.linspace(0, 1, rows + 1) ** 1.35); cx = 70
    k.fill(box(-M, y, W + 2 * M, H + M - y), a, line=False, width=.5, lo=.05)
    X = lambda i, yy: cx + (i - cols / 2) * 9.6 * (1 + (yy - y) / (H + M - y) * 1.1)
    for j in range(rows):
        for i in range(cols):
            if (i + j) % 2: k.fill(poly((X(i, ys[j]), ys[j]), (X(i + 1, ys[j]), ys[j]), (X(i + 1, ys[j + 1]), ys[j + 1]), (X(i, ys[j + 1]), ys[j + 1])), b, width=.6, lo=.05, load=.8)
    k.line([(-M, y), (W + M, y)], 1.4)

def planks(p, y, col='chestnut', n=6):
    k = K(p, lw=.17); k.fill(box(-M, y, W + 2 * M, H + M - y), col, width=2, lo=.15, load=.8); ys = y + (H + M - y) * (np.linspace(0, 1, n + 1) ** 1.3); r = p.hand.rng
    for j in range(1, n): k.line([(-M, ys[j]), (W + M, ys[j])], .9, 'ink', 'even')
    for j in range(n):
        for x in np.arange(-4 + (j % 2) * 11, W + 6, 24): k.line([(x, ys[j]), (x, ys[j + 1])], .8, 'ink', 'even'); k.dot((x + 1, (ys[j] + ys[j + 1]) / 2), .22, 'ink')
        for _ in range(9): x = r.uniform(0, W); yy = (ys[j] + ys[j + 1]) / 2 + r.uniform(-.5, .5); k.line(curve((x, yy), (x + 4, yy - .3), (x + 8, yy)), .5, 'umber', 'taper', .6)

def column(p, x, y, h, w=4.6, col='white', cap='gold'):
    k = K(p, lw=.2); k.fill(box(x - w / 2, y - h, w, h), col, width=w * .5, lo=.5)
    for t in (-.22, .22): k.line([(x + t * w, y - h + 3), (x + t * w, y - 2)], .5, 'grey', 'even', .8)
    for yy, z in ((y, 1), (y - h, -1)): k.fill(V([curve((x - w * .52, yy - z * 3), (x - w * .8, yy - z * 1.4), (x - w * .86, yy)), curve((x + w * .86, yy), (x + w * .8, yy - z * 1.4), (x + w * .52, yy - z * 3)), [(x - w * .52, yy - z * 3)]]), cap, width=1)
    k.fill(box(x - w * .56, y - h + 3, w * 1.12, .9), cap, width=.4); k.fill(box(x - w * .56, y - 3.9, w * 1.12, .9), cap, width=.4)

def arcade(p, xs, y, h, top=2, col='rose', colm='white', cap='gold'):
    """round arches on columns; what lies behind them stays visible"""
    k = K(p, lw=.2)
    for a, b in zip(xs, xs[1:]):
        w = b - a; spr = y - h; rise = min(w * .52, spr - top - 2); t = np.linspace(np.pi, 0, 40); A = np.c_[(a + b) / 2 + np.cos(t) * (w / 2 - .6), spr - np.sin(t) * rise]
        k.fill(V([[(a, top - M), (b, top - M), (b, spr)], A[::-1], [(a, spr), (a, top - M)]]), col, width=2, lo=.08); m = k.mask
        for i in range(1, 12):
            c = np.array([(a + b) / 2, spr]); u = np.array([np.cos(np.pi - i * np.pi / 12), -np.sin(i * np.pi / 12)]); k.line([c + u * [w / 2 - .6, rise], c + u * [w / 2 + 1.3, rise + 1.9]], .7, 'ink', 'even', .7)
        t2 = V([[c_] for c_ in A * 1.0]); k.line(np.c_[(a + b) / 2 + np.cos(t) * (w / 2 + 1.3), spr - np.sin(t) * (rise + 1.9)], .9)
        k.line(A, 1.2)
    for x in xs: column(p, x, y, h, col=colm, cap=cap)

def window(k, x, y, w, h, night=False):
    k.fill(arch(x - 1.2, y + .8, w + 2.4, h + 2.2), 'white', width=1); k.fill(arch(x, y, w, h), 'indigo' if night else 'azure', width=1.6, load=.8, hi=.6); m = k.mask(arch(x, y, w, h))
    for i in np.arange(-h, w + h, 2.2):
        for s in (1, -1): a = np.array([(x + i, y), (x + i + s * h, y - h)]); q = resample(a.astype(float), .3); q = q[(q[:, 0] > x + .3) & (q[:, 0] < x + w - .3) & (q[:, 1] > y - h * .72)]; len(q) > 4 and k.line(q, .5, 'white', 'even', .8)

def shelves(p, x, y0, w, y1, seed=1, n=5, wood='chestnut'):
    k = K(p, lw=.17); k.fill(box(x, y0, w, y1 - y0), 'sable', width=1); r = np.random.default_rng(seed); ys = np.linspace(y0, y1, n + 1)
    for j in range(n):
        xx = x + 1.6
        while xx < x + w - 2.6:
            b, h = r.uniform(1.5, 2.9), (ys[j + 1] - ys[j] - 1.6) * r.uniform(.68, .93); c = r.choice(['vermilion', 'azure', 'verdigris', 'ochre', 'murrey', 'white', 'rose', 'slate'])
            if r.random() < .1: q = K(p, (xx + 1.6, ys[j + 1] - 2.6), .045); IT.ITEMS[r.choice(['potion', 'skull', 'hourglass', 'orb'])](q); xx += 4.4; continue
            t = r.uniform(-.5, .5) if r.random() < .2 else 0; k.fill(poly((xx + t, ys[j + 1] - h - .6), (xx + b + t, ys[j + 1] - h - .6), (xx + b, ys[j + 1] - .6), (xx, ys[j + 1] - .6)), c, width=.8, w=k.lw * .9)
            for z in (.2, .8): k.line([(xx + .1 + t * (1 - z), ys[j + 1] - .6 - h * (1 - z)), (xx + b - .1 + t * (1 - z), ys[j + 1] - .6 - h * (1 - z))], .8, 'leadtin' if c != 'ochre' else 'umber', 'even')
            xx += b + .15
    for yy in ys: k.fill(box(x - .4, yy - .6, w + .8, 1.2), wood, width=.5)
    for xx in (x - .8, x + w - .8): k.fill(box(xx, y0 - 1.2, 1.6, y1 - y0 + 1.8), wood, width=.6)

def banner(k, x, y, w, h, col='vermilion', dev='star'):
    k.fill(box(x - 1, y - .7, w + 2, 1.2), 'gold', width=.4); k.fill(poly((x, y), (x + w, y), (x + w, y + h), (x + w / 2, y + h - w * .5), (x, y + h)), col, width=1.6); k.line(poly((x + .8, y + .8), (x + w - .8, y + .8), (x + w - .8, y + h - 1.6), (x + w / 2, y + h - w * .5 - 1), (x + .8, y + h - 1.6)), .7, 'leadtin', 'even'); q = k.sub((x + w / 2, y + h * .38), w * .0068); q.lw = k.lw * .7; IT.ITEMS[dev](q) if dev != 'star' else q.fill(IT._star(8, 46, 20), 'gold')

def water(p, y, y2=H + M, col='azure', lead=.8):
    k = K(p, lw=.18); top = curve(*[(x, y + (.6 if i % 2 else -.6)) for i, x in enumerate(range(-10, W + 20, 10))]); k.fill(V([top, [(W + M + 2, y2), (-M - 2, y2)], top[:1]]), col, width=2, lo=.08, load=lead)
    for j, yy in enumerate(np.arange(y + 2.4, min(y2, H + 2), 2.8)):
        for x in np.arange(-6 + (j % 2) * 4, W + 6, 8): k.line(curve((x, yy), (x + 1.6, yy - 1.2), (x + 3.4, yy + .1), (x + 5, yy - 1), (x + 6.8, yy)), .9, 'white', 'lift', .7)

def cloud(k, x, y, s, col='white'):
    c = [(-9, 1, 3.6), (-4, -2.4, 4.6), (2.4, -2.6, 5), (8, .4, 3.8), (0, 1.6, 4.4)]; m = joined(k, [circle((x + a * s, y + b * s), r * s, 40) for a, b, r in c]); form(k, m, col, width=3, lo=.7)
    for a, b, r in c[:4]:
        for q in (.72, .45): t = np.linspace(np.pi * 1.05, np.pi * 1.9, 24); k.line(np.c_[x + a * s + np.cos(t) * r * s * q, y + b * s + np.sin(t) * r * s * q], .6, 'indigo' if col != 'slate' else 'white', 'taper', .6)

def moon(k, x, y, s): q = k.sub((x, y), s); q.lw = .16; IT.ITEMS['moon'](q)

# ---- The road ----
def road(p):
    field(p, 'azure', 0, 50); crag(p, -6, 52, .95); hill(p, [(-M, 44), (18, 42), (44, 45), (72, 40), (104, 43), (134, 38), (W + M, 42)], 'sap', 2); town(p, 112, 42.5, 1.05)
    for x, y, s in ((70, 43, 17), (79, 41.5, 23), (89, 43, 19), (98, 45, 10), (152, 43, 11)): leafy(p, x, y, s)
    hill(p, [(-M, 57), (26, 52), (58, 55), (96, 49), (128, 54), (W + M, 48)], 'verdigris', 2); winding(p, [(121, 50.5), (112, 55), (116, 60), (96, 65), (84, 71), (92, 80), (88, 90)], [.8, 2, 3.4, 5.5, 8.5, 12, 15]); leafy(p, 146, 72, 41); leafy(p, 5, 70, 30, balls=((0, -30, 11), (-9, -21, 8), (10, -23, 9)))

def cart(p):
    field(p, 'rose', 0, 50, kind='lattice'); hill(p, [(-M, 43), (24, 45), (60, 41), (100, 44), (130, 40), (W + M, 45)], 'sap', 2)
    for x, y, s in ((68, 43, 18), (78, 42, 24), (88, 43.5, 20), (100, 45, 13), (8, 46, 20), (152, 44, 16)): leafy(p, x, y, s)
    hill(p, [(-M, 54), (30, 56), (70, 52), (110, 55), (W + M, 50)], 'verdigris', 2); winding(p, [(150, 52), (128, 57), (112, 60), (90, 66), (70, 73), (40, 90)], [1.5, 3, 5, 8, 11, 15])
    k = K(p, (122, 66), 1, np.radians(-9), lw=.24); k.rod([(-22, -4), (-34, 6)], 1.0, 'wood'); k.fill(poly((-22, -18), (18, -18), (15, -5), (-20, -5)), 'chestnut', width=3)
    for i in range(1, 7): k.line([(-22 + i * 5.7, -18), (-20 + i * 5, -5)], .8, 'ink', 'even')
    k.fill(box(-23, -19.6, 42, 2), 'ochre', width=.8); k.fill(box(-21, -5.6, 37, 1.8), 'ochre', width=.8)
    def wheel(q, r):
        q.fill([circle((0, 0), r), circle((0, 0), r * .8)], 'ochre', width=1)
        for a in range(8): q.rod([(0, 0), (np.cos(a * np.pi / 4) * r * .84, np.sin(a * np.pi / 4) * r * .84)], .55, 'ochre')
        q.stud((0, 0), r * .2, 'iron')
    wheel(k.sub((-10, -1)), 9); wheel(k.sub((27, 6), 1, .5), 8.4); put(p, 'backpack', 104, 72, 11); put(p, 'pouch', 143, 72, 9); leafy(p, 6, 70, 34)

def fork(p):
    field(p, 'azure', 0, 48, kind='stars'); hill(p, [(-M, 40), (30, 43), (66, 39), (110, 42), (W + M, 37)], 'sap', 2); k = K(p, lw=.2); tower(k, 80, 42, 9.5, 27, 'white', None); town(p, 118, 40, .7)
    for x, y, s in ((10, 43, 13), (100, 43, 12), (70, 42, 11), (150, 40, 13)): leafy(p, x, y, s)
    hill(p, [(-M, 52), (30, 50), (70, 53), (110, 50), (W + M, 53)], 'verdigris', 2)
    for P, h in (([(112, 60), (100, 55), (88, 53)], [5, 2.6, 1]), ([(114, 60), (130, 55), (148, 52.5)], [5, 2.6, 1]), ([(112, 60), (80, 66), (30, 76), (-10, 82)], [5, 7, 8, 9]), ([(114, 60), (128, 68), (146, 80), (160, 92)], [5, 7, 10, 13])): winding(p, P, h)
    k.rod([(114, 62), (114, 30)], .95, 'wood'); k.stud((114, 29.6), 1.4)
    for y, d in ((34, -1), (38.5, 1), (43, -1), (47.5, 1)): k.fill(poly((114 - d * 2, y - 1.7), (114 + d * 11, y - 1.7), (114 + d * 14, y), (114 + d * 11, y + 1.7), (114 - d * 2, y + 1.7)), 'white', width=1)

# ---- The fortress ----
def gate(p):
    field(p, 'rose', 0, 26, kind='lattice'); k = K(p, lw=.2); k.fill(box(-M, 17, W + 2 * M, 45), 'white', width=2, lo=.2); bricks(k, -M, 17, W + 2 * M, 45, 2.6, 5, .5)
    for x in np.arange(-M, W + M, 6): k.fill(box(x, 13.4, 3.6, 3.8), 'white', width=.8)
    for x in (36, 94): tower(k, x, 62, 17, 51, 'grey', 'azure', 13)
    k.fill(arch(74.5, 27.5, 10, 13), 'sable', width=.8); window(k, 76, 27, 7, 11); banner(k, 60, 20, 7, 17, 'vermilion'); banner(k, 116, 22, 9, 22, 'azure'); banner(k, 132, 22, 9, 22, 'azure')
    k.fill(arch(57, 62, 34, 31), 'grey', width=1.4); k.fill(arch(60, 62, 28, 27.5), 'sable', width=1); m = k.mask(arch(60, 62, 28, 27.5))
    for x in np.arange(63.5, 88, 3.6): k.rod([(x, 37.5 + abs(x - 74) * .34), (x, 46)], .55, 'iron'); k.fill(poly((x - .7, 46), (x + .7, 46), (x, 48.6)), 'iron', width=.4)
    for y in (39.5, 43.6): k.rod([(62.6, y), (85.6, y)], .5, 'iron')
    hill(p, [(-M, 60), (30, 61), (74, 60), (118, 61), (W + M, 59)], 'verdigris', 2); winding(p, [(74, 60.5), (74, 66), (72, 74), (70, 90)], [13, 16, 22, 30]); leafy(p, 150, 70, 36); leafy(p, 7, 68, 26); put(p, 'torch', 33.5, 45, 11); put(p, 'torch', 114, 45, 11)

def yard(p):
    field(p, 'verdigris', 0, 14, kind='lattice'); k = K(p, lw=.2); k.fill(box(-M, 10, W + 2 * M, 50), 'rose', width=2, lo=.1); bricks(k, -M, 10, W + 2 * M, 50, 2.8, 5.4, .5)
    for x in np.arange(-M, W + M, 6): k.fill(box(x, 6.6, 3.6, 3.6), 'rose', width=.8)
    for y in (17, 47): k.fill(box(4, y, 128, 1.8), 'chestnut', width=.6)
    for i, (n, x) in enumerate((('halberd', 12), ('spear', 38), ('longsword', 48), ('battleaxe', 60), ('trident', 70), ('warhammer', 79), ('greatsword', 88), ('halberd', 98), ('spear', 107), ('mace', 116), ('longsword', 125))): put(p, n, x, 48, 34)
    for x, c in ((25, 'azure'), (144, 'vermilion')): put(p, 'shield', x, 42, 17, 0, pig=c)
    hill(p, [(-M, 57), (40, 56), (90, 57), (W + M, 56)], 'ochre', 1, .6); q = K(p, (142, 73), 1, lw=.24); q.rod([(0, 0), (0, -22)], 1.3, 'wood'); q.rod([(-9, -15), (9, -15)], 1.0, 'wood'); q.fill(smooth((-5, -17), (0, -19), (5, -17), (5.4, -7), (0, -4.6), (-5.4, -7)), 'parchment', width=3); q.fill(circle((0, -22.5), 3.6), 'parchment', width=2)
    for y in (-8, -12, -15): q.line(curve((-5, y), (0, y + .8), (5, y)), .8, 'umber', 'even')
    put(p, 'arrows', 118, 74, 13); put(p, 'chest', 104, 72, 13)

def hall(p):
    field(p, 'azure', 0, 58, step=6); k = K(p, lw=.2)
    for x in (30, 108): window(k, x - 5, 44, 10, 26)
    banner(k, 71, 8, 13, 40, 'vermilion'); arcade(p, [4, 57, 98, 136, 172], 58, 36, 1, 'rose'); tiles(p, 57, 'white', 'azure')
    k.fill(box(104, 53, 46, 2.4), 'chestnut', width=1); k.fill(box(106, 55.4, 42, 8), 'white', width=3)
    for x in np.arange(108, 148, 5): k.line(curve((x, 55.6), (x + .6, 59), (x - .4, 63.2)), .7, 'grey', 'taper')
    for n, x, z in (('chalice', 110, 8), ('candle', 119, 11), ('bread', 128, 8), ('candle', 137, 11), ('tankard', 145, 8)): put(p, n, x, 53.4, z)

def camp(p):
    field(p, 'indigo', 0, 48, kind='stars'); K(p, lw=.2); moon(K(p, lw=.2), 118, 13, .15); crag(p, 58, 45, .62, 'slate', ((0, 30, 16), (12, 38, 18), (26, 28, 15), (37, 18, 15))); hill(p, [(-M, 42), (40, 44), (90, 41), (130, 44), (W + M, 40)], 'sap', 2); hill(p, [(-M, 54), (40, 52), (90, 55), (W + M, 51)], 'verdigris', 2)
    for x, y, s in ((8, 60, 30), (106, 62, 34), (150, 60, 30), (130, 72, 34)): put(p, 'tent', x, y, s)
    put(p, 'campfire', 107, 76, 13); put(p, 'flag', 118, 47, 17); put(p, 'flag', 20, 44, 14)

def bridge(p):
    field(p, 'azure', 0, H + 6); k = K(p, lw=.2); crag(p, 60, 60, .95, 'grey', ((0, 26, 14), (11, 36, 15), (22, 30, 14), (33, 20, 13), (44, 14, 12)))
    for x, y, s in ((62, 58, 1.1), (90, 60, 1.3), (112, 57, 1.1), (40, 62, 1.2), (134, 62, 1.2)): cloud(k, x, y, s)
    crag(p, -10, 92, 1.0, 'ochre', ((0, 24, 14), (12, 22, 14), (24, 20, 13))); crag(p, 124, 92, 1.0, 'ochre', ((0, 22, 14), (12, 27, 15), (26, 24, 16)))
    P = resample(curve((14, 70), (50, 71.5), (90, 71.5), (138, 65)), .5)
    for q in (0, 2.6): k.line(P + [0, q], 2.4, 'umber', 'even')
    for i in range(0, len(P) - 6, 7): a, b = P[i], P[i + 6]; k.fill(poly(a + [0, -1.4], b + [0, -1.4], b + [0, 2.8], a + [0, 2.8]), 'ochre', width=1)
    for x, y, s in ((58, 80, 1.1), (84, 83, 1.3), (108, 80, 1.0)): cloud(k, x, y, s)
    for x in (13, 139): k.rod([(x, 72 if x < 50 else 68), (x, 50 if x < 50 else 46)], 1.1, 'wood'); k.stud((x, 50 if x < 50 else 46), 1.5)
    R = curve((13, 52), (50, 59), (90, 59), (139, 48)); k.line(R, 3.2, 'umber', 'even'); k.line(R, 1.4, 'leadtin', 'even')
    for t in np.linspace(.06, .94, 15): a, b = R[int(t * (len(R) - 1))], P[int(t * (len(P) - 1))]; k.line([a, b], 1.4, 'umber', 'even')

# ---- The tower ----
def tower_place(p):
    field(p, 'murrey', 0, 50, kind='stars'); hill(p, [(-M, 44), (30, 41), (80, 45), (120, 40), (W + M, 44)], 'sap', 2); k = K(p, lw=.22); tower(k, 56, 64, 25, 45, 'white', 'azure', 16, False)
    k.fill(box(54, 38, 29, 1.6), 'gold', width=.5); k.fill(box(54, 52, 29, 1.6), 'gold', width=.5)
    for i in range(7): q = k.sub((58.2 + i * 3.45, 45.6), .032); q.lw = .13; IT.ITEMS[('sun', 'moon', 'star', 'eye', 'flame', 'key', 'heart')[i]](q)
    hill(p, [(-M, 57), (40, 60), (80, 61), (120, 58), (W + M, 56)], 'verdigris', 2); leafy(p, 146, 70, 40); leafy(p, 118, 60, 22); leafy(p, 6, 66, 28); put(p, 'boulder', 100, 70, 10); put(p, 'mushroom', 128, 76, 10); winding(p, [(68, 63), (76, 70), (92, 76), (100, 90)], [4, 6, 9, 14])

def library(p):
    field(p, 'verdigris', 0, 58, kind='lattice'); shelves(p, 2, 8, 28, 58, 3, 5); shelves(p, 66, 6, 30, 58, 5, 6); shelves(p, 102, 6, 26, 58, 7, 6); shelves(p, 134, 6, 26, 58, 9, 6); k = K(p, lw=.2); window(k, 36, 46, 22, 36); planks(p, 57)
    q = K(p, lw=.24); q.rod([(121, 70), (131, 14)], .9, 'ochre'); q.rod([(129, 70), (137, 14)], .9, 'ochre')
    for t in np.linspace(.06, .92, 11): q.rod([(121 + 10 * t, 70 - 56 * t), (129 + 8 * t, 70 - 56 * t)], .6, 'ochre')
    for i, c in enumerate(('vermilion', 'azure', 'ochre', 'murrey')): q.fill(box(142 + (i % 2), 70 - i * 2.3, 13, 2.2), c, width=.7); q.fill(box(154.6 + (i % 2), 70 - i * 2.3 + .4, .8, 1.4), 'white', width=.2)
    put(p, 'candle', 148, 63.4, 10); put(p, 'open book', 106, 74, 14)

def study(p):
    field(p, 'rose', 0, 58, step=5); k = K(p, lw=.2); window(k, 8, 40, 14, 28); shelves(p, 66, 8, 32, 44, 11, 4); shelves(p, 128, 8, 28, 58, 12, 6); planks(p, 57); q = K(p, lw=.24)
    q.fill(box(100, 52, 26, 2.4), 'ochre', width=.8)
    for x in (102, 121): q.fill(box(x, 54.4, 3, 16), 'ochre', width=1)
    for n, x, z, o in (('potion', 104, 11, dict(pig='verdigris')), ('skull', 111, 7, {}), ('quill and ink', 117, 10, {}), ('candle', 123, 11, {})): put(p, n, x, 52.6, z, **o)
    for i, (n, x) in enumerate((('sun', 104), ('moon', 112), ('star', 120))): k.line([(x, -4), (x, 13 + i % 2 * 5)], .7, 'umber', 'even'); put(p, n, x, 21 + i % 2 * 5, 9)
    put(p, 'orb', 138, 76, 13); put(p, 'mortar and pestle', 98, 75, 10); banner(k, 34, 10, 10, 26, 'azure', 'eye')

def peak(p):
    field(p, 'indigo', 0, 62, light='white', load=.3); k = K(p, lw=.2)
    for x, y, s in ((20, 12, 1.5), (52, 8, 1.4), (80, 14, 1.9), (112, 9, 1.6), (142, 15, 1.7)): cloud(k, x, y, s, 'slate')
    for x, y in ((38, 20), (100, 22), (128, 24)): k.fill(poly((x, y - 4), (x + 4, y - 4), (x + 1.4, y + 5), (x + 5, y + 4), (x - 3, y + 19), (x - .4, y + 8), (x - 4, y + 9)), 'leadtin', width=.8)
    k.fill(box(-M, 55, W + 2 * M, 8), 'white', width=2); bricks(k, -M, 55, W + 2 * M, 8, 2.6, 5)
    for x in np.arange(-M, W + M, 9): k.fill(box(x, 50, 5.4, 5.2), 'white', width=1)
    tiles(p, 62, 'grey', 'slate'); q = K(p, lw=.24)
    for x in (112, 146): q.fill(V([curve((x - 4, 72), (x - 1.6, 68), (x - 2.4, 62)), curve((x + 2.4, 62), (x + 1.6, 68), (x + 4, 72)), [(x - 4, 72)]]), 'gold', width=1); q.fill(poly((x - 5, 58), (x + 5, 58), (x + 3, 63), (x - 3, 63)), 'gold', width=1); IT.ITEMS['flame'](q.sub((x, 53), .12))
    put(p, 'orb', 129, 75, 15)

# ---- The city ----
def houses(p, L):
    k = K(p, lw=.19)
    for x, w, y, h, c, rf in L:
        k.fill(box(x, y - h, w, h), c, width=1.6)
        for t in (0, .5, 1): k.fill(box(x + t * (w - 1), y - h, 1, h), 'chestnut', width=.4)
        for t in (.0, .5): k.fill(box(x, y - h + t * h, w, 1), 'chestnut', width=.4)
        k.line([(x + 1, y - h * .5 + 1), (x + w * .5, y)], 1.4, 'umber', 'even'); k.fill(poly((x - 1.4, y - h), (x + w / 2, y - h - w * .72), (x + w + 1.4, y - h)), rf, width=2)
        for j in range(1, 4):
            t = j / 4
            for q in np.arange(-(1 - t) * w * .5 + 1, (1 - t) * w * .5 + 1.2, 2): yy = y - h - w * .72 * t; k.line(curve((x + w / 2 + q - 1, yy), (x + w / 2 + q, yy + .9), (x + w / 2 + q + .9, yy)), .6)
        k.fill(arch(x + w * .22, y - h * .58, w * .2, h * .24), 'leadtin', width=.4); k.fill(arch(x + w * .62, y - h * .58, w * .2, h * .24), 'leadtin', width=.4)

def stall(p, x, y, w, c):
    k = K(p, lw=.2)
    for d in (0, w - 1.2): k.fill(box(x + d, y - 20, 1.2, 20), 'ochre', width=.4)
    n = 6
    for i in range(n): a = x - 1 + i * (w + 2) / n; b = a + (w + 2) / n; k.fill(V([[(a + (x + w / 2 - a) * .16, y - 26), (b + (x + w / 2 - b) * .16, y - 26), (b, y - 19)], curve((b, y - 19), ((a + b) / 2, y - 17.2), (a, y - 19)), [(a + (x + w / 2 - a) * .16, y - 26)]]), c if i % 2 else 'white', width=.8)
    k.fill(box(x - .6, y - 9, w + 1.2, 1.8), 'chestnut', width=.6); k.fill(box(x, y - 7.2, w, 7.2), 'ochre', width=1.4)

def market(p):
    field(p, 'indigo', 0, 56, kind='stars'); moon(K(p, lw=.2), 144, 11, .13); houses(p, [(-6, 20, 52, 20, 'white', 'vermilion'), (15, 15, 50, 16, 'rose', 'azure'), (31, 18, 51, 21, 'white', 'verdigris'), (92, 16, 51, 17, 'rose', 'vermilion'), (109, 20, 52, 22, 'white', 'azure'), (130, 17, 51, 18, 'rose', 'verdigris'), (148, 18, 52, 22, 'white', 'vermilion')]); town(p, 56, 49, .85); tiles(p, 52, 'white', 'grey')
    k = K(p, lw=.2); R = curve((38, 15), (60, 21), (80, 22.5), (100, 21), (124, 14)); k.line(R, 1.6, 'umber', 'even')
    for t in np.linspace(.1, .9, 7): c = R[int(t * (len(R) - 1))]; put(p, 'lantern', c[0], c[1] + 8, 9)
    stall(p, 104, 70, 24, 'vermilion'); stall(p, 134, 73, 24, 'azure')
    for n, x, y in (('potion', 107, 61.4), ('amulet', 113, 61.4), ('hand mirror', 119, 61.4), ('orb', 125, 61.4), ('mushroom', 138, 64.4), ('potion', 145, 64.4), ('mask', 152, 64.4)): put(p, n, x, y, 7)

def ballroom(p):
    field(p, 'murrey', 0, 58, kind='lattice'); k = K(p, lw=.2); window(k, 78, 46, 16, 36, True); window(k, 20, 44, 10, 28, True); window(k, 112, 44, 11, 30, True); window(k, 142, 44, 11, 30, True); arcade(p, [6, 44, 104, 131, 160], 58, 37, 1, 'azure', 'white'); tiles(p, 57, 'white', 'sable')
    for x in (58, 117): k.line([(x, -M), (x, 9)], 1, 'umber', 'even'); k.fill(V([curve((x - 9, 11), (x - 6, 15), (x, 16), (x + 6, 15), (x + 9, 11)), curve((x + 9, 11), (x, 13), (x - 9, 11))]), 'gold', width=1); [put(p, 'candle', x + d, 12.4, 8) for d in (-8, -3, 3, 8)]
    for x, c, h, w in ((112, 'azure', 'braids', 'circlet'), (128, 'vermilion', 'curls', 'cap'), (144, 'verdigris', 'long', 'wreath'), (156, 'ochre', 'curls', 'cap')): person(p, P0(x, 66), 29, flip=x > 120, dress='gown' if h != 'curls' else 'cotte', cloth=c, hair=h, wear=w, trim='gold', pose='offer' if x % 3 else 'speak')

def vault(p):
    field(p, 'slate', 0, 58, kind='lattice', load=.3); arcade(p, [2, 34, 72, 90, 128, 164], 58, 34, 1, 'grey', 'grey', 'ochre'); k = K(p, lw=.24); k.fill(circle((109, 33), 19), 'iron', width=3); k.fill(circle((109, 33), 15.6), 'grey', width=3)
    for i in range(12): a = i * np.pi / 6; k.stud((109 + np.cos(a) * 17.3, 33 + np.sin(a) * 17.3), .8)
    for i in range(6): a = i * np.pi / 3; k.rod([(109, 33), (109 + np.cos(a) * 10, 33 + np.sin(a) * 10)], .8, 'gold'); k.stud((109 + np.cos(a) * 10, 33 + np.sin(a) * 10), 1.3)
    k.stud((109, 33), 3.4); k.fill(arch(76, 57, 10, 42), 'sable', width=1); tiles(p, 57, 'grey', 'slate')
    for x, y, s in ((134, 74, 15), (150, 70, 14), (98, 72, 12)): put(p, 'chest', x, y, s)
    for n, x, y, s in (('coins', 118, 76, 10), ('chalice', 144, 78, 9), ('crown', 126, 63, 9), ('gem', 109, 76, 6), ('torch', 18, 40, 13), ('torch', 146, 36, 13)): put(p, n, x, y, s)

def stage_place(p):
    field(p, 'indigo', 0, 58, kind='stars'); k = K(p, lw=.2); k.fill(circle((132, 20), 9), 'white', width=2); hill(p, [(30, 50), (60, 46), (100, 50), (150, 45), (W + M, 48)], 'sap', 1); put(p, 'tree', 118, 52, 22); town(p, 130, 50, .6)
    def curtain(a, b, side):
        n = 9
        for i in range(n):
            x0, x1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; y1 = 60 - (i if side > 0 else n - i) * .5
            k.fill(V([[(x0, -M), (x1, -M)], curve((x1, -M), (x1 + .3, 26), (x1 - side * .4, y1)), curve((x1 - side * .4, y1), ((x0 + x1) / 2, y1 + 1.6), (x0 - side * .4, y1)), curve((x0 - side * .4, y1), (x0 + .3, 26), (x0, -M))]), 'vermilion', width=1.6, lo=.5)
        k.line([(a, 59), (b, 57 if side > 0 else 60)], 2.4, 'leadtin', 'even')
    curtain(-M, 36, 1); curtain(74, 102, -1); curtain(150, W + M, -1)
    for i in range(11): x = -M + i * 16; k.fill(V([[(x, -M), (x + 16, -M)], curve((x + 16, 4), (x + 8, 12), (x, 4)), [(x, -M)]]), 'vermilion', width=2, lo=.4); k.line(curve((x, 3.4), (x + 8, 11.2), (x + 16, 3.4)), 1.8, 'leadtin', 'even')
    planks(p, 58, 'ochre'); q = K(p, lw=.24)
    for x in (110, 124, 138, 152): q.fill(V([curve((x - 4, 79), (x - 4.6, 73), (x, 71.4)), curve((x, 71.4), (x + 4.6, 73), (x + 4, 79)), [(x - 4, 79)]]), 'gold', width=1); IT.ITEMS['flame'](q.sub((x, 69), .06))
    put(p, 'mask', 112, 66, 12); put(p, 'lute', 144, 67, 17)

def roofs(p):
    field(p, 'indigo', 0, H + 6, kind='stars'); k = K(p, lw=.2); moon(k, 122, 15, .2); houses(p, [(8, 13, 58, 8, 'white', 'azure'), (24, 14, 60, 10, 'rose', 'vermilion'), (44, 13, 60, 9, 'white', 'verdigris'), (96, 14, 60, 12, 'rose', 'azure'), (113, 12, 60, 10, 'white', 'vermilion'), (128, 15, 60, 12, 'rose', 'verdigris'), (146, 14, 60, 10, 'white', 'azure')]); tower(k, 60, 60, 7, 26, 'white', 'vermilion', 12)
    k.fill(box(73.4, 24, 11, 40), 'rose', width=2); bricks(k, 73.6, 24, 10.6, 40, 2, 3.4); k.fill(box(72.2, 21.6, 13.4, 2.8), 'rose', width=.8); [k.fill(box(x, 17.6, 3, 4), 'ochre', width=.8) for x in (74, 80.6)]
    for c, x0, x1, y in (('vermilion', -M, 104, 60), ('azure', 104, W + M, 63)):
        k.fill(box(x0, y, x1 - x0, 32), c, width=2, lo=.1); k.fill(box(x0, y - 1.4, x1 - x0, 2.4), 'ochre', width=.8)
        for j, yy in enumerate(np.arange(y + 3, H + 4, 3.4)):
            for x in np.arange(x0 + (j % 2) * 2.2, x1 - 1, 4.4): k.line(curve((x, yy), (x + .5, yy + 2), (x + 2.2, yy + 2.9), (x + 3.9, yy + 2), (x + 4.4, yy)), .8)
    put(p, 'falcon', 132, 63, 13)

# ---- The forest ----
def forest(p):
    field(p, 'leadtin', 0, 62, light='white', load=.7)
    for i in range(15): leafy(p, 2 + i * 11.4, 50 + (i % 3) * 1.4, 32 + (i * 7) % 11, trunk=.9)
    hill(p, [(-M, 55), (30, 52), (70, 56), (110, 53), (W + M, 55)], 'verdigris', 3); leafy(p, 116, 68, 50, trunk=1.4); leafy(p, 150, 74, 60, trunk=1.4); leafy(p, 4, 72, 52, trunk=1.4)
    for n, x, y, s in (('mushroom', 98, 72, 10), ('mushroom', 134, 78, 9), ('boulder', 104, 78, 10), ('herb', 128, 70, 9)): put(p, n, x, y, s)

def river(p):
    field(p, 'azure', 0, 44); hill(p, [(-M, 38), (30, 40), (70, 36), (110, 39), (W + M, 36)], 'sap', 2)
    for i in range(12): leafy(p, 60 + i * 9.4, 41 + (i % 2), 18 + (i * 5) % 9)
    for x, s in ((6, 22), (18, 17), (44, 14)): leafy(p, x, 42, s)
    water(p, 44, 66); k = K(p, lw=.18)
    for x, y in ((104, 55), (128, 61), (90, 60)): fish(K(p, (x, y), .07, lw=.14))
    hill(p, [(-M, 60), (22, 63), (60, 65), (100, 64), (130, 66), (W + M, 62)], 'verdigris', 2); leafy(p, 150, 74, 40)
    for x in (110, 114, 117, 121, 126): k.rod(curve((x, 72), (x + .4, 62), (x + 1.4, 54)), .3, 'sap'); k.fill(smooth((x + .7, 58), (x + .8, 52), (x + 1.6, 50.6), (x + 2.2, 53), (x + 1.8, 58)), 'chestnut', width=.6)
    put(p, 'boulder', 98, 74, 11)

def chapel(p):
    field(p, 'indigo', 0, 52, kind='stars'); moon(K(p, lw=.2), 122, 12, .15); hill(p, [(-M, 46), (40, 44), (100, 47), (W + M, 43)], 'sap', 1); k = K(p, lw=.2)
    k.fill(V([[(4, 60), (4, 18), (12, 16), (16, 22), (24, 20), (30, 12), (40, 15), (50, 9), (60, 17), (68, 14), (76, 21), (82, 19), (88, 28), (94, 26), (98, 36), (106, 40), (108, 60), (4, 60)]]), 'white', width=2, lo=.2); bricks(k, 4, 9, 104, 51, 2.6, 4.8, .5, lambda x, y: y > np.interp(x, [4, 12, 16, 24, 30, 40, 50, 60, 68, 76, 82, 88, 94, 98, 106], [18, 16, 22, 20, 12, 15, 9, 17, 14, 21, 19, 28, 26, 36, 40]) + 1.4)
    for x in (13, 34, 66): window(k, x, 48, 9, 24, True)
    k.fill(circle((50, 20), 5.4), 'grey', width=1); k.fill(circle((50, 20), 4.3), 'indigo', width=1); k.fill(IT._star(8, 4.1, 1.5, 0, (50, 20)), 'azure', width=.6); hill(p, [(-M, 58), (40, 60), (90, 59), (W + M, 57)], 'verdigris', 2)
    for x, y, c in ((114, 68, 'grey'), (130, 72, 'white'), (146, 66, 'grey'), (98, 76, 'white')): q = K(p, (x, y), 1, np.radians(x % 7 - 3), lw=.22); q.fill(arch(-4.4, 0, 8.8, 13), c, width=1.6); q.fill(box(-.7, -10, 1.4, 6), 'slate', width=.3); q.fill(box(-2.4, -8.4, 4.8, 1.4), 'slate', width=.3)
    leafy(p, 154, 60, 30, col='sap', bark='slate'); put(p, 'candle', 106, 78, 9)

def heartwood(p):
    field(p, 'leadtin', 0, 58, load=.7); hill(p, [(-M, 50), (40, 47), (100, 50), (W + M, 46)], 'sap', 2); hill(p, [(-M, 62), (40, 59), (100, 62), (W + M, 58)], 'verdigris', 2); k = K(p, lw=.26)
    k.fill(V([curve((2, 74), (18, 68), (27, 52), (26, 30), (8, 14)), curve((14, 8), (32, 20), (38, 6)), curve((66, 4), (74, 20), (100, 8)), curve((106, 14), (84, 32), (82, 52), (92, 66), (112, 73)), curve((112, 73), (90, 72), (82, 76)), curve((82, 76), (56, 71), (30, 77)), curve((30, 77), (18, 73), (2, 74))]), 'chestnut', width=6, lo=.5)
    for x, y0, y1, d in ((32, 26, 66, 1), (38, 18, 68, -1), (70, 16, 68, 1), (76, 28, 66, -1), (44, 12, 26, 1), (64, 12, 26, -1)): k.line(curve((x, y0), (x + d * 1.4, (y0 * 2 + y1) / 3), (x - d * 1.2, (y0 + y1 * 2) / 3), (x + d, y1)), 1.0, 'ink', 'taper')
    k.fill(smooth((54, 22), (65, 30), (66.5, 42), (60, 54), (54, 57), (48, 54), (41.5, 42), (43, 30)), 'sable', width=3)
    q = K(p, (54, 14), 1, lw=.2)
    for x, y, s in ((8, 25, 44), (32, 16, 42), (54, 13, 40), (84, 19, 46), (106, 26, 46), (128, 20, 40), (150, 26, 46)): leafy_ball(p, x, y - 8, s * .3)
    leafy(p, 146, 72, 38); put(p, 'mushroom', 120, 76, 11); put(p, 'herb', 104, 77, 9)
def leafy_ball(p, x, y, br):
    k = K(p, lw=.2); r = np.random.default_rng(int(x)); t = np.linspace(0, 2 * np.pi, 90); w = 1 + .055 * np.abs(np.sin(t * 7)); k.fill(np.c_[x + np.cos(t) * br * w, y + np.sin(t) * br * w * .95], 'sap', width=2, lo=.2)
    for q, n in ((.88, 21), (.66, 16), (.43, 11), (.2, 5)):
        for i in range(n):
            a = i / n * 2 * np.pi + q * 3 + r.uniform(-.1, .1); c = np.array([x + np.cos(a) * br * q * .94, y + np.sin(a) * br * q * .9]); d = unit(np.array([np.cos(a), np.sin(a) - .25])); m = np.array([-d[1], d[0]]); L = br * .26; up = -(np.cos(a) * .5 + np.sin(a) * .85)
            k.fill(V([curve(c - d * L * .5, c + m * L * .42, c + d * L * .75), curve(c + d * L * .75, c - m * L * .42, c - d * L * .5)]), 'verdigris', width=L * .5, w=k.lw * .55, load=.8, hi=1.3 if up > 0 else .3, lo=0 if up > 0 else .06); k.line([c - d * L * .3, c + d * L * .55], .45, 'leadtin', 'lift', .8)

# ---- The end of the story ----
def lake(p):
    field(p, 'azure', 0, 40); k = K(p, lw=.2); k.fill(circle((118, 17), 7), 'gold', width=2); crag(p, 60, 40, .6, 'grey', ((0, 30, 16), (12, 38, 18), (26, 28, 15), (37, 18, 15))); hill(p, [(-M, 36), (30, 38), (80, 35), (120, 38), (W + M, 34)], 'sap', 2)
    for x, s in ((8, 16), (22, 12), (96, 13), (112, 11), (134, 15), (150, 18)): leafy(p, x, 40, s)
    water(p, 42, 72, 'azure', .6); hill(p, [(-M, 62), (18, 65), (40, 71), (90, 72), (124, 69), (W + M, 64)], 'verdigris', 2)
    for x in (106, 110, 113, 146, 150): k.rod(curve((x, 72), (x + .4, 62), (x + 1.4, 54)), .3, 'sap'); k.fill(smooth((x + .7, 58), (x + .8, 52), (x + 1.6, 50.6), (x + 2.2, 53), (x + 1.8, 58)), 'chestnut', width=.6)
    leafy(p, 132, 74, 34)

def door(p):
    field(p, 'rose', 0, 50); k = K(p, lw=.2)
    for x, y, s in ((20, 14, 1.3), (84, 12, 1.5), (116, 20, 1.2), (146, 11, 1.5)): cloud(k, x, y, s)
    hill(p, [(-M, 42), (40, 45), (90, 41), (130, 44), (W + M, 40)], 'sap', 2); town(p, 110, 43, .8)
    for x, s in ((8, 18), (24, 13), (90, 14), (150, 16)): leafy(p, x, 45, s)
    hill(p, [(-M, 56), (40, 54), (90, 56), (W + M, 52)], 'verdigris', 3); winding(p, [(53, 58), (56, 66), (62, 74), (66, 90)], [9, 12, 17, 24]); leafy(p, 142, 72, 40); leafy(p, 5, 70, 28); put(p, 'herb', 100, 74, 10); put(p, 'herb', 118, 78, 10)

def throne(p):
    field(p, 'murrey', 0, 64, step=6); k = K(p, lw=.2)
    for x in (20, 104, 138): window(k, x - 5, 44, 10, 28, True)
    banner(k, 33, 8, 8, 28, 'azure', 'crown'); banner(k, 117, 8, 8, 28, 'azure', 'crown'); arcade(p, [2, 44, 98, 124, 152, 176], 58, 37, 1, 'azure', 'white')
    q = K(p, (72, 60), 1, lw=.26); q.fill(poly((-16, 4), (22, 4), (20, 0), (-14, 0)), 'white', width=1); q.fill(V([[(-11, 0), (-11, -34)], curve((-11, -34), (-7, -41), (3, -47)), curve((3, -47), (13, -41), (17, -34)), [(17, 0), (-11, 0)]]), 'gold', width=3); q.fill(V([[(-7.5, -4), (-7.5, -32)], curve((-7.5, -32), (-4, -37), (3, -41)), curve((3, -41), (10, -37), (13.5, -32)), [(13.5, -4), (-7.5, -4)]]), 'vermilion', width=2.4)
    for x in (-11, 17): q.stud((x, -36), 2)
    tiles(p, 61, 'white', 'azure'); k.fill(poly((60, 61.4), (88, 61.4), (104, 90), (44, 90)), 'vermilion', width=2, lo=.2)
    for a, b in (((62, 61.4), (47.6, 90)), ((86, 61.4), (100.4, 90))): k.line([a, b], 2.4, 'leadtin', 'even')
    for x in (116, 144): put(p, 'candle', x, 74, 19)

# ---- The tavern, for the main page and for the first page of the manuscript version ----
def shingles(k, x, y0, y1, half, apex, col, row=3.0):
    """a gable roof with round shingles: the top is at (x, apex), and the lower edge is at y1"""
    S = poly((x - half, y1), (x, apex), (x + half, y1)); k.fill(S, col, width=4, lo=.4, hi=.35)
    for j, yy in enumerate(np.arange(apex + 5, y1 - .6, row)):
        w = half * (yy - apex) / (y1 - apex) - 1.2
        for q in np.arange(-np.floor(w / 3) * 3 - (j % 2) * 1.5, w - 1.4, 3): a, b = max(q, -w), min(q + 3, w); b - a > 1.2 and k.line(curve((x + a, yy), (x + a + .3, yy + 1.5), (x + (a + b) / 2, yy + 2.1), (x + b - .3, yy + 1.5), (x + b, yy)), .75)
def lit(k, x, y, w, h):
    """a window with warm light and small panes"""
    k.fill(box(x - 1, y - h - 1, w + 2, h + 2), 'chestnut', width=.6); k.fill(box(x, y - h, w, h), 'leadtin', width=1.4, lo=.05)
    for i in np.arange(-h, w + h, 1.9):
        for s_ in (1, -1): q = resample(np.array([(x + i, y), (x + i + s_ * h, y - h)], float), .3); q = q[(q[:, 0] > x + .1) & (q[:, 0] < x + w - .1)]; len(q) > 4 and k.line(q, .5, 'umber', 'even', .8)
    k.fill(box(x + w / 2 - .4, y - h, .8, h), 'chestnut', width=.3); k.fill(box(x - 1.6, y + 1, w + 3.2, 1.2), 'ochre', width=.4)
def tavern(p):
    field(p, 'indigo', 0, 66, kind='stars'); moon(K(p, lw=.2), 121, 13, .15); hill(p, [(-M, 50), (24, 45), (60, 49), (110, 48), (140, 44), (W + M, 49)], 'sap', 1); town(p, 132, 47, .5)
    houses(p, [(4, 17, 63, 20, 'rose', 'azure'), (24, 19, 64, 24, 'white', 'verdigris'), (124, 18, 64, 22, 'rose', 'verdigris'), (145, 17, 63, 19, 'white', 'azure')]); hill(p, [(-M, 62), (40, 64), (80, 65), (120, 64), (W + M, 61)], 'verdigris', 3)
    k = K(p, lw=.2); k.fill(box(92, 2, 7, 22), 'rose', width=1.4); bricks(k, 92.1, 2, 6.8, 22, 2, 3.2); k.fill(box(91, .4, 9, 2.2), 'rose', width=.6)
    for i, (x, y, r) in enumerate(((95, -3, 2.2), (98, -6, 2.8))): cloud(k, x, y, r / 7)
    # the upper floor with its timber, and the lower floor of stone
    k.fill(box(57.5, 26, 45, 19), 'white', width=2, lo=.5); k.fill(box(59, 46, 42, 21), 'ochre', width=2.4, lo=.45); bricks(k, 59.2, 46, 41.6, 21, 2.6, 5, .6)
    for x in (57.5, 68.6, 79.2, 89.8, 100.9): k.fill(box(x, 26, 1.7, 19), 'chestnut', width=.5)
    for a, b in ((59.2, 68.6), (91.5, 100.9)): k.fill(poly((a, 45), (a + 1.6, 45), (b, 38), (b, 36.4)), 'chestnut', width=.4)
    k.fill(box(56, 44, 48, 2.6), 'chestnut', width=.7); [k.fill(box(x, 46.4, 2, 1.8), 'chestnut', width=.4) for x in np.arange(57, 103, 6.2)]
    shingles(k, 80, 8, 28, 29, 3, 'vermilion'); k.fill(V([[(49.6, 28.6), (80, 1.6), (110.4, 28.6), (107.6, 28.6), (80, 4.6), (52.4, 28.6), (49.6, 28.6)]]), 'ochre', width=.8); k.fill(circle((80, .8), 1.5), 'gold', width=.4)
    k.fill(arch(76, 24, 8, 9.6), 'white', width=.8); k.fill(arch(77, 23.4, 6, 7.6), 'leadtin', width=.8); k.line([(80, 23.4), (80, 16)], .8, 'umber', 'even'); k.line([(77, 20), (83, 20)], .8, 'umber', 'even')
    lit(k, 71.4, 40.4, 6.6, 9); lit(k, 82.2, 40.4, 6.6, 9); lit(k, 62, 61, 6.4, 8); lit(k, 90.2, 61, 6, 8)
    # the door
    k.fill(arch(72.4, 68, 15.2, 20.6), 'white', width=1.2)
    for i in range(1, 9): a = np.pi - i * np.pi / 9; c, d = np.cos(a), -np.sin(a); k.line([(80 + c * 6, 54.6 + d * 6), (80 + c * 7.4, 54.6 + d * 7.6)], .7, 'ink', 'even', .7)
    k.fill(arch(74.2, 68, 11.6, 18.2), 'chestnut', width=1.8, lo=.3)
    for x in (77.1, 80, 82.9): k.line([(x, 67.6), (x, 51.6)], .8, 'ink', 'even')
    for y in (56, 63): k.fill(V([curve((74.4, y - .7), (80, y - 1), (83, y - 1.4), (84.2, y)), curve((84.2, y), (83, y + 1.4), (80, y + 1), (74.4, y + .7)), [(74.4, y - .7)]]), 'iron', width=.3)
    k.stud((84, 60), .8); k.fill(box(71, 67.6, 18, 2), 'grey', width=.6)
    # the sign with the mug hangs over the way, and lanterns burn beside the door
    k.rod([(102, 41.6), (112.6, 41.6)], 1.3, 'ochre'); [k.line([(x, 42), (x, 45)], 1.6, 'leadtin', 'even') for x in (100.6, 106)]
    k.fill(circle((103.3, 50.6), 6.6), 'ochre', width=1); k.fill(circle((103.3, 50.6), 5.5), 'azure', width=1); put(p, 'tankard', 103.3, 54.6, 8.8)
    put(p, 'lantern', 71.6, 55, 6.4); put(p, 'lantern', 88.4, 55, 6.4)
    winding(p, [(80, 69), (80, 73), (78, 80), (76, 92)], [9, 12, 17, 24]); leafy(p, 50, 73, 23); leafy(p, 119, 74, 24); put(p, 'barrel' if 'barrel' in IT.ITEMS else 'chest', 97, 70, 8)
    traveller(p, P0(65.5, 74), 23)
PLACES = dict(road=road, cart=cart, fork=fork, gate=gate, yard=yard, hall=hall, camp=camp, bridge=bridge, tower=tower_place, library=library, study=study, peak=peak, market=market, ballroom=ballroom, vault=vault, stage=stage_place, roofs=roofs, forest=forest, river=river, chapel=chapel, heartwood=heartwood, lake=lake, door=door, throne=throne, tavern=tavern)
def paint(name, pp=8, seed=7):
    p = Page(W + 2 * M, H + 2 * M, pp, seed=seed, age=.12); PLACES[name](p); m = M * pp; return p.image()[m:-m, m:-m]
