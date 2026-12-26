"""The backgrounds, and the mug. The names of the backgrounds begin with "bg-"."""
from motifs import *
from icons import ICONS
from paths import side_, quill

def acolyte(p):
    # a small temple with a light inside
    p.solid([(20, 44, 1), (80, 44, 1), (80, 86, 1), (20, 86, 1)]); flame(p, 50, 68, .42); p.form([(38, 77), (50, 75), (62, 77), (58, 84), (50, 86), (42, 84)], ang=90, gap=1, puff=1)
    for x in (17, 34, 66, 83):
        p.form([(x - 5.4, 46, 1), (x + 5.4, 46, 1), (x + 5, 64), (x + 6, 84, 1), (x - 6, 84, 1), (x - 5, 64)], ang=90, gap=1.25, bend=1, puff=1, folds=[([(x - 2, 46), (x - 2, 84)], .9, -1.2, 1), ([(x + 1.4, 46), (x + 1.6, 84)], .9, -1.2, 1)])
        for y in (43, 82.6): p.form([(x - 7, y, 1), (x, y - .8), (x + 7, y, 1), (x + 7.6, y + 4, 1), (x, y + 4.8), (x - 7.6, y + 4, 1)], ang=88, gap=1, puff=.9, dark=.04)
    p.form([(6, 38, 1), (50, 37), (94, 38, 1), (94, 44, 1), (50, 43.4), (6, 44, 1)], ang=86, gap=1.1, puff=.8, dark=.04); p.form([(3, 38, 1), (26, 22), (50, 9, 1), (74, 22), (97, 38, 1), (50, 37.4)], ang=74, gap=1.35, puff=.6, dark=.02); p.form(polys=[star(50, 28.4, 8, 8, .5)], ang=60, gap=1, puff=.9, dark=.1)
    for i, w in enumerate((44, 48)): y = 87 + i * 5.6; p.form([(50 - w, y, 1), (50, y - .6), (50 + w, y, 1), (50 + w + 1, y + 5, 1), (50, y + 5.4), (49 - w, y + 5, 1)], ang=88, gap=1.1, puff=.8, dark=.05 + i * .05)
def cup(p, x, y, k=1, rot=0):
    m = lambda P: move(P, x, y, k, rot); p.form(m([(-13, -22, 1), (0, -23.6), (13, -22, 1), (16, 0), (20, 21, 1), (10, 24), (0, 25), (-10, 24), (-20, 21, 1), (-16, 0)]), ang=rot + 86, gap=1.35, bend=1, puff=.95); p.form(m([(-20.6, 17, 1), (0, 21), (20.6, 17, 1), (21.6, 23, 1), (0, 27.4), (-21.6, 23, 1)]), ang=rot + 10, gap=1.05, puff=.95, dark=.04); p.form(m([(-15.4, -7, 1), (0, -4.6), (15.4, -7, 1), (16, -2.6, 1), (0, 0), (-16, -2.6, 1)]), ang=rot + 10, gap=1, puff=.9, dark=.08)
def charlatan(p):
    fit(.94, 0, 2)
    cup(p, 22, 66, .98); cup(p, 78, 66, .98); p.form(polys=[ring(51, 85, 7.4)], ang=70, gap=1.05, puff=1, dark=-.02); cup(p, 55, 40, .98, 20)
    q = [(20, 34), (22, 17), (36, 8)]; p.form(polys=[ribbon(q, .6, 4.4, 3.4)], flow=(q, 16), gap=1, bend=.6, puff=1); p.form([(33, 1, 1), (48, 6, 1), (36, 15.6, 1), (37, 8)], ang=30, gap=1, puff=.9)
    for x, y, r in ((86, 20, 5), (74, 8, 3), (8, 24, 3)): white_star(p, x, y, r, 4, .3)
def link(p, x, y, rot, a=7, b=4.6, w=2.6): o, i = (np.array(move([tuple(v) for v in ring(0, 0, u, v)], x, y, 1, rot)) for u, v in ((a, b), (a - w, b - w))); p.form(polys=[o], holes=[i], ang=rot + 60, gap=.95, puff=1.2)
def criminal(p):
    # manacles with an open lock
    C = curve([(24, 44), (30, 24), (50, 14), (70, 24), (76, 44)], False); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(C, axis=0).T))])
    for i in range(9): j = min(max(np.searchsorted(L, (i + .5) / 9 * L[-1]), 1), len(C) - 1); v = C[j] - C[j - 1]; link(p, *C[j], np.degrees(np.arctan2(v[1], v[0])), 7, 4.8 if i % 2 else 2.9, 2.6 if i % 2 else 1.8)
    for s, r in ((1, -6), (-1, 6)):
        x = 50 + s * 26; m = lambda P: move(P, x, 70, 1, r); p.form(polys=[np.array(m([tuple(v) for v in ring(0, 0, 21.6)]))], holes=[np.array(m([tuple(v) for v in ring(0, 0, 14)]))], ang=60, gap=1.2, puff=1.15); p.form(m([(-9, -29, 1), (0, -30.4), (9, -29, 1), (10, -21), (9, -13, 1), (0, -12), (-9, -13, 1), (-10, -21)]), ang=70, gap=1.15, puff=.9, dark=.05)
        x, y = m([(0, -22)])[0]; p.solid(polys=[ring(x, y, 2.5)]); p.solid(m([(-1, -21, 1), (1, -21, 1), (2, -15.6, 1), (-2, -15.6, 1)]))
def custom(p):
    # a signpost with three ways
    p.form(polys=[ribbon([(50, 6), (51, 50), (49, 94)], 7, 9, 8)], ang=84, gap=1.1, bend=1.1, puff=1.1); p.form([(18, 96, 1), (30, 89), (40, 91), (50, 87), (62, 91), (72, 88), (84, 96, 1), (50, 99)], ang=80, gap=1.15, puff=.85, dark=.1)
    for x, y, r, f in ((57, 21, -5, False), (42, 43, 4, True), (58, 65, 3, False)):
        m = lambda P: move(P, x, y, 1, r, f); p.form(m([(-29, -9, 1), (0, -9.6), (24, -9, 1), (37, 0, 1), (24, 9.4, 1), (0, 9), (-29, 9.6, 1), (-26.6, 4, 1), (-30, 1, 1), (-27, -4, 1)]), ang=84, gap=1.2, bend=.8, puff=.6, dark=.0, folds=[(m([(-26, -2), (-4, 1), (26, -1)]), 1, -1.3)])
        for a in (-1, 1): X, Y0 = m([(-7 + a * 3 + (1 if f else 0), a * 0 - 0)])[0][:2]
        for a in (-20, 20): u, v = m([(a, 0)])[0][:2]; p.form(polys=[ring(u, v, 1.5)], ang=30, gap=.8, puff=1, halo=.3)
    p.form([(43, 8, 1), (46, 2), (50, 0), (54, 2), (58, 8, 1), (50, 10)], ang=60, gap=1, puff=1)
    b = [(84, 6), (79, 2), (74, 5), (69, 9)]; p.form([(66, 12, 1), (69, 6), (75, 2), (80, 3), (83, 6), (88, 8, 1), (83, 9), (80, 13), (73, 15)], ang=60, gap=1, puff=.95, dark=.05); p.solid(polys=[ring(81, 5.6, .8)])
def entertainer(p):
    # the cap of a jester
    fit(.96, 0, 1)
    for P in ([(28, 70, 1), (18, 60), (17, 46), (12, 38), (3, 40, 1), (6, 28), (18, 22), (32, 28), (42, 44), (48, 70, 1)], [(72, 70, 1), (82, 60), (83, 46), (88, 38), (97, 40, 1), (94, 28), (82, 22), (68, 28), (58, 44), (52, 70, 1)]): s = 1 if P[0][0] > 50 else -1; p.form(P, ang=90 + s * 22, gap=1.35, bend=1, puff=.95, dark=.16 if s > 0 else -.02, folds=[([(50 + s * 14, 66), (50 + s * 24, 46), (50 + s * 38, 30)], 1.8, -1.8)])
    p.form([(34, 72, 1), (38, 50), (42, 30), (52, 12), (66, 5), (76, 10, 1), (69, 14), (66, 26), (66, 48), (66, 72, 1), (50, 75)], ang=80, gap=1.35, bend=1, puff=.95, folds=[([(50, 70), (50, 46), (56, 20)], 1.8, -1.8)])
    for x, y in ((3.6, 44), (96.4, 44), (78, 14)): p.form(polys=[ring(x, y, 5)], ang=60, gap=.95, puff=1); p.cut([(x - 3, y + 1), (x, y + 2), (x + 3, y + 1)], 1); p.solid(polys=[ring(x, y + 2.6, 1)])
    n = 6
    for i in range(n): x = 24 + i * 10.4; p.form([(x - 5.6, 78, 1), (x + 5.6, 78, 1), (x + 3, 88), (x, 95, 1), (x - 3, 88)], ang=70 + i * 6, gap=1, puff=.85, dark=.14 if i % 2 else -.04); p.form(polys=[ring(x, 95.6, 2)], ang=30, gap=.8, puff=1, halo=.3)
    p.form([(20, 68, 1), (50, 72.6), (80, 68, 1), (82, 79, 1), (50, 84), (18, 79, 1)], ang=8, gap=1.1, puff=.9, dark=.02)
    for i in range(5): x = 28 + i * 11; y = 76.4 + (1 - ((i - 2) / 2) ** 2) * 2; p.form([(x, y - 3.4, 1), (x + 3, y, 1), (x, y + 3.4, 1), (x - 3, y, 1)], ang=40, gap=.9, puff=.9, dark=.12, halo=.3)
def folkhero(p):
    # a pitchfork and the wheat that it saved
    fit(.96)
    m = lambda P: move(P, 52, 52, 1, 28); p.form(polys=[ribbon(m([(0, -18), (0, 14), (0, 50)]), 4, 4.6)], ang=110, gap=1.05, puff=1.1); p.form(polys=[ribbon(m([(-15, -50), (-15.6, -32), (-10, -21), (0, -18.6), (10, -21), (15.6, -32), (15, -50)]), .4, .4, 5.4)], flow=(m([(-15, -50), (-15.6, -32), (-10, -21), (0, -18.6), (10, -21), (15.6, -32), (15, -50)]), 50), gap=1, bend=.6, puff=1.1); p.form(polys=[ribbon(m([(0, -54), (0, -36), (0, -16)]), .4, 4.6)], ang=110, gap=1, puff=1.1); p.form(m([(-3.4, -22, 1), (3.4, -22, 1), (3, -8, 1), (-3, -8, 1)]), ang=30, gap=1, puff=1, dark=.06)
    for r, k in ((-34, 1.0), (-22, .9), (-46, .86)):
        t = lambda P: move(P, 60, 92, k, r); q = t([(0, 6), (-2, -30), (0, -52)]); p.form(polys=[ribbon(q, 2, 1.6)], ang=60, gap=.9, puff=1, halo=.3)
        for i in range(6):
            for s in (1, -1): x, y = t([(s * 1.6, -44 - i * 5.6)])[0][:2]; leaf(p, x, y, .37 * k, r + s * 26, dark=.05 if s > 0 else -.05, vein=False)
        x, y = t([(0, -76)])[0][:2]; leaf(p, x, y, .4 * k, r, vein=False)
def artisan(p):
    # an anvil and a hammer that rings
    p.form([(4, 53, 1), (18, 50), (30, 49, 1), (92, 49, 1), (92, 60, 1), (82, 62), (72, 68), (67, 77), (72, 84), (84, 88, 1), (84, 97, 1), (22, 97, 1), (22, 88, 1), (34, 84), (39, 77), (35, 69), (24, 63), (12, 59)], ang=80, gap=1.4, bend=1, puff=.9, dark=.04); p.form([(28, 47, 1), (60, 46.4), (94, 47, 1), (94, 53, 1), (60, 53.4), (28, 53, 1)], ang=86, gap=1.1, puff=.7, dark=-.04)
    m = lambda P: move(P, 58, 30, 1, -52); p.form(polys=[ribbon(m([(0, -4), (0, 22), (0, 50)]), 5, 6)], ang=40, gap=1.1, puff=1.1) if False else p.form(polys=[ribbon([(56, 26), (74, 16), (96, 4)], 5, 6)], ang=80, gap=1.05, bend=1.1, puff=1.1)
    h = lambda P: move(P, 54, 27, 1, -28); p.form(h([(-9, -20, 1), (0, -21), (9, -20, 1), (7.6, -8), (8, 6), (10, 18, 1), (0, 19.6), (-10, 18, 1), (-8, 6), (-7.6, -8)]), ang=60, gap=1.2, puff=.95, dark=.03)
    rays(p, 62, 46, 9, 20, 18, 2, skip=lambda a: 0 < a < 184 or 215 < a < 300)
    for x, y, r in ((22, 30, 5), (34, 16, 3), (12, 42, 2.6), (90, 34, 3.6)): white_star(p, x, y, r, 4, .3)
def hermit(p):
    # a lantern that hangs on a bent stick
    q = [(84, 99), (86, 70), (84, 40), (78, 16), (62, 5), (47, 8), (42, 17)]; p.form(polys=[ribbon(q, 8, 3, 6.6)], flow=(q, 60), gap=1.05, bend=.7, puff=1.05); link(p, 42, 22, 90, 5, 3.4, 1.8)
    p.form([(42, 25, 1), (48, 30), (58, 36), (62, 42, 1), (42, 44.6), (22, 42, 1), (26, 36), (36, 30)], ang=80, gap=1.15, puff=.95, dark=.05); p.form([(26, 43, 1), (58, 43, 1), (60, 80, 1), (24, 80, 1)], ang=70, gap=1.6, puff=.3, dark=-.2); flame(p, 42, 64, .52)
    for x in (25, 59): p.form([(x - 2.4, 42, 1), (x + 2.4, 42, 1), (x + 2.8, 82, 1), (x - 2.8, 82, 1)], ang=88, gap=1.05, puff=1.1)
    p.form([(20, 80, 1), (42, 81.6), (64, 80, 1), (67, 88, 1), (42, 91), (17, 88, 1)], ang=84, gap=1.1, puff=.9, dark=.05); rays(p, 42, 62, 26, 36, 22, 2.2, skip=lambda a: a < 38 or a > 322 or 60 < a < 120 or 232 < a < 308)
def noble(p):
    # a crown with points like lilies
    p.form([(10, 34, 1), (24, 46), (30, 52, 1), (31, 36), (28, 24, 1), (42, 38), (44, 46, 1), (47, 28), (50, 12, 1), (53, 28), (56, 46, 1), (58, 38), (72, 24, 1), (69, 36), (70, 52, 1), (76, 46), (90, 34, 1), (86, 56), (82, 78, 1), (50, 85), (18, 78, 1), (14, 56)], ang=84, gap=1.4, bend=1, puff=.9, folds=[([(30, 54), (32, 68), (32, 80)], 2, -1.4), ([(70, 54), (68, 68), (68, 80)], 2, -1.4)])
    for x, y, r in ((10, 30, 5), (28, 19, 5.2), (50, 8, 6), (72, 19, 5.2), (90, 30, 5)): p.form(polys=[ring(x, y, r)], ang=60, gap=1, puff=1)
    p.form([(16, 72, 1), (50, 79.6), (84, 72, 1), (83, 88, 1), (50, 96.4), (17, 88, 1)], ang=6, gap=1.15, puff=.9, dark=.03)
    for x, y, k in ((50, 87.6, 1.2), (31, 84.6, .85), (69, 84.6, .85)): p.form([(x, y - 5 * k, 1), (x + 6 * k, y, 1), (x, y + 5 * k, 1), (x - 6 * k, y, 1)], ang=40, gap=1, puff=.9, dark=.12)
    for x, y in ((40.6, 86.6), (59.4, 86.6), (22, 82), (78, 82)): p.form(polys=[ring(x, y, 1.8)], ang=30, gap=.8, puff=1, halo=.3)
    p.form([(50, 50, 1), (56, 58), (50, 70, 1), (44, 58)], ang=60, gap=1, puff=1, dark=.1)
def outlander(p):
    # a fire under the open sky
    fit(.96, 0, 1)
    flame(p, 50, 46, 1.12)
    for A, B in (((14, 92), (82, 68)), ((86, 92), (18, 68))):
        d = np.array(B, float) - A; d /= np.hypot(*d); g = np.degrees(np.arctan2(d[1], d[0])); p.form(polys=[ribbon([A, tuple((np.array(A) + B) / 2 + (0, 1)), B], 12, 11, 12)], ang=g + 80, gap=1.15, bend=1, puff=1, dark=.05, folds=[([tuple(np.array(A) + (0, -1)), tuple(np.array(B) + (0, -1))], 1.2, -1.2, 1)]); e = np.array(move([tuple(v) for v in ring(0, 0, 4, 6.4)], *A, 1, g)); p.form(polys=[e], ang=g + 40, gap=1.05, puff=.6, dark=-.1); p.cut([tuple(v) for v in np.array(move([tuple(v) for v in ring(0, 0, 2, 3.2, 12)], *A, 1, g))], .7, mid=.7)
    for x, y, r in ((10, 98, 5), (24, 99, 6), (39, 98, 5.4), (54, 99.4, 6), (68, 98.4, 5.4), (82, 99, 6), (94, 98, 4.6)): p.form(polys=[ring(x, y - 1, r, r * .78)], ang=70, gap=1, puff=1, dark=.02)
    for x, y, r in ((16, 24, 4.4), (86, 18, 5), (80, 44, 2.8), (22, 48, 2.8)): white_star(p, x, y, r, 4, .3)
def sage(p):
    fit(.96)
    p.form([(20, 14, 1), (78, 12, 1), (76, 40), (79, 66), (76, 88, 1), (22, 90, 1), (24, 64), (20, 40)], ang=86, gap=1.6, bend=.9, puff=.32, dark=-.06)
    for x0, x1, y in ((10, 88, 12), (12, 87, 90)): p.form([(x0, y - 6, 1), (50, y - 6.6), (x1, y - 7, 1), (x1 + 1, y), (x1, y + 5.4, 1), (50, y + 6), (x0, y + 6.6, 1), (x0 - 1, y)], ang=86, gap=1.1, bend=1.1, puff=1.05, dark=.02); [p.form(polys=[ring(x, y, 3.6, 5)], ang=40, gap=1, puff=1, dark=.08) for x in (x0 - 2, x1 + 2)]
    for i in range(6): w = (64, 60, 66, 52, 46, 40)[i]; y = 28 + i * 9; p.cut([(30, y), ((30 + w) / 2, y - 1.6), (w, y)], 1.4, mid=1.3)
    quill(p, 60, 72, 1.02, 26); p.cut([(38, 76), (48, 79), (56, 77)], 1.2)
def sailor(p):
    # an anchor and its rope
    p.form(polys=[ring(50, 13, 9.6)], holes=[ring(50, 13, 5)], ang=60, gap=1, puff=1.15); p.form([(45.6, 22, 1), (54.4, 22, 1), (54, 50), (56, 84, 1), (50, 92, 1), (44, 84, 1), (46, 50)], ang=84, gap=1.2, puff=1); p.form(polys=[ribbon([(28, 30), (50, 29), (72, 30)], 7, 7, 6)], ang=60, gap=1.05, puff=1.05)
    for x in (26, 74): p.form(polys=[ring(x, 30, 4.6)], ang=40, gap=1, puff=1)
    q = [(13, 62), (20, 78), (34, 88), (50, 92), (66, 88), (80, 78), (87, 62)]; p.form(polys=[ribbon(q, 3, 3, 12)], flow=(q, 48), gap=1.1, bend=.7, puff=1)
    for s in (1, -1): f = side_(s); p.form(f([(88, 48, 1), (97, 66, 1), (89, 65), (75, 71, 1), (80, 60)]), ang=90 + s * 40, gap=1.1, puff=.9)
    q = [(55, 8), (72, 12), (76, 26), (62, 40), (44, 46), (36, 58), (46, 66), (62, 66), (70, 76), (60, 86)]; b = ribbon(q, 4.4, 4.4); p.form(polys=[b], flow=(q, 64), gap=1.0, bend=.8, puff=1.1, dark=.0, halo=.6)
def soldier(p):
    # a banner in the wind
    p.form(polys=[ribbon([(16, 8), (17, 50), (18, 99)], 4.6, 5.6)], ang=84, gap=1.05, puff=1.1); p.form([(16, -1, 1), (21, 6), (16, 14, 1), (11, 6)], ang=60, gap=1, puff=1)
    p.form([(19, 16, 1), (34, 12), (50, 18), (66, 24), (82, 18), (97, 12, 1), (92, 26), (85, 40, 1), (92, 54), (96, 70, 1), (80, 70), (64, 78), (48, 72), (34, 64), (19, 70, 1)], ang=90, gap=1.4, bend=1.1, puff=.5, dark=.04, folds=[([(33, 10), (35, 40), (33, 68)], 5, -3.2, 1), ([(52, 14), (54, 46), (50, 76)], 5, 3.0, 1), ([(68, 20), (70, 50), (66, 80)], 5, -3.2, 1), ([(84, 14), (80, 44), (84, 74)], 4, 2.4, 1)])
    m = lambda P: move(P, 52, 44, 1, 6)
    for y in (-10, 3, 16): p.form(m([(-16, y + 8, 1), (0, y - 5, 1), (16, y + 8, 1), (16, y + 15, 1), (0, y + 2, 1), (-16, y + 15, 1)]), ang=70, gap=1.05, puff=.6, dark=.34 if False else -.2, halo=.5, shadow=.3, line=.9)
    q = [(19, 72), (26, 80), (22, 90), (30, 97)]; p.form(polys=[ribbon(q, 3, .6, 3.4)], flow=(q, 14), gap=1, bend=.5, puff=1)
def urchin(p):
    # a mouse with a piece of cheese
    q = [(80, 78), (95, 74), (97, 58), (87, 48), (88, 34), (97, 26)]; p.form(polys=[ribbon(q, 6, .6, 3.8)], flow=(q, 40), gap=1, bend=.6, puff=1.05)
    p.form([(6, 69), (12, 60), (22, 50), (34, 43), (48, 38), (64, 38), (79, 46), (87, 60), (86, 76), (76, 86), (60, 90), (42, 89), (30, 83), (18, 78), (8, 74)], ang=104, gap=1.4, bend=1.05, puff=.95, dark=.02, folds=[([(40, 46), (46, 62), (40, 82)], 2.4, -1.8), ([(60, 70), (72, 62), (82, 70)], 2.6, -1.6)])
    p.form([(46, 45), (44, 33), (51, 24), (61, 25), (65, 35), (60, 45), (52, 49)], ang=60, gap=1.1, puff=.7, dark=.1); p.form([(29, 47), (24, 34), (29, 22), (41, 19), (50, 27), (50, 40), (42, 49), (34, 51)], ang=120, gap=1.15, puff=.8, dark=-.04, folds=[([(33, 44), (34, 32), (44, 28)], 2.6, -2.6)])
    p.solid(polys=[ring(25, 59.4, 3.4)]); p.solid(polys=[ring(23.8, 58.2, 1.1)], ink=0); p.solid(polys=[ring(6.4, 69, 2.9)])
    for a in ((-1, 58), (0, 66), (0, 78), (6, 84)): p.cut([(13, 71), ((13 + a[0]) / 2, (70 + a[1]) / 2 - 1), a], .7, inside=False)
    p.cut([(9, 74), (15, 74.6), (20, 72)], .8)
    for x, y in ((34, 90), (68, 91)): p.form([(x - 11, y + 2), (x - 5, y - 4), (x + 5, y - 4), (x + 9, y + 1), (x + 4, y + 5), (x - 6, y + 5)], ang=70, gap=1, puff=1)
    p.form([(1, 97, 1), (3, 84, 1), (24, 91, 1), (25, 98, 1)], ang=80, gap=1.05, puff=.7, dark=-.08); [p.form(polys=[ring(x, y, r)], ang=220, gap=.8, puff=-.8, dark=.14, halo=.2, shadow=0) for x, y, r in ((8, 92, 2), (16, 94, 1.6))]
def mug(p):
    p.form([(68, 42), (84, 40), (95, 50), (95, 70), (84, 82), (68, 80)], holes=[[(70, 51), (80, 49), (86, 56), (86, 66), (80, 73), (70, 71)]], ang=60, gap=1.2, puff=1.05); p.form([(14, 34, 1), (43, 36), (72, 34, 1), (71, 64), (74, 94, 1), (43, 98), (12, 94, 1), (15, 64)], ang=88, gap=1.35, bend=1, puff=.95, dark=.02, folds=[([(x, 38), (x, 94)], .9, -1.5, 1) for x in (24, 34, 44, 54, 64)])
    for y in (46, 82): p.form([(12, y, 1), (43, y + 3), (74, y, 1), (74.6, y + 7, 1), (43, y + 10), (11.6, y + 7, 1)], ang=6, gap=1.05, puff=.95, dark=.05)
    p.form([(8, 36), (9, 26), (18, 22), (22, 12), (34, 10), (42, 5), (54, 9), (62, 16), (72, 20), (79, 28), (77, 38), (70, 40), (68, 48), (63, 50), (59, 42), (44, 41), (34, 43), (31, 54), (25, 56), (22, 44), (14, 42)], ang=76, gap=1.5, bend=1, puff=.85, dark=-.12, folds=[([(22, 30), (34, 22), (46, 26)], 2.2, -1.4), ([(46, 14), (58, 22), (68, 32)], 2.2, -1.4)])
ICONS.update({f'bg-{n}': f for n, f in {'acolyte': acolyte, 'charlatan': charlatan, 'criminal': criminal, 'custom': custom, 'entertainer': entertainer, 'folk-hero': folkhero, 'guild-artisan': artisan, 'hermit': hermit, 'noble': noble, 'outlander': outlander, 'sage': sage, 'sailor': sailor, 'soldier': soldier, 'urchin': urchin}.items()}); ICONS['mug'] = mug
