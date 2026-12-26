"""The subclasses from the ranger to the wizard. Their names begin with "sub-"."""
from motifs import *
from icons import ICONS
from paths import side_, mask, quill, bolt

def hunter(p):
    # a long quiver with arrows, on its strap
    fit(.95, 0, 3); T = lambda P: move([(a[0] - 50, a[1] - 60) + tuple(a[2:]) for a in P], 47, 60, 1, 17)
    q = T([(35, 40), (20, 50), (16, 70), (26, 88), (40, 92)]); p.form(polys=[ribbon(q, 4, 4, 4.4)], flow=(q, 26), gap=1, bend=.6, puff=1)
    for x, y, a in ((41, 24, -7), (48, 18, -2), (55, 19, 4), (62, 25, 9)):
        m = lambda P: T(move(P, x, y, 1, a)); p.form(polys=[ribbon(m([(0, 26), (0, 0), (0, -12)]), 2.2, 2.2)], ang=90, gap=.95, puff=1)
        for k in (1, -1): p.form(m([(0, 2, 1), (k * 4.6, -3), (k * 5.2, -14), (k * 2.6, -24, 1), (0, -17, 1)]), ang=100 + k * 40, gap=1, puff=.8, dark=.05 if k > 0 else -.06, halo=.3)
    p.form(T([(35, 36, 1), (50, 39), (67, 36, 1), (65, 60), (61, 82), (57, 98, 1), (50, 99.4), (44, 98, 1), (39, 82), (36, 60)]), ang=100, gap=1.35, bend=1, puff=.95, dark=.04)
    for y, w in ((35, 17.4), (54, 15.4), (84, 11.6)): p.form(T([(50.6 - w, y, 1), (50.6, y + 3), (50.6 + w, y, 1), (50.4 + w, y + 7, 1), (50.6, y + 10), (50.8 - w, y + 7, 1)]), ang=27, gap=1.05, puff=.9, dark=.05)
    x, y = T([(51, 73)])[0][:2]; p.form(polys=[star(x, y, 9, 4, .34, 17)], ang=60, gap=1, puff=.9, dark=.1)
def beastmaster(p):
    # a wolf
    for s in (1, -1): f = side_(s); p.form(f([(58, 26, 1), (64, 15), (76, 2, 1), (81, 18), (80, 36, 1), (70, 34)]), ang=90 + s * 24, gap=1.2, puff=.85, folds=[(f([(66, 28), (71, 18), (76, 6)]), 2.2, -2.6)])
    p.form(sym([(50, 22), (60, 23), (72, 30), (81, 42, 1), (80, 49), (91, 58, 1), (82, 60), (88, 72, 1), (77, 70), (78, 82, 1), (67, 77), (62, 87), (56, 94), (50, 97)]), ang=88, gap=1.4, bend=1, puff=.9, dark=.03, folds=[([(50, 24), (50, 38), (50, 54)], 2.4, -1.6), ([(26, 48), (34, 58), (40, 74)], 2.4, -2.4), ([(74, 48), (66, 58), (60, 74)], 2.4, -2.4), ([(24, 44), (36, 40), (46, 46)], 2, 1.8), ([(76, 44), (64, 40), (54, 46)], 2, 1.8), ([(30, 62), (34, 72), (42, 84)], 2, -1.4), ([(70, 62), (66, 72), (58, 84)], 2, -1.4)])
    p.form(sym([(50, 42), (56, 46), (59, 56), (61, 68), (60, 77), (55, 82), (50, 83)]), ang=90, gap=1.2, bend=1, puff=.95, dark=-.08)
    p.solid(sym([(50, 68), (55, 68.6), (58, 71.4), (55, 76), (50, 78)])); p.cut([(45, 71.6), (49, 70), (53, 71)], .8, ink=0); p.cut([(50, 77), (50, 82)], .9); p.cut([(38, 80), (44, 84.4), (50, 82), (56, 84.4), (62, 80)], 1.4)
    for s in (1, -1): f = side_(s); p.solid(f([(57, 53, 1), (61, 47), (70, 43.6, 1), (69, 49), (63, 53.4)])); p.solid(f([(60, 51.4), (63, 47.6), (67.4, 46), (66.4, 49.4), (63, 51.6)]), ink=0); p.solid(polys=[ring(50 + s * 64 - s * 50 + 0, 49.4, 1.5)]); p.cut(f([(54.6, 50), (62, 42), (73, 40)]), 1.8); p.solid(f([(57, 83, 1), (60, 81.6, 1), (59, 89, 1)]), ink=0)
def thief(p):
    p.form(polys=[ribbon([(30, 50), (29, 30), (36, 14), (50, 8), (64, 14), (71, 30), (70, 50)], 9.6, 9.6)], flow=([(30, 52), (29, 30), (36, 14), (50, 8), (64, 14), (71, 30), (70, 52)], 46), gap=1.0, bend=.6, puff=1.05)
    p.form([(18, 48, 1), (34, 45), (50, 44.4), (66, 45), (82, 48, 1), (86, 62), (83, 78), (72, 91), (50, 96), (28, 91), (17, 78), (14, 62)], ang=70, gap=1.45, bend=1, puff=.8, dark=.0); p.form([(18, 48, 1), (50, 44.4), (82, 48, 1), (84, 56, 1), (50, 53), (16, 56, 1)], ang=8, gap=1.1, puff=.7, dark=.12)
    p.form(sym([(50, 58), (59, 61), (62, 70), (60, 82), (50, 88)]), ang=60, gap=1.1, puff=.6, dark=-.08); p.solid(sym([(50, 63.4), (54.4, 65), (55.4, 69), (53, 72.4), (54.6, 82, 1), (50, 82.6)]))
    p.form(polys=[ribbon([(52, 70), (74, 60), (94, 50)], 2.6, 3.2)], ang=100, gap=1, puff=1.1); p.form([(90, 52, 1), (92, 45), (98, 43), (99, 50), (95, 55)], ang=30, gap=.95, puff=1)
    for x, y in ((24, 74), (76, 78), (28, 62), (72, 63)): p.form(polys=[ring(x, y, 2)], ang=30, gap=.8, puff=1, halo=.3)
def assassin(p):
    # a curved dagger with poison
    fit(.95)
    m = lambda P: move(P, 58, 70, 1, 28)
    p.form(m([(-5, -5, 1), (-8, -22), (-6, -40), (2, -56), (12, -68, 1), (9, -52), (9, -36), (9, -20), (6, -5, 1)]), ang=70, gap=1.25, bend=.9, puff=.75, folds=[(m([(0, -6), (0, -30), (6, -54)]), 1.6, 2.0)]); p.form(m([(-12, -6), (0, -4), (13, -8), (15, -4), (12, 0), (0, 2), (-11, 0), (-14, -3)]), ang=20, gap=1, puff=1); p.form(polys=[ribbon(m([(0, 1), (1, 12), (-1, 24)]), 5.4, 6.4, 6.8)], flow=(m([(0, 1), (1, 12), (-1, 24)]), 13), gap=1, bend=.6, puff=1); p.form(polys=[ring(*m([(-1.4, 27)])[0][:2], 4.4)], ang=30, gap=1, puff=1)
    for x, y, k in ((89, 24, 1.1), (92, 44, .8), (84, 60, .6)): p.form([(x, y - 9 * k, 1), (x + 3.6 * k, y - 1 * k), (x + 3.4 * k, y + 4 * k), (x, y + 6.4 * k), (x - 3.4 * k, y + 4 * k), (x - 3.6 * k, y - 1 * k)], ang=70, gap=.95, puff=1, dark=.1)
    bottle(p, 24, 66, .82)
def bottle(p, x, y, k=1, liquid=True):
    m = lambda P: move(P, x, y, k); p.form(m(sym([(0, -32), (6, -32, 1), (6, -16), (9, -8), (20, 2), (24, 14), (20, 26), (10, 31), (0, 32)], 0)), ang=80, gap=1.4 * max(k, .75), puff=.85, dark=-.12)
    if liquid: p.form(m([(-22, 9, 1), (-10, 7), (2, 10), (14, 8), (23, 10, 1), (22, 20), (17, 27), (8, 30), (-8, 30), (-17, 27), (-22, 19)]), ang=82, gap=1.25 * max(k, .75), puff=.8, dark=.16, halo=.5, shadow=0)
    p.form(m([(-9, -34), (0, -35), (9, -34), (9, -29), (0, -28), (-9, -29)]), ang=20, gap=1, puff=1); p.form(m([(-6, -43, 1), (6, -43, 1), (5, -34, 1), (-5, -34, 1)]), ang=75, gap=1, puff=.9, dark=.05)
    for a, b, r in ((-8, 17, 2.4), (3, 22, 1.8), (10, 15, 2.8), (-2, 2, 1.8), (4, -5, 1.4)): p.form(polys=[ring(x + a * k, y + b * k, r * k)], ang=30, gap=.8, puff=.8, dark=-.1, halo=.4, shadow=0)
def trickster(p):
    # three cards that fly out of nowhere
    fit(.96)
    for x, y, r, s in ((30, 52, -24, 'moon'), (71, 50, 22, 'drop'), (50, 44, 0, 'star')):
        m = lambda P: move(P, x, y, 1, r); q = curve([(-18, -28), (0, -29.4), (18, -28), (19.4, 0), (18, 28), (0, 29.4), (-18, 28), (-19.4, 0)]); q = np.array(move([tuple(v) for v in curve([(-16, -29), (16, -29), (19, -26), (19, 26), (16, 29), (-16, 29), (-19, 26), (-19, -26)])], x, y, 1, r)); p.form(polys=[q], ang=60 + r, gap=1.5, bend=.7, puff=.28, dark=-.08); p.cut(m([(-15, -25), (0, -25.4), (15, -25)]), .7); p.cut(m([(-15, 25), (0, 25.4), (15, 25)]), .7); p.cut(m([(-15.4, -24), (-15.8, 0), (-15.4, 24)]), .7); p.cut(m([(15.4, -24), (15.8, 0), (15.4, 24)]), .7)
        if s == 'star': p.form(polys=[star(x, y, 13, 5, .44)], ang=60, gap=1.1, puff=.9, dark=.14)
        elif s == 'moon': p.form([(a - 5, b - 8) + tuple(c) for a, b, *c in m([(3, -12, 1), (-6, -9), (-9, 1), (-4, 10), (6, 11, 1), (0, 5), (-2, -3)])], ang=50, gap=1.1, puff=.9, dark=.14)
        else: p.form([(a + 6, b - 8) + tuple(c) for a, b, *c in m([(0, -13, 1), (6, -3), (7, 4), (0, 10), (-7, 4), (-6, -3)])], ang=50, gap=1.1, puff=.95, dark=.14)
    for x, y, r in ((14, 14, 4), (86, 12, 4.6), (50, 5.6, 2.8), (94, 74, 2.6), (6, 76, 2.8)): white_star(p, x, y, r, 4, .3)
def draconic(p):
    # a dragon's egg that opens, and an eye looks out
    E = sym([(50, 3), (64, 8), (76, 24), (83, 45), (82, 66), (72, 84), (50, 92)]); p.form([(6, 88, 1), (24, 80), (50, 78), (78, 80), (95, 89, 1), (74, 97), (48, 99), (24, 96)], ang=88, gap=1.3, puff=.8, dark=.14); p.form(E, ang=80, gap=1.4, bend=1, puff=.9)
    inside = fill([curve(E)]) > .5; keep = [q.copy() for q in (p.tone, p.phase, p.body, p.black, p.white)]
    for j in range(10):
        for i in range(-5, 6): x, y = 50 + i * 9 + (j % 2) * 4.5, 10 + j * 8.6; k = 4.6; p.form([(x - k, y - 4, 1), (x, y - 6), (x + k, y - 4, 1), (x + k * .7, y + 2), (x, y + 6, 1), (x - k * .7, y + 2)], ang=74, gap=1.2, bend=1, puff=.75, halo=.3, shadow=.35, dark=.0 + max(0, (x - 50) / 200) + max(0, (y - 50) / 220)) if fill([ring(x, y, 1)])[inside].sum() > 100 else None
    for n, old in zip(('tone', 'phase', 'body', 'black', 'white'), keep): v = getattr(p, n); v[~inside] = old[~inside]
    d = cv2.distanceTransform(inside.astype(np.uint8), cv2.DIST_L2, 5) / R; p.black[inside & (d < .8)] = 1; p.white[inside & (d < .8)] = 0
    q = [(24, 47, 1), (33, 41, 1), (39, 44, 1), (48, 37, 1), (58, 42, 1), (66, 38, 1), (77, 46, 1), (68, 53, 1), (60, 51, 1), (51, 58, 1), (41, 53, 1), (33, 55, 1)]; p.solid(polys=[grow(np.array([v[:2] for v in q], float), .5)], ink=0); p.solid(q); eye(p, 50.6, 47.6, .43, slit=True, lids=False)
def wild(p):
    # a whirl that throws out stars
    t = np.linspace(0, 1, 60); a = t * 2 * PI * 2.6 + .6; r = 3 + t * 40; q = [(50 + np.cos(u) * v, 50 + np.sin(u) * v) for u, v in zip(a, r)][::3]; p.form(polys=[ribbon(q, 3, .4, 11)], flow=(q, 90), gap=1.15, bend=.6, puff=.95)
    for i, (x, y, r, n) in enumerate(((12, 20, 7, 5), (87, 14, 8, 5), (93, 62, 5, 4), (82, 90, 7, 5), (14, 86, 6, 4), (47, 4.6, 3.6, 4), (4.6, 54, 3.6, 4), (56, 95, 3.4, 4))): p.form(polys=[star(x, y, r, n, .42, i * 17)], ang=60, gap=1.0, puff=.9, dark=.04)
def archfey(p):
    # a butterfly with eyes on its wings
    for s in (1, -1):
        f = side_(s)
        p.form(f([(52, 54, 1), (60, 56), (72, 57), (84, 64), (87, 76), (80, 88), (72, 86), (68, 95), (60, 88), (54, 74)]), ang=90 + s * 30, gap=1.35, puff=.7, folds=[(f([(52, 56), (62, 66), (74, 78)]), 1.4, -1.6), (f([(52, 58), (58, 72), (64, 88)]), 1.4, -1.6)])
        p.form(f([(52, 48, 1), (55, 34), (64, 18), (78, 7), (91, 6), (97, 16), (94, 32), (86, 46), (74, 54), (60, 56)]), ang=90 + s * 50, gap=1.4, puff=.7, folds=[(f([(53, 48), (66, 34), (86, 14)]), 1.4, -1.8), (f([(53, 50), (70, 44), (92, 30)]), 1.4, -1.8), (f([(53, 46), (60, 30), (74, 12)]), 1.4, -1.6)])
        for x, y, r in ((82, 24, 8.6), (73, 72, 6)): X = 50 + s * (x - 50); p.form(polys=[ring(X, y, r)], ang=60, gap=1, puff=.7, dark=.1); p.solid(polys=[ring(X, y, r * .62)]); p.solid(polys=[ring(X - r * .2, y - r * .24, r * .22)], ink=0)
        for x, y in ((93, 14), (92, 24), (88, 36), (80, 46), (82, 82)): p.form(polys=[ring(50 + s * (x - 50), y, 1.5)], ang=30, gap=.8, puff=1, halo=.3, shadow=0)
        p.cut(f([(51, 32), (55, 20), (62, 11), (66, 11), (65, 14)]), 1.2, mid=1.1, w1=1.6, inside=False)
    p.form(sym([(50, 28), (53.4, 31), (53, 36), (55, 42), (54, 50), (54.6, 60), (53, 74), (50, 86, 1)]), ang=88, gap=1.0, bend=1.1, puff=1.05, dark=.1)
def fiend(p):
    fit(.88, 0, 2)
    for s in (1, -1): f = side_(s); q = f([(60, 28), (74, 16), (89, 22), (95, 40), (88, 57), (75, 57), (72, 46), (79, 40)]); p.form(polys=[ribbon(q, 15, 1, 11)], flow=(q, 40), gap=1.0, bend=.5, puff=1.05)
    skull(p, 50, 46, 1.0); flame(p, 50, 14, .5, 0, core=False)
    for s in (1, -1): p.solid(polys=[ring(50 + s * 12, 48, 1.7)], ink=0)
def oldone(p):
    # an octopus from the deep
    for s in (1, -1):
        for P, w in (([(56, 52), (72, 58), (86, 52), (94, 40), (90, 29), (83, 31), (84, 37)], 9), ([(58, 58), (76, 68), (92, 64), (97, 74), (91, 82), (85, 78)], 9), ([(56, 60), (68, 76), (82, 82), (84, 93), (75, 96), (73, 89)], 9), ([(53, 60), (58, 78), (56, 90), (63, 98), (68, 95)], 8.4)): q = side_(s)(P); p.form(polys=[ribbon(q, w, .8, w * .72)], flow=(q, 34), gap=1.05, bend=.6, puff=1.05)
    p.form(sym([(50, 2), (64, 5), (75, 16), (77, 30), (71, 42), (66, 50), (64, 60), (56, 66), (50, 66)]), ang=80, gap=1.45, bend=1, puff=.95, dark=.02, folds=[([(34, 40), (40, 36), (47, 41)], 2, 1.8), ([(66, 40), (60, 36), (53, 41)], 2, 1.8)])
    for s in (1, -1): X = lambda x: 50 + s * (x - 50); p.form(polys=[ring(X(61.4), 46, 6, 5.2)], ang=60, gap=1, puff=.7, dark=-.16); p.solid([(X(57), 46, 1), (X(61.4), 43.6), (X(66), 46, 1), (X(61.4), 48.4)]); p.cut([(X(53), 41), (X(60), 37.6), (X(69), 40)], 1.8)
    for x, y, r in ((40, 16, 2.6), (50, 12, 1.8), (60, 20, 2.4), (45, 25, 1.8), (64, 29, 1.6), (36, 27, 1.8)): p.form(polys=[ring(x, y, r)], ang=40, gap=.85, puff=.9, dark=.1, halo=.3, shadow=.1)
def runes(p, x, y, r, n=12, w=1.3):
    S = (((-2, -3), (-2, 3), (2, 0)), ((2, -3), (-1.6, 0), (2, 3)), ((0, -3.4), (0, 3.4)), ((-2, 3), (0, -3), (2, 3)), ((-2, -2), (2, 2)), ((-2, 0), (0, -3), (2, 0), (0, 3)))
    for i in range(n): a = i * 360 / n; q = move([tuple(v) for v in S[i % len(S)]], x + np.cos(np.radians(a - 90)) * r, y + np.sin(np.radians(a - 90)) * r, .95, a); p.cut([v + (1,) for v in q], w, mid=w, w1=w * .6, inside=False)
def abjuration(p):
    # a shield inside a circle of signs
    p.form(polys=[ring(50, 50, 48.4)], holes=[ring(50, 50, 44.6)], ang=50, gap=1.05, puff=1.1); p.form(polys=[ring(50, 50, 36)], holes=[ring(50, 50, 33.6)], ang=50, gap=1.05, puff=1.1); runes(p, 50, 50, 40.4, 18); shield(p, 50, 50, .74, dark=-.04); p.form(polys=[ring(50, 47, 8.4)], holes=[ring(50, 47, 5)], ang=50, gap=1, puff=1); p.solid(polys=[ring(50, 47, 2.4)])
def conjuration(p):
    # a gate of stone with a whirl inside
    p.solid([(27, 90, 1), (27, 44), (34, 29), (50, 22), (66, 29), (73, 44), (73, 90, 1)]); t = np.linspace(0, 1, 40); a = t * 2 * PI * 2.2 + 1; r = 1.5 + t * 20; q = [(50 + np.cos(u) * v, 58 + np.sin(u) * v * 1.35) for u, v in zip(a, r)][::2]; c = ribbon(q, .6, .4, 5.6); p.solid(polys=[c], ink=0)
    for x, y, r in ((34, 40, 2.4), (66, 80, 2.6), (62, 36, 1.8), (35, 82, 1.8)): p.solid(polys=[star(x, y, r, 4, .3)], ink=0)
    for i in range(9):
        a0, a1 = np.radians(180 + i * 20 + .7), np.radians(180 + i * 20 + 19.3); P = [(50 + np.cos(u) * r, 46 + np.sin(u) * r * 1.02) for u, r in ((a0, 24), (a0, 39), ((a0 + a1) / 2, 40.4), (a1, 39), (a1, 24), ((a0 + a1) / 2, 23.6))]; P = [P[0] + (1,), P[1] + (1,), P[2], P[3] + (1,), P[4] + (1,), P[5]]; p.form(P, ang=60 + i * 12, gap=1.2, puff=.8, dark=.03 * (i % 3))
    for s in (1, -1):
        for i in range(4): y = 47.4 + i * 11; f = side_(s); p.form(f([(74, y, 1), (81, y - .6), (89, y, 1), (89.6, y + 5), (89, y + 10, 1), (81, y + 10.4), (74, y + 10, 1), (73.6, y + 5)]), ang=66, gap=1.25, puff=.8, dark=.04 * ((i + (s > 0)) % 3))
    p.form([(4, 91, 1), (50, 89.6), (96, 91, 1), (98, 98, 1), (50, 99), (2, 98, 1)], ang=88, gap=1.2, puff=.7, dark=.08); p.form(polys=[star(50, 3.6 + 9, 7, 5, .44)], ang=60, gap=1, puff=.9, dark=-.05)
def divination(p):
    # a crystal ball that looks back
    p.form([(26, 78, 1), (38, 82), (50, 83), (62, 82), (74, 78, 1), (78, 88), (86, 98, 1), (50, 99), (14, 98, 1), (22, 88)], ang=86, gap=1.25, puff=.85, dark=.08, folds=[([(18, 93), (50, 95), (82, 93)], 1.4, -1.8)]); p.form(polys=[ring(50, 46, 39)], ang=74, gap=1.55, bend=1.0, puff=.95, dark=-.06)
    eye(p, 50, 47, .86); p.cut([(20, 40), (24, 26), (36, 15)], 2.2, ink=0); p.form([(25, 75, 1), (37, 80.6), (50, 82), (63, 80.6), (75, 75, 1), (76, 82, 1), (50, 88.4), (24, 82, 1)], ang=6, gap=1.1, puff=.95, dark=.04)
def enchantment(p):
    # a watch that swings, with a spiral on it
    q = [(18, 4), (26, 14), (40, 14), (52, 20), (56, 30)]; c = curve(q, False); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c, axis=0).T))])
    for i in range(10): d = i / 9.4 * L[-1]; j = np.searchsorted(L, d); j = min(max(j, 1), len(c) - 1); v = c[j] - c[j - 1]; g = np.degrees(np.arctan2(v[1], v[0])); e = np.array(move([tuple(u) for u in ring(0, 0, 3.8, 2.6 if i % 2 else 1.4)], *c[j], 1, g)); p.form(polys=[e], ang=g + 40, gap=.95, puff=1, halo=.3)
    p.form([(52, 29), (57, 27), (62, 29.6), (61, 35), (55, 36), (51.6, 33.4)], ang=30, gap=1, puff=1); p.form(polys=[ring(57, 64, 33.4)], ang=50, gap=1.3, puff=.9, dark=.06); p.form(polys=[ring(57, 64, 28)], ang=80, gap=1.6, bend=.8, puff=.4, dark=-.14, halo=0, shadow=0, line=.9)
    t = np.linspace(0, 1, 90); a = t * 2 * PI * 3.4; r = .6 + t * 24; p.solid(polys=[ribbon([(57 + np.cos(u) * v, 64 + np.sin(u) * v) for u, v in zip(a, r)][::2], .8, .3, 3.6)])
    for x, y, r in ((12, 44, 4.4), (12, 82, 3.6), (84, 18, 4.6), (22, 62, 2.4)): white_star(p, x, y, r, 4, .3)
def evocation(p):
    # a ball of fire that flies
    m = lambda P: move(P, 34, 66, 1.0, 45)
    p.form(m([(0, 27), (-14, 24), (-24, 13), (-27, -2), (-23, -18), (-26, -34), (-20, -50, 1), (-16, -38), (-11, -34), (-12, -52), (-4, -74, 1), (0, -54), (5, -42), (9, -50), (14, -66, 1), (16, -46), (15, -34), (20, -40), (24, -48, 1), (24, -28), (26, -10), (25, 10), (14, 24)]), ang=45 + 78, gap=1.45, bend=1.05, puff=.95, folds=[(m([(-14, 10), (-14, -14), (-18, -38)]), 2, -2), (m([(-2, 4), (-4, -28), (-4, -62)]), 2.2, -2.4), (m([(12, 6), (10, -20), (14, -52)]), 2.2, -2.2), (m([(20, 0), (19, -18), (23, -38)]), 1.7, -1.6)])
    p.form(polys=[np.array(move([tuple(v) for v in ring(0, 0, 17)], *m([(0, 7)])[0][:2]))], ang=70, gap=1.3, puff=.95, dark=-.08); 
    for a, b, r in ((-5, 3, 3.6), (6, 10, 2.6), (3, -2, 2)): x, y = m([(a, b)])[0][:2]; p.form(polys=[ring(x, y, r)], ang=220, gap=.9, puff=-.7, dark=.1, halo=0, shadow=0)
    for x, y, r in ((92, 62, 3.4), (95, 28, 2.6), (54, 16, 3.4), (34, 10, 2.6), (10, 34, 2.6), (72, 78, 2.4), (14, 14, 2)): white_star(p, x, y, r, 4, .3)
def illusion(p):
    # a hand mirror that shows a stranger
    fit(.96)
    p.form(polys=[ribbon([(33, 68), (24, 82), (15, 96)], 7, 8, 6.4)], flow=([(33, 68), (24, 82), (15, 96)], 26), gap=1, bend=.7, puff=1); p.form(polys=[ring(14.4, 96, 4)], ang=30, gap=1, puff=1); p.form(polys=[np.array(move([tuple(v) for v in ring(0, 0, 33, 40)], 56, 40, 1, 28))], ang=50, gap=1.3, puff=.95, dark=.04); G = np.array(move([tuple(v) for v in ring(0, 0, 26, 33)], 56, 40, 1, 28)); p.form(polys=[G], ang=130, gap=1.7, puff=.25, dark=-.2, halo=0, shadow=0, line=.9)
    mask(p, 56, 40, .72, 12, True); half = (fill([G]) > .5) & (X * .22 + Y * 0 > 0) & ((X - 56) * np.cos(np.radians(12)) + (Y - 40) * np.sin(np.radians(12)) > 0); b, w = p.black.copy(), p.white.copy(); k = p.ink_now() & half; m = fill([curve(move(sym([(0, -26), (13, -29), (27, -33, 1), (28, -14), (25, 4), (16, 20), (0, 31)], 0), 56, 40, .72, 12))]) > .5; p.black[half & m] = 1; p.white[half & m] = 0; p.white[half & m & k] = 1; p.black[half & m & k] = 0
    for x, y, r in ((12, 20, 5), (92, 88, 5), (10, 56, 3.4), (76, 94, 3)): white_star(p, x, y, r, 4, .3)
def necromancy(p):
    fit(.92)
    for s in (1, -1):
        A, B = (50 - s * 38, 58), (50 + s * 38, 94); p.form(polys=[ribbon([A, (50, 76), B], 7, 7, 5.4), *[ring(e[0] + dx, e[1] + dy, 5) for e, L in ((A, ((-s * 1, -4), (-s * 4.6, 2.4))), (B, ((s * 1, 4), (s * 4.6, -2.4)))) for dx, dy in L]], ang=90 + s * 30, gap=1.15, puff=1)
    skull(p, 50, 38, 1.08); 
    for s in (1, -1): p.form(polys=[ring(50 + s * 13, 40, 2.6)], ang=30, gap=.8, puff=1, dark=-.2, halo=0, shadow=0)
def transmutation(p):
    bottle(p, 50, 56, 1.12)
    for s in (1, -1): f = side_(s) if s > 0 else (lambda P: [(100 - a[0], 100 - a[1]) + tuple(a[2:]) for a in P]); q = f([(70, 9), (84, 18), (93, 34), (94, 50)]); p.form(polys=[ribbon(q, 1, 4.4, 4)], flow=(q, 18), gap=1, bend=.6, puff=1); p.form(f([(87, 49, 1), (94, 51), (101, 48.4, 1), (94.4, 62, 1)]), ang=40, gap=1, puff=.9)
    for x, y, r in ((22, 22, 5), (80, 80, 0.1), (14, 40, 0.1), (32, 8, 3)): white_star(p, x, y, r, 4, .3) if r > 1 else None
ICONS.update({f'sub-{f.__name__}': f for f in (hunter, beastmaster, thief, assassin, trickster, draconic, wild, archfey, fiend, oldone, abjuration, conjuration, divination, enchantment, evocation, illusion, necromancy, transmutation)})
