"""Things that appear in more than one icon. Every function draws on a plate at a place, in a size and with a turn."""
from engrave import *
PI = np.pi

def move(P, x=0, y=0, k=1, rot=0, flip=False):
    """Moves a drawing that has its middle at 0, 0."""
    a = np.radians(rot); c, s = np.cos(a), np.sin(a); o = []
    for q in P: u, v = (-q[0] if flip else q[0]) * k, q[1] * k; o.append((x + u * c - v * s, y + u * s + v * c) + tuple(q[2:]))
    return o
def sym(H, x=50):
    """A closed form from its right half, from the top to the bottom."""
    return list(H) + [(2 * x - q[0],) + tuple(q[1:]) for q in H[::-1] if abs(q[0] - x) > .01]
def twin(P, x=50): return [(2 * x - q[0],) + tuple(q[1:]) for q in P]
def ring(x, y, r, r2=None, n=90, a0=0, a1=360): t = np.radians(np.linspace(a0, a1, n, endpoint=a1 - a0 < 360)); return np.stack([x + np.cos(t) * r, y + np.sin(t) * (r2 or r)], 1)
def star(x, y, r, n=5, inner=.42, rot=0): t = np.arange(2 * n) * PI / n - PI / 2 + np.radians(rot); q = np.where(np.arange(2 * n) % 2, r * inner, r); return np.stack([x + np.cos(t) * q, y + np.sin(t) * q], 1)
def grow(q, w): c = q.mean(0); d = q - c; return c + d * (1 + w * 1.9 / np.hypot(d[:, 0], d[:, 1])[:, None])
def white_star(p, x, y, r, n=5, inner=.42, rot=0): q = star(x, y, r, n, inner, rot); p.solid(polys=[grow(q, .55)]); p.solid(polys=[q], ink=0)
def rays(p, x, y, r0, r1, n, w=1.6, a0=0, short=.7, skip=None):
    for i in range(n):
        a = np.radians(a0 + i * 360 / n)
        if skip and skip(np.degrees(a) % 360): continue
        b = r1 if i % 2 == 0 else r0 + (r1 - r0) * short; c, s = np.cos(a), np.sin(a); m = r0 + (b - r0) * .3; k = fill([curve([(x + c * r0, y + s * r0), (x + c * m - s * w / 2, y + s * m + c * w / 2), (x + c * b, y + s * b, 1), (x + c * m + s * w / 2, y + s * m - c * w / 2)])]) > .5; p.black[k] = 1; p.white[k] = 0

def sword(p, x, y, k=1, rot=0, long=52, w=6.4, guard=11, wavy=0):
    """The hand is at x, y, and the blade goes up."""
    m = lambda P: move(P, x, y, k, rot); blade = [(-w / 2, -6, 1), (-w / 2 * .92, -long * .6), (-w * .36, -long * .88), (0, -long, 1), (w * .36, -long * .88), (w / 2 * .92, -long * .6), (w / 2, -6, 1)]
    p.form(m(blade), ang=rot + 55, gap=1.15, bend=.6, puff=.55, line=.5); p.form(m([(0, -6, 1), (0, -long * .6), (0, -long + .6, 1), (w * .36, -long * .88), (w / 2 * .92, -long * .6), (w / 2, -6, 1)]), ang=rot + 80, gap=1.0, bend=.3, puff=.3, dark=.22, halo=0, shadow=0, line=.35)
    p.cut(m([(0, -8), (0, -long * .5), (0, -long * .8)]), .7)
    p.form(polys=[ribbon(m([(0, -5), (0, 2), (0, 9)]), 3.2 * k, 3.2 * k, 3.8 * k)], ang=rot + 68, gap=.95, bend=1.2, puff=1.1)
    p.form(m([(-guard, -7.4), (-guard + 3, -8), (0, -7), (guard - 3, -8), (guard, -7.4), (guard + 1.4, -5), (guard - .6, -3), (guard - 4, -4), (0, -3), (-guard + 4, -4), (-guard + .6, -3), (-guard - 1.4, -5)]), ang=rot + 20, gap=1.05, puff=1); p.form(polys=[ring(*move([(0, 11.4)], x, y, k, rot)[0][:2], 3.3 * k)], ang=rot + 30, gap=.95, puff=1)
def flame(p, x, y, k=1, rot=0, flip=False, core=True, dark=0.):
    m = lambda P: move(P, x, y, k, rot, flip)
    p.form(m([(2, -40, 1), (4, -30), (12, -20), (18, -9), (20, 4), (15, 15), (6, 21), (-4, 21.6), (-14, 17), (-20, 7), (-19, -5), (-14, -14, 1), (-12, -6), (-8, -4), (-7, -12), (-9, -22), (-5, -32)]), ang=rot + 78, gap=1.4 * max(k, .75), bend=1.0, puff=.95, dark=dark, folds=[(m([(0, -34), (-2, -20), (6, -8), (8, 6), (2, 18)]), 2.2 * k, -1.8 * k), (m([(-15, -8), (-14, 4), (-8, 16)]), 2 * k, -1.4 * k), (m([(5, -26), (13, -12), (14, 4)]), 2 * k, -1.2 * k)])
    if core: p.form(m([(1, -12, 1), (5, -4), (9, 4), (8, 13), (1, 18.4), (-6, 16), (-8.6, 9), (-5, 2, 1), (-3, 5), (-1, 0)]), ang=rot + 100, gap=1.3 * max(k, .75), bend=.6, puff=.6, dark=-.2, halo=.3, shadow=0, line=.6)
def leaf(p, x, y, k=1, rot=0, flip=False, dark=0., vein=True):
    m = lambda P: move(P, x, y, k, rot, flip); p.form(m([(0, 0, 1), (5, -5), (6.6, -12), (5, -19), (0, -27, 1), (-5, -20), (-6.6, -12), (-4.6, -5)]), ang=rot + 50, gap=1.05, bend=.8, puff=.7, dark=dark, folds=[(m([(0, 1), (.5, -12), (0, -28)]), 1.0, -1.3)] if vein else (), halo=.4)
def skull(p, x=50, y=44, k=1, jaw=True):
    m = lambda P: move(P, x, y, k); H = lambda P: m(sym(P, 0))
    if jaw: p.form(H([(0, 24), (9, 23), (15, 18), (17, 27), (13, 37), (6, 41), (0, 41.6)]), ang=90, gap=1.3 * k, puff=.7, dark=.08)
    p.form(H([(0, -32), (13, -30), (24, -21), (28, -8), (26, 4), (22, 11), (21, 18), (15, 22), (12, 28), (6, 30), (0, 30.4)]), ang=84, gap=1.4 * max(k, .8), bend=.75, puff=.75, dark=-.05, folds=[(m([(-22, 6), (-15, 13), (-9, 14)]), 2 * k, -1.4 * k), (m([(22, 6), (15, 13), (9, 14)]), 2 * k, -1.4 * k), (m([(-20, -8), (-11, -11), (-3, -6)]), 2 * k, 1.2 * k), (m([(20, -8), (11, -11), (3, -6)]), 2 * k, 1.2 * k)])
    for s in (1, -1): p.solid(m([(s * 4.5, 1), (s * 8, -5), (s * 15, -5.4), (s * 19, 0), (s * 17, 7), (s * 10, 9), (s * 5.4, 6)])); p.cut(m([(s * 8, 5.6), (s * 12, 6.8), (s * 16, 4.2)]), .8 * k, ink=0)
    p.solid(m([(0, 9, 1), (2.6, 13), (4, 17.4), (1.4, 18), (0, 16, 1), (-1.4, 18), (-4, 17.4), (-2.6, 13)]))
    for i in range(-3, 4): p.cut(m([(i * 3.1, 22), (i * 3.2, 26.4), (i * 3.0, 31)]), .8 * k)
    p.cut(m([(-13, 26), (-6, 27.6), (0, 27.8), (6, 27.6), (13, 26)]), .9 * k)
    if jaw:
        for i in range(-3, 4): p.cut(m([(i * 3, 31), (i * 2.9, 33), (i * 2.8, 35.4)]), .7 * k)
def eye(p, x, y, k=1, slit=False, dark=0., lids=True):
    m = lambda P: move(P, x, y, k)
    if lids: p.form(m([(-30, 0, 1), (-21, -12), (-9, -18.6), (4, -19.6), (17, -15), (30, -1, 1), (19, 12), (6, 18), (-8, 17.6), (-21, 11)]), ang=90, gap=1.35, bend=1.0, puff=.9, dark=dark + .04)
    A = m([(-24, 0, 1), (-14, -9), (0, -12.6), (14, -9), (24, -1, 1), (14, 8), (0, 11.6), (-14, 8)]); p.form(A, ang=80, gap=1.5, bend=.8, puff=.5, dark=-.16, halo=0, shadow=0, line=.9)
    q = ring(x, y - .6 * k, 11.2 * k); p.form(polys=[q], ang=90, gap=1, puff=.4, halo=0, shadow=0, dark=.1, line=.9)
    for i in range(26): a = i * PI / 13; c, s = np.cos(a), np.sin(a); p.cut([(x + c * 10.6 * k, y - .6 * k + s * 10.6 * k), (x + c * 8 * k, y - .6 * k + s * 8 * k), (x + c * 5 * k, y - .6 * k + s * 5 * k)], .8 * k)
    if slit: p.solid(m([(0, -11, 1), (2.8, -5), (3.2, 0), (2.4, 5), (0, 9.8, 1), (-2.4, 5), (-3.2, 0), (-2.8, -5)]))
    else: p.solid(polys=[ring(x, y - .6 * k, 5.6 * k)])
    p.solid(polys=[ring(x - 3 * k, y - 4.4 * k, 2.1 * k, 1.7 * k)], ink=0)
def shield(p, x=50, y=50, k=1, rot=0, rim=True, dark=0., ang=35):
    m = lambda P: move(P, x, y, k, rot); H = [(0, -34, 1), (12, -31), (29, -34, 1), (30, -12), (26, 8), (15, 26), (0, 38, 1)]
    p.form(m(sym(H, 0)), ang=rot + ang, gap=1.35, puff=.75, dark=.03)
    if rim: p.form(m(sym([(0, -28.6, 1), (12, -26), (24, -28.4, 1), (24.6, -11), (21.4, 6), (12.4, 20.6), (0, 30.4, 1)], 0)), ang=rot + ang + 60, gap=1.45, bend=.9, puff=.5, dark=dark, halo=0, shadow=0, line=.8)
def book(p, y=0, k=1, x=50):
    """An open book from the front. The pages bend."""
    m = lambda P: move(P, x, y, k)
    p.form(m([(-44, -14, 1), (-22, -20), (0, -12, 1), (22, -20), (44, -14, 1), (45, 22, 1), (22, 18), (4, 27, 1), (-4, 27, 1), (-22, 18), (-45, 22, 1)]), ang=20, gap=1.2, puff=.3, dark=.36)
    for s in (1, -1):
        for d in (2.2, 1.1, 0): p.form(m([(0, -9 + d, 1), (s * 9, -17 + d), (s * 22, -19 + d), (s * 40.5, -14.5 + d, 1), (s * 41, 16 + d, 1), (s * 23, 12 + d), (s * 10, 14 + d), (0, 22 + d, 1)]), ang=90 + s * 62, gap=1.5, bend=1.1, puff=.42, dark=-.10, halo=0, shadow=.1, line=.42, folds=[(m([(s * 1, -8), (s * 1.5, 6), (s * 1, 21)]), 3.4, -2.2, 1)])
        for i in range(5): t = i * 5.0; p.cut(m([(s * 8, -10 + t), (s * 21, -13.4 + t), (s * 36, -10 + t)]), .95 * k, mid=.95 * k)
def bust(p, neck=True, wear='coat', dark=.05):
    """The neck and the shoulders of a head in profile."""
    if neck: p.form([(42, 60, 1), (44, 70), (45, 79), (43, 88), (76, 92, 1), (71, 84), (68, 74), (66, 60, 1)], ang=78, gap=1.4, bend=.9, puff=.7, dark=.10, folds=[([(62, 66), (56, 78), (48, 90)], 2.4, 1.6)])
    if wear == 'coat': p.form([(40, 82, 1), (48, 86), (60, 85), (74, 78, 1), (83, 85), (92, 99, 1), (56, 98.4), (17, 99, 1), (22, 92), (32, 86)], ang=70, gap=1.5, bend=.8, puff=.8, dark=dark, folds=[([(42, 84), (44, 92), (42, 99)], 1.8, -1.8), ([(72, 80), (70, 90), (74, 99)], 2, -1.8)])
FACE = [(43, 15), (37.5, 20), (34, 27), (32.6, 34), (31.4, 38.6), (29, 43), (25.8, 47.6), (25.2, 49.8), (27.6, 51.4), (29.4, 52), (28, 54.8), (27.6, 56.8), (29.4, 58), (28.4, 59.8), (29, 62), (31.2, 63.2), (31, 66), (32, 70), (35.6, 73), (40.6, 73.4), (48, 70), (55, 65.6), (62, 63), (67, 56), (66, 42), (60, 28), (52, 18)]
def face(p, P=FACE, dark=-.13, eyes=True, dy=0, brow=1.25, mouth=True, folds=()):
    p.form(P, ang=128, gap=1.3, bend=.62, puff=.62, dark=dark, folds=[([(33, 37 + dy), (38, 34.8 + dy), (45, 36.6 + dy)], 1.8, 1.0), ([(32, 41.6 + dy), (37, 42 + dy), (43, 41.6 + dy)], 1.7, -1.2), ([(37, 50), (43, 52), (49, 57)], 3.4, .9), *folds])
    if eyes:
        m = lambda Q: [(q[0], q[1] + dy) + tuple(q[2:]) for q in Q]; p.solid(m([(32.6, 42.2, 1), (34.8, 40.4), (38.4, 40), (42.4, 42.2, 1), (39, 43.4), (35, 43.6)])); p.solid(m([(34.2, 42.2), (35.4, 41.3), (38.6, 41.3), (40, 42.3), (37, 42.9)]), ink=0); p.solid(m([(34.8, 41), (36.7, 40.9), (36.9, 42.8), (35.1, 43)])); p.cut(m([(32, 40.6), (37, 38.6), (44.4, 41.4)]), .75)
        if brow: p.cut(m([(32.2, 36.4), (37, 33.6), (46.4, 35.6)]), brow)
        p.cut(m([(34, 45.4), (38, 46), (42, 44.8)]), .4)
    if mouth: p.cut([(29.4, 50.4), (31.6, 49), (31.8, 46.8)], .65); p.solid([(28, 51.2), (29.2, 50.2), (30.2, 51.2)]); p.cut([(28.6, 58), (32, 57.7), (35.4, 58.8)], .8); p.cut([(30.4, 63.4), (33.4, 63.6)], .5)
def round_ear(p, x=57.4, y=47.6, k=1):
    m = lambda P: move(P, x, y, k); p.form(m([(-3.4, 1), (-4, -4), (-1, -7.6), (3.6, -7), (5, -2.6), (3, 2.4), (1, 6.4), (-2, 7.2), (-3.4, 4.6)]), ang=128, gap=1.0, puff=.9, dark=-.04, folds=[(m([(-1.6, 3), (-1.6, -3), (2.4, -4)]), .9, -1.0)]); p.solid(m([(-1.2, 1.6), (-.4, -2), (1.6, -2.6), (1, .6)]))
