"""Not used any more: the folder "flat" draws these pictures now, as flat pixel art.

The things on the ground, the golden things, their medal, and the golden door of the pixel edition. "THINGS" and "GOLDS" name the colours of the forms in the order in which they are drawn."""
import cast, sys
from cast import E, I, ramp, np, cv2
from motifs import *
import motifs
I.RAMP.update({k: v for k, v in cast.RAMP.items()})
pt = lambda *a: list(a)
# ---- The things on the ground ----
def bone(p):
    p.form(polys=[ribbon([(26, 74), (50, 50), (74, 26)], 13, 13, 9), *[ring(x, y, 10.5) for x, y in ((20, 70), (31, 81), (69, 19), (80, 30))]], puff=.9)
def tome(p):
    p.form([(19, 86, 1), (31, 80, 1), (86, 73, 1), (87, 82, 1), (34, 93, 1)], puff=.3, dark=-.1); p.cut([(33, 88), (60, 83), (86, 78)], 1.3); p.form([(15, 18, 1), (28, 11, 1), (32, 85, 1), (19, 91, 1)], puff=.8, dark=.12)
    p.form([(27, 11, 1), (81, 6, 1), (87, 75, 1), (32, 84, 1)], puff=.3); p.form(polys=[star(57, 44, 19, 4, .36)], puff=.7)
    for x, y in ((34, 18), (75, 14), (80, 68), (38, 76)): p.form(polys=[ring(x, y, 4.4)], puff=1)
def phial(p): fit(.92); sys.modules['paths2'].bottle(p, 50, 55, 1.25)
def longbow(p):
    q = [(24, 6), (46, 12), (70, 30), (82, 52), (88, 76), (94, 92)]; p.cut([(24, 7), (58, 50), (93, 91)], 1.6, w1=1.6, mid=1.6, inside=False); p.form(polys=[ribbon(q, 3, 3, 8.6)], puff=1); p.form(polys=[ribbon([(66, 26), (74, 36), (79, 46)], 11, 11)], puff=1)
    p.form(polys=[ribbon([(12, 88), (46, 54), (80, 20)], 3, 3)], puff=1); p.form([(90, 10, 1), (84, 28, 1), (79, 21), (72, 16, 1)], puff=.8)
    for d in (0, 8): p.form([(12 + d, 90 - d, 1), (4 + d, 88 - d), (4 + d, 78 - d, 1), (13 + d, 80 - d)], puff=.8); p.form([(12 + d, 90 - d, 1), (14 + d, 97 - d), (24 + d, 97 - d, 1), (22 + d, 88 - d)], puff=.8)
def twig(p):
    p.form(polys=[ribbon([(12, 92), (38, 66), (56, 44), (84, 14)], 8, 2.4), ribbon([(40, 64), (62, 62), (80, 54)], 5, 1.8), ribbon([(54, 47), (48, 30), (50, 16)], 4.6, 1.6)], puff=1)
    for x, y, k, r in ((84, 16, 1, 44), (72, 28, .9, 100), (66, 34, .9, -4), (80, 54, .95, 74), (66, 62, .8, 136), (50, 18, .95, 4), (50, 30, .8, -58), (34, 70, .8, -40), (30, 74, .7, 130)): leaf(p, x, y, k, r)
def loaf(p):
    p.form([(8, 62), (14, 44), (32, 32), (56, 28), (78, 34), (92, 50), (92, 66), (80, 76), (50, 80), (20, 76)], puff=.9)
    for x in (28, 46, 64): p.form([(x, 36, 1), (x + 9, 40), (x + 13, 54), (x + 8, 63, 1), (x + 2, 52)], puff=.4, shadow=0, dark=-.1)
def taper(p): fit(.94, 0, 3); p.form([(18, 84), (50, 78), (82, 84), (74, 93), (50, 96), (26, 93)], puff=.7); sys.modules['paths'].candle(p, 50, 86, 1.35); motifs.flame(p, 50, 26, .62)
def chain(p):
    for i, (x, y, r) in enumerate(((16, 84, -45), (32, 68, -45), (48, 52, -45), (64, 36, -45), (80, 20, -45))):
        o, h = (np.array(move([tuple(v) for v in ring(0, 0, a, b)], x, y, 1, r)) for a, b in (((15, 9), (9.4, 3.6)) if i % 2 == 0 else ((14, 4.6), (7, .8)))); p.form(polys=[o], holes=[h], puff=1.1)
def chalk(p):
    p.form([(16, 66, 1), (62, 22), (70, 20), (76, 28), (32, 78, 1), (22, 78)], puff=.9); p.form([(62, 22), (70, 20), (76, 28), (70, 34), (62, 30)], puff=.4, dark=-.1)
    p.form([(46, 84, 1), (74, 66), (80, 66), (82, 74), (56, 94, 1), (48, 92)], puff=.9)
    for x, y, r in ((14, 84, 3), (26, 90, 2.4), (36, 88, 3), (86, 88, 2.4)): p.form(polys=[ring(x, y, r)], puff=1)
def mantle(p):
    p.form([(38, 16), (50, 10), (62, 16), (74, 34), (84, 62), (92, 90, 1), (76, 87), (64, 94, 1), (50, 88), (36, 94, 1), (24, 87), (8, 90, 1), (16, 62), (26, 34)], puff=.9, folds=[([(34, 34), (26, 62), (24, 86)], 2.6, -3), ([(44, 40), (42, 66), (40, 90)], 2.4, -3), ([(58, 40), (60, 66), (62, 90)], 2.4, -3), ([(68, 34), (74, 62), (78, 86)], 2.6, -3)])
    p.form([(34, 20), (42, 8), (50, 5), (58, 8), (66, 20), (64, 34), (50, 42), (36, 34)], puff=.9); p.solid([(42, 18), (50, 12), (58, 18), (57, 29), (50, 34), (43, 29)]); p.form(polys=[ring(50, 41, 4.6)], puff=1)
def coins(p):
    for x, y, r in ((66, 40, 28), (40, 60, 34)): p.form(polys=[ring(x + 3, y + 3, r)], puff=.3, dark=.3); p.form(polys=[ring(x, y, r)], puff=.4); p.form(polys=[ring(x, y, r - 6)], puff=.2, dark=.08, shadow=0)
    p.form([(24, 72, 1), (21, 50, 1), (32, 60), (40, 44, 1), (48, 60), (59, 50, 1), (56, 72, 1)], puff=.5, dark=-.12)
def crystal(p):
    fit(.94, 0, 2)
    for P, d in (([(14, 90, 1), (6, 62, 1), (16, 46, 1), (28, 56, 1), (32, 90, 1)], .08), ([(66, 90, 1), (72, 48, 1), (86, 38, 1), (94, 54, 1), (86, 90, 1)], .16), ([(30, 92, 1), (32, 30, 1), (50, 4, 1), (68, 28, 1), (70, 92, 1)], 0)):
        p.form(P, puff=.16, dark=d - .06); a, b, c = P[1], P[2], P[3]; m = (b[0] + (P[0][0] + P[-1][0]) / 2) / 2; p.form([(m, P[0][1], 1), (m + 1, (a[1] + c[1]) / 2 + 3, 1), (b[0], b[1], 1), (c[0], c[1], 1), P[-1]], puff=.16, dark=d + .28, shadow=0); p.form([(a[0], a[1], 1), (b[0], b[1], 1), (m + 1, (a[1] + c[1]) / 2 + 3, 1)], puff=.1, dark=d - .28, shadow=0)
    p.form([(6, 92), (24, 84), (50, 86), (78, 84), (96, 92), (74, 98), (28, 98)], puff=.6)
def drum(p):
    p.form([(14, 34, 1), (86, 34, 1), (82, 82), (50, 92), (18, 82)], puff=.8)
    for a, b in ((16, 30), (30, 44), (44, 57), (57, 70), (70, 84)): m = (a + b) / 2; p.cut([(a, 40), (m, 84 - abs(m - 50) * .16)], 1.7, w1=1.7, mid=1.7, ink=0); p.cut([(m, 84 - abs(m - 50) * .16), (b, 40)], 1.7, w1=1.7, mid=1.7, ink=0)
    p.form([(16, 74), (50, 86), (84, 74), (83, 83), (50, 95), (17, 83)], puff=.8); p.form(polys=[ring(50, 32, 38, 15)], puff=.5); p.form(polys=[ring(50, 30, 32, 10.6)], puff=.3, shadow=0)
    p.form(polys=[ribbon([(36, 34), (66, 18), (92, 4)], 4, 5)], puff=1); p.form(polys=[ring(36, 33, 6, 5)], puff=1)
def plume(p): fit(.96); motifs_quill(p, 34, 86, 1.36, 24)
def motifs_quill(p, *a): sys.modules['paths'].quill(p, *a)
def pennant(p):
    p.form(polys=[ribbon([(20, 96), (20, 50), (20, 8)], 6, 6)], puff=1); p.form(polys=[ring(20, 7, 5.6)], puff=1); p.form([(24, 14, 1), (44, 10), (64, 18), (94, 12, 1), (82, 34, 1), (94, 58, 1), (66, 58), (44, 52), (24, 56, 1)], puff=.6, folds=[([(42, 10), (45, 30), (42, 52)], 4, -4, 1), ([(66, 18), (69, 38), (66, 58)], 4, -4, 1)]); p.form(polys=[star(50, 34, 13, 8, .55)], puff=.8)
def flute(p):
    p.form(polys=[ribbon([(10, 82), (48, 48), (88, 12)], 12, 14)], puff=1.1); p.form(polys=[ribbon([(18, 75), (23, 70)], 15, 15)], puff=1); p.form(polys=[ribbon([(72, 27), (77, 22)], 16, 16)], puff=1)
    for t in (.28, .38, .48, .58): x, y = 10 + 78 * t, 82 - 70 * t; p.solid(polys=[ring(x - .6, y - 1, 3)])
    q = [(16, 80), (10, 94), (24, 97), (32, 90)]; p.form(polys=[ribbon(q, 2.6, 2)], puff=1)
def lens(p):
    p.form(polys=[ribbon([(60, 60), (76, 76), (90, 91)], 9, 11)], puff=1.1); p.form(polys=[ribbon([(56, 56), (63, 63)], 8, 8)], puff=1); p.form(polys=[ring(38, 38, 32)], puff=.7); p.form(polys=[ring(38, 38, 24.6)], puff=.3, dark=-.12); p.cut([(24, 40), (27, 28), (38, 22)], 4.6, ink=0)
def mallet(p):
    p.form(polys=[ribbon([(24, 94), (44, 60), (62, 30)], 8, 7)], puff=1.1); p.form(polys=[ribbon([(25, 92), (32, 80)], 10, 10)], puff=1); m = lambda P: move(P, 64, 28, 1, 30); p.form(m([(-32, -13, 1), (30, -13, 1), (34, 0), (30, 13, 1), (-32, 13, 1), (-35, 0)]), puff=.7)
    for x in (-24, 20): p.form(m([(x, -15, 1), (x + 7, -15, 1), (x + 7, 15, 1), (x, 15, 1)]), puff=.7)
def handbell(p):
    p.form([(43, 6), (50, 3), (57, 6), (57, 30, 1), (43, 30, 1)], puff=1); p.form(polys=[ring(50, 84, 8)], puff=1); p.form([(36, 32), (50, 27), (64, 32), (70, 56), (84, 78, 1), (50, 86), (16, 78, 1), (30, 56)], puff=.95); p.form([(14, 74, 1), (50, 82), (86, 74, 1), (87, 82, 1), (50, 90), (13, 82, 1)], puff=.8)
def posy(p):
    for a, b, c in ((50, 26, 0), (34, 34, 0), (66, 34, 0), (24, 48, 0), (76, 48, 0)): p.form(polys=[ribbon([(50, 88), ((50 + a) / 2 + (a - 50) * .1, 64), (a, b)], 2.8, 2)], puff=1)
    for x, y, r in ((42, 60, -34), (58, 60, 34), (36, 70, -60), (64, 70, 60), (50, 50, 4)): leaf(p, x, y, .74, r)
    for i, (x, y) in enumerate(((50, 18), (30, 28), (70, 28), (18, 46), (82, 46))):
        for k in range(5): a = k * 1.2566 - 1.57; p.form(polys=[ring(x + np.cos(a) * 6.4, y + np.sin(a) * 6.4, 5)], puff=.8, halo=.2)
        p.form(polys=[ring(x, y, 4)], puff=1)
    p.form([(40, 76, 1), (60, 76, 1), (60, 84, 1), (40, 84, 1)], puff=.8)
def dirk(p): motifs.sword(p, 32, 72, 1.5, 45, 52, 11, 10)
def lamp(p):
    p.form(polys=[ribbon([(30, 26), (36, 8), (50, 3), (64, 8), (70, 26)], 4, 4)], puff=1); p.form([(24, 28, 1), (36, 16), (50, 12), (64, 16), (76, 28, 1)], puff=.8); p.form([(26, 30, 1), (74, 30, 1), (76, 80, 1), (24, 80, 1)], puff=.3, dark=-.1); motifs.flame(p, 50, 62, .72)
    for x in (27, 73): p.form([(x - 4, 28, 1), (x + 4, 28, 1), (x + 4, 82, 1), (x - 4, 82, 1)], puff=.9)
    p.form([(18, 80, 1), (82, 80, 1), (86, 92, 1), (14, 92, 1)], puff=.7)
def visor(p): fit(.98); sys.modules['paths'].mask(p, 50, 50, 1.45, -8, True)
def net(p):
    p.form(polys=[ribbon([(60, 62), (76, 78), (92, 95)], 6, 7)], puff=1); O = curve([(14, 30), (30, 10), (54, 8), (70, 24), (68, 46), (56, 64), (40, 82), (24, 88), (16, 76), (12, 52)]); p.form(polys=[O], puff=.4, dark=.05)
    for i in range(-3, 9): p.cut([(i * 11 - 6, 94), (i * 11 + 46, 4)], 1.5, w1=1.5, mid=1.5); p.cut([(i * 11 - 10, 4), (i * 11 + 42, 94)], 1.5, w1=1.5, mid=1.5)
    e = [(12, 34), (28, 12), (52, 8), (70, 24), (68, 48), (52, 62), (30, 58), (14, 46)]; q = curve(e); p.form(polys=[q], holes=[50 + (q - 50) * 1.0 if False else q.mean(0) + (q - q.mean(0)) * .82], puff=1.1)
def rope(p):
    for r in (40, 29, 18): p.form(polys=[ring(50, 54, r, r * .84)], holes=[ring(50, 54, r - 9, (r - 9) * .84)], puff=1.1); [p.cut([(50 + np.cos(a) * (r - .8), 54 + np.sin(a) * (r - .8) * .84), (50 + np.cos(a + .16) * (r - 8.4), 54 + np.sin(a + .16) * (r - 8.4) * .84)], 1.5) for a in np.arange(0, 6.2, 9 / r)]
    p.form(polys=[ribbon([(76, 78), (88, 88), (96, 80), (93, 68)], 8, 8)], puff=1.1)
def scroll(p):
    p.form([(22, 20, 1), (76, 16, 1), (80, 50), (76, 82, 1), (24, 84, 1), (20, 50)], puff=.3)
    for y in (18, 84): p.form(polys=[ribbon([(12, y + 1), (50, y), (88, y - 1)], 13, 13)], puff=1); [p.form(polys=[ring(x, y + (1 if x < 50 else -1), 4, 7)], puff=1) for x in (12, 88)]
    for i in range(5): y = 34 + i * 9; p.cut([(30, y), (50, y - .6), ((70, 64, 70, 58, 50)[i], y - 1)], 2.4, mid=2.2)
    p.form(polys=[ring(66, 70, 7)], puff=.8)
def pouch(p):
    p.form([(36, 32), (50, 28), (64, 32), (78, 52), (82, 74), (70, 90), (50, 94), (30, 90), (18, 74), (22, 52)], puff=.9, folds=[([(42, 36), (36, 54), (34, 80)], 2.4, -2.6), ([(58, 36), (64, 54), (66, 80)], 2.4, -2.6)]); p.form([(32, 14), (42, 20), (50, 12), (58, 20), (68, 14), (62, 32), (38, 32)], puff=.8); p.form(polys=[ribbon([(35, 33), (50, 37), (65, 33)], 6, 6)], puff=1); leaf(p, 50, 80, 1.05, -26); leaf(p, 52, 80, 1.05, 30)
    for x, y in ((10, 92), (90, 90), (84, 96), (18, 97)): p.form(polys=[ring(x, y, 4, 3)], puff=1)
def buckler(p):
    p.form(polys=[ring(50, 50, 43)], puff=.5); p.form(polys=[ring(50, 50, 35)], puff=.6)
    for a in range(4): t = np.radians(a * 90 + 45); p.form(polys=[ribbon([(50 + np.cos(t) * 10, 50 + np.sin(t) * 10), (50 + np.cos(t) * 36, 50 + np.sin(t) * 36)], 7, 9)], puff=.7)
    p.form(polys=[ring(50, 50, 13)], puff=1); [p.form(polys=[ring(50 + np.cos(a) * 39, 50 + np.sin(a) * 39, 2.8)], puff=1) for a in np.arange(0, 6.2, np.pi / 4)]
def deadhead(p): fit(.98); motifs.skull(p, 50, 44, 1.26)
def spear(p):
    p.form(polys=[ribbon([(8, 94), (40, 62), (72, 30)], 5.4, 5.4)], puff=1.1); p.form([(94, 5, 1), (88, 30), (76, 38), (68, 34), (64, 26), (72, 13)], puff=.6, folds=[([(68, 32), (82, 18), (94, 5)], 1.8, 2.6, 1)]); p.form(polys=[ribbon([(62, 40), (70, 32)], 9, 9)], puff=1)
    for d in (0, 5): p.form([(60 - d, 42 + d, 1), (68 - d, 50 + d), (64 - d, 62 + d, 1), (56 - d, 48 + d)], puff=.8)
def staff(p):
    p.form(polys=[ribbon([(16, 96), (36, 66), (54, 38), (60, 28)], 6, 7)], puff=1.1); p.form(polys=[ribbon([(58, 34), (48, 20), (56, 6), (70, 3)], 6, 2.6), ribbon([(58, 34), (74, 34), (84, 22), (82, 10)], 6, 2.6)], puff=1.1); p.form(polys=[ring(68, 19, 10.5)], puff=.9, dark=-.08); p.form(polys=[ribbon([(38, 62), (44, 53)], 9.4, 9.4)], puff=1)
def boulder(p):
    p.form([(8, 78, 1), (12, 50, 1), (30, 28, 1), (56, 20, 1), (80, 34, 1), (93, 60, 1), (90, 82, 1), (60, 92, 1), (24, 90, 1)], puff=.3, dark=.06); p.form([(12, 50, 1), (30, 28, 1), (56, 20, 1), (60, 42, 1), (34, 52, 1)], puff=.2, dark=-.18, shadow=0); p.form([(60, 42, 1), (56, 20, 1), (80, 34, 1), (93, 60, 1), (70, 62, 1)], puff=.2, dark=.10, shadow=0); p.form([(34, 52, 1), (60, 42, 1), (70, 62, 1), (60, 92, 1), (24, 90, 1)], puff=.2, dark=.02, shadow=0)
    p.form([(18, 44), (30, 28), (50, 22), (58, 26), (46, 34), (34, 36), (26, 46)], puff=.7)
def blade(p): motifs.sword(p, 22, 80, 1.12, 45, 84, 9.6, 13)
def brand(p):
    p.form([(43, 48, 1), (57, 48, 1), (54, 97, 1), (46, 97, 1)], puff=1); p.form([(36, 42, 1), (64, 42, 1), (60, 60, 1), (40, 60, 1)], puff=.9); p.form([(37, 48, 1), (63, 48, 1), (62, 53, 1), (38, 53, 1)], puff=.8); motifs.flame(p, 50, 24, .98)
THINGS = dict(bone=(bone, 'c'), book=(tome, 'cRrg', {}), bottle=(phial, 'g', dict(bottle='ipaaeeeee')), bow=(longbow, 'wlasr', {}), branch=(twig, 'w', {}), bread=(loaf, 'ac', {}), candle=(taper, 'g', {}), chain=(chain, 's', {}), chalk=(chalk, 'eeibe', {}), cloak=(mantle, 'nng', {}), coin=(coins, 'ggaggag', {}), crystal=(crystal, 'iii' * 3 + 'x', {}), drum=(drum, 'rggcwl', dict(lite='g')), feather=(plume, 'b', dict(quill='b')), flag=(pennant, 'wgrg', {}), flute=(flute, 'aggr', {}), glass=(lens, 'wggi', {}), hammer=(mallet, 'wlsgg', {}), handbell=(handbell, 'wgsg', {}), herbs=(posy, 'nnnnn' + ('mmmmmy' + 'bbbbby') * 2 + 'mmmmmyl', {}), knife=(dirk, 's', dict(sword='sslgr')), lamp=(lamp, 'dddyddd'.replace('dddy', 'ddy'), {}), mask=(visor, 'e', dict(mask='e')), net=(net, 'wcw', {}), rope=(rope, 'a', {}), scroll=(scroll, 'caaaaaar', {}), seeds=(pouch, 'aar' + 'l', {}), shield=(buckler, 'sbgggggs', {}), skull=(deadhead, 'c', {}), spear=(spear, 'wsgr', {}), staff=(staff, 'hhig', {}), stone=(boulder, 'xxxxM', {}), sword=(blade, 's', {}), torch=(brand, 'wld', {}))
# ---- The golden things ----
def bell(p): fit(.96); p.form(polys=[ring(50, 10, 8)], holes=[ring(50, 10, 3.6)], puff=1); p.form(polys=[ring(50, 86, 9)], puff=1); p.form([(34, 24), (50, 16), (66, 24), (72, 50), (88, 76, 1), (50, 85), (12, 76, 1), (28, 50)], puff=.95); p.form([(10, 72, 1), (50, 81), (90, 72, 1), (91, 81, 1), (50, 90), (9, 81, 1)], puff=.8); p.form([(30, 46, 1), (50, 50), (70, 46, 1), (71, 52, 1), (50, 56), (29, 52, 1)], puff=.7); p.form(polys=[ring(50, 53, 4.4)], puff=1)
def bird(p):
    fit(.96); p.form([(66, 60), (84, 70), (98, 88, 1), (84, 84), (80, 94, 1), (70, 82), (58, 74)], puff=.7, folds=[([(64, 66), (78, 78), (90, 86)], 1.4, -2.4)]); p.form([(16, 34), (22, 20), (36, 16), (48, 24), (56, 38), (72, 52), (76, 68), (62, 82), (42, 82), (28, 70), (22, 54)], puff=.95); p.form([(40, 42), (56, 40), (72, 50), (88, 60, 1), (78, 66), (80, 76, 1), (62, 74), (48, 64)], puff=.8, folds=[([(46, 46), (62, 56), (82, 62)], 1.6, -2.6), ([(48, 54), (62, 64), (76, 72)], 1.6, -2.6)]); p.form([(18, 28, 1), (2, 34, 1), (17, 40, 1)], puff=.8); p.solid(polys=[ring(28, 29, 4)]); p.solid(polys=[ring(26.6, 27.6, 1.6)], ink=0)
    for x in (42, 54): p.form(polys=[ribbon([(x, 80), (x, 92)], 3.4, 3)], puff=1); p.form(polys=[ribbon([(x - 8, 95), (x, 92), (x + 6, 95)], 3, 3)], puff=1)
def compass(p):
    fit(.98); p.form(polys=[ring(50, 8, 7)], holes=[ring(50, 8, 3)], puff=1); p.form(polys=[ring(50, 54, 42)], puff=.6); p.form(polys=[ring(50, 54, 33)], puff=.2, dark=-.1)
    for a in range(8): t = np.radians(a * 45); p.cut([(50 + np.cos(t) * 31, 54 + np.sin(t) * 31), (50 + np.cos(t) * 25, 54 + np.sin(t) * 25)], 3, w1=2, mid=3)
    m = lambda P: move(P, 50, 54, 1, 38); p.form(m([(0, -28, 1), (6.4, 0, 1), (-6.4, 0, 1)]), puff=.5); p.form(m([(0, 28, 1), (6.4, 0, 1), (-6.4, 0, 1)]), puff=.5); p.form(polys=[ring(50, 54, 4.6)], puff=1)
def cup(p):
    fit(.96)
    for s in (1, -1): q = [(50 + s * 30, 20), (50 + s * 46, 22), (50 + s * 44, 40), (50 + s * 24, 50)]; p.form(polys=[ribbon(q, 5, 5)], puff=1)
    p.form([(44, 56, 1), (56, 56, 1), (55, 78, 1), (45, 78, 1)], puff=1); p.form([(26, 92, 1), (32, 82), (50, 76), (68, 82), (74, 92, 1), (50, 97)], puff=.8); p.form([(18, 14, 1), (82, 14, 1), (78, 38), (64, 56), (50, 61), (36, 56), (22, 38)], puff=.9); p.form(polys=[ring(50, 14, 32, 7)], puff=.5); p.form(polys=[ring(50, 14.4, 26, 4.4)], puff=.2, dark=.2, shadow=0)
    for x, c in ((32, 0), (50, 0), (68, 0)): p.form(polys=[ring(x, 36 + (x == 50) * 4, 6)], puff=1)
def egg(p):
    fit(.98); p.form(sym([(50, 4), (66, 11), (79, 32), (84, 56), (77, 80), (62, 93), (50, 96)]), puff=.95)
    for y, w in ((32, 27.6), (66, 33)): p.form([(50 - w, y, 1), (50, y + 6), (50 + w, y, 1), (50 + w + 2.4, y + 9, 1), (50, y + 15), (50 - w - 2.4, y + 9, 1)], puff=.7)
    for x, y in ((36, 53), (50, 56), (64, 53)): p.form([(x, y - 7, 1), (x + 5, y, 1), (x, y + 7, 1), (x - 5, y, 1)], puff=.8)
    for x, y in ((40, 22), (60, 22), (50, 19), (38, 86), (50, 88), (62, 86)): p.form(polys=[ring(x, y, 3)], puff=1)
def geye(p): fit(.98, 0, 0); motifs.eye(p, 50, 50, 1.5); p.form([(6, 40, 1), (26, 18), (50, 11), (74, 18), (94, 40, 1), (72, 27), (50, 22), (28, 27)], puff=.8); p.form(polys=[ribbon([(50, 76), (50, 92)], 5, .6), ribbon([(32, 72), (26, 88)], 4, .6), ribbon([(68, 72), (74, 88)], 4, .6)], puff=1)
def fish(p):
    fit(.98); p.form([(68, 48), (84, 28), (98, 20, 1), (92, 48), (98, 76, 1), (84, 68)], puff=.7, folds=[([(70, 48), (94, 30)], 1.4, -2.4, 1), ([(70, 50), (94, 66)], 1.4, -2.4, 1)]); p.form([(36, 30), (50, 12, 1), (66, 22), (64, 36)], puff=.7); p.form([(44, 68), (50, 84, 1), (60, 78), (60, 64)], puff=.7); p.form([(4, 52), (18, 34), (40, 25), (62, 32), (78, 48), (62, 64), (40, 72), (18, 66)], puff=.95); p.form([(4, 52), (18, 34), (28, 30), (33, 48), (28, 68), (18, 66)], puff=.7, dark=-.04)
    for i in range(3):
        for j in range(3): p.cut([(40 + i * 10, 34 + j * 11), (46 + i * 10, 39 + j * 11), (40 + i * 10, 44 + j * 11)], 1.7)
    p.solid(polys=[ring(17, 46, 4.6)]); p.solid(polys=[ring(15.6, 44.6, 1.7)], ink=0); p.cut([(5, 57), (12, 59), (17, 57)], 1.8)
def heart(p): fit(.98); p.form(sym([(50, 28, 1), (58, 14), (74, 8), (90, 18), (94, 38), (84, 60), (66, 80), (50, 94, 1)]), puff=.95); p.form(sym([(50, 40, 1), (57, 28), (70, 24), (80, 32), (79, 46), (68, 62), (50, 80, 1)]), puff=.7); p.cut([(17, 34), (20, 24), (28, 19)], 4, ink=0)
def horn(p):
    fit(.96); q = [(8, 24), (14, 46), (30, 64), (50, 68), (68, 58), (78, 40), (82, 24)]; p.form(polys=[ribbon(q, 5, 30, 16)], puff=.95); p.form(polys=[np.array(move([tuple(v) for v in ring(0, 0, 18, 8)], 82, 22, 1, 14))], puff=.7); p.solid(polys=[np.array(move([tuple(v) for v in ring(0, 0, 13, 5)], 82, 21.6, 1, 14))]); c = curve(q, False)
    for a, w in ((.2, 13), (.5, 19), (.78, 25)): i = int(a * (len(c) - 1)); d = c[i + 3] - c[i - 3]; d /= np.hypot(*d); n = np.array([-d[1], d[0]]); p.form(polys=[ribbon([tuple(c[i] + n * w / 2), tuple(c[i] - n * w / 2)], 6, 6)], puff=1)
    s = [(16, 46), (22, 76), (44, 92), (62, 82), (70, 58)]; p.form(polys=[ribbon(s, 3, 3)], puff=1)
def hourglass(p):
    fit(.96); p.form([(28, 14, 1), (72, 14, 1), (70, 32), (55, 50), (70, 68), (72, 86, 1), (28, 86, 1), (30, 68), (45, 50), (30, 32)], puff=.5, dark=-.1); p.form([(33, 28, 1), (67, 28, 1), (62, 38), (52, 50), (48, 50), (38, 38)], puff=.4, shadow=0); p.form([(30, 84, 1), (38, 74), (50, 68), (62, 74), (70, 84, 1)], puff=.5, shadow=0); p.cut([(50, 48), (50, 70)], 1.8, w1=1.8)
    for x in (20, 80): p.form([(x - 4, 12, 1), (x + 4, 12, 1), (x + 3, 50), (x + 4, 88, 1), (x - 4, 88, 1), (x - 3, 50)], puff=1)
    for y in (4, 86): p.form([(12, y, 1), (88, y, 1), (90, y + 10, 1), (10, y + 10, 1)], puff=.8)
def key(p):
    fit(.98); m = lambda P: move(P, 50, 50, 1, 45); p.form(polys=[np.array(m([tuple(v) for v in np.stack([[(-5.4, -10), (5.4, -10), (5.4, 48), (-5.4, 48)]])[0]]))], puff=1)
    for y in (24, 38): p.form(m([(4, y, 1), (19, y, 1), (19, y + 9, 1), (4, y + 9, 1)]), puff=.8)
    p.form(polys=[ribbon(m([(-9, -10), (9, -10)]), 7, 7)], puff=1)
    for a in (0, 1, 2): t = np.radians(-90 + (a - 1) * 78); x, y = m([(np.cos(t) * 17, -26 + np.sin(t) * 15)])[0]; p.form(polys=[ring(x, y, 13.4)], holes=[ring(x, y, 6.4)], puff=1.1)
    x, y = m([(0, -26)])[0]; p.form(polys=[ring(x, y, 7)], puff=1)
def glamp(p): lamp(p)
def gleaf(p):
    fit(.98); m = lambda P: move(P, 46, 88, 1.0, 14); p.form(m([(0, 2, 1), (-4, -8), (-14, -9), (-24, -17), (-19, -27), (-26, -33), (-32, -45), (-24, -53), (-28, -63), (-26, -74), (-14, -74), (-10, -84), (0, -92), (10, -84), (14, -74), (26, -74), (28, -63), (24, -53), (32, -45), (26, -33), (19, -27), (24, -17), (14, -9), (4, -8)]), puff=.75, folds=[(m([(0, 0), (1, -44), (0, -90)]), 1.8, -3, 1), *[(m([(0, -16 - i * 17), (s * 10, -23 - i * 17), (s * 22, -27 - i * 16)]), 1.5, -2.4) for i in range(4) for s in (1, -1)]]); p.form(polys=[ribbon(m([(0, -4), (-1, 6), (-5, 12)]), 4, 4)], puff=1)
def medal(p):
    p.form([(24, 2, 1), (44, 2, 1), (60, 44, 1), (44, 50, 1)], puff=.5); p.form([(76, 2, 1), (56, 2, 1), (40, 44, 1), (56, 50, 1)], puff=.5); p.form(polys=[star(50, 68, 31, 12, .82)], puff=.6); p.form(polys=[ring(50, 68, 22)], puff=.5); p.form(polys=[star(50, 67, 16, 5, .44)], puff=.9)
def mirror(p):
    fit(.98); p.form([(44, 64, 1), (56, 64, 1), (57, 84), (54, 97), (46, 97), (43, 84)], puff=1); p.form(polys=[ribbon([(40, 70), (60, 70)], 7, 7)], puff=1); p.form(polys=[ring(50, 36, 33, 34)], puff=.6); p.form(polys=[ring(50, 36, 25, 26)], puff=.2, dark=-.1); p.cut([(34, 42), (38, 26), (50, 18)], 5, ink=0); p.cut([(42, 48), (48, 38), (58, 30)], 3, ink=0); [p.form(polys=[ring(50 + np.cos(a) * 29.4, 36 + np.sin(a) * 30, 3)], puff=1) for a in np.arange(0, 6.2, np.pi / 3)]; p.form([(42, 4), (50, -4), (58, 4), (50, 9)], puff=1)
def moon(p): fit(.96); p.form([(66, 4, 1), (42, 6), (20, 22), (11, 48), (18, 74), (40, 92), (68, 94, 1), (54, 82), (46, 66), (44, 48), (48, 26)], puff=.8, folds=[([(26, 40), (34, 34), (42, 38)], 2, 1.6)]); p.cut([(26, 46), (32, 49), (38, 45.6)], 2.6); p.cut([(26, 64), (32, 67), (38, 64)], 2.2); p.form(polys=[star(76, 34, 14, 5, .44)], puff=.8); p.form(polys=[star(74, 68, 9, 4, .4)], puff=.8)
D = I.DRAW
GOLDS = dict(bell=(bell, 'gggggr', {}), bird=(bird, 'ggaog', {}), book=(tome, 'cGgb', {}), compass=(compass, 'ggerbg', {}), crown=(D['bg-noble'], 'g' + 'gggggg' + 'rbb' + 'eeee' + 'r', {}), cup=(cup, 'gggggGrbr', {}), egg=(egg, 'gaarbre', {}), eye=(geye, 'g', dict(eye='geb')), fish=(fish, 'aaaga', {}), heart=(heart, 'gr', {}), horn=(horn, 'ggaaar', {}), hourglass=(hourglass, 'iyygggg', {}), key=(key, 'g' * 7 + 'b', {}), lantern=(glamp, 'ggcgg', {}), leaf=(gleaf, 'g', {}), lock=(D['sub-thief'], 'ggadgg' + 'r', {}), lute=(D['bard'], 'e' * 8 + 'aggagl', {}), mask=(visor, 'g', dict(mask='g')), medal=(medal, 'rbgag', {}), mirror=(mirror, 'gggigggggggr', {}), moon=(moon, 'gyy', {}), sun=(D['cleric'], 'go' * 8 + 'gy', {}))
def one(job, size):
    f, colors, *more = job; more = more[0] if more else {}; own = f.__name__; I.G = size; old = I.PARTS.pop(own, None)
    try: p = I.Pixels(own, (colors, more)); f(p); return p.picture()
    finally: I.G = 64; old is not None and I.PARTS.__setitem__(own, old)
def glory():
    """The medal behind a golden thing: a night sky in a golden ring, with rays."""
    n = 104; y, x = np.mgrid[0:n, 0:n] - (n - 1) / 2; r = np.hypot(x, y); a = np.arctan2(y, x); o = np.zeros((n, n, 4), np.uint8); G_ = cast.RAMP['g']; k = (np.arctan2(np.sin(a * 8), np.cos(a * 8)) / 8); long = np.cos(a * 8) > 0; w = (51.5 - r) / 16
    ray = (r > 36) & (np.abs((a * 16 / (2 * np.pi)) % 1 - .5) > .5 - .30 * np.clip(np.where(np.floor(a * 16 / (2 * np.pi) + .5).astype(int) % 2 == 0, (51.5 - r) / 14, (45.5 - r) / 8), 0, 1)); o[ray] = (*G_[3], 255); o[ray & (x + y > 0)] = (*G_[2], 255)
    rim = (r <= 39) & (r > 33); o[rim] = [(*G_[int(np.clip(2.4 - (q + w_) / 26, 1, 4))], 255) for q, w_ in zip(x[rim], y[rim])]; o[(r <= 33) & (r > 32)] = (*G_[0], 255); d = r <= 32; B = np.tile(cast.BAYER, (n // 4 + 1, n // 4 + 1))[:n, :n]; S = [(30, 24, 66), (42, 36, 92), (58, 52, 120)]; t = np.clip(1.7 - r / 20 + (B - .5) * .9, 0, 2.4).astype(int); o[d] = [(*S[i], 255) for i in t[d]]
    for i in range(16): q = i * np.pi / 8; cx, cy = np.cos(q) * 36, np.sin(q) * 36; o[(np.hypot(x - cx, y - cy) < 1.4)] = (*(cast.RAMP['r'][3] if i % 4 == 0 else cast.RAMP['e'][4]), 255)
    rr = np.random.default_rng(4)
    for _ in range(26): q, e = rr.uniform(0, 6.3), rr.uniform(8, 30); o[int(n / 2 + np.sin(q) * e), int(n / 2 + np.cos(q) * e)] = (214, 210, 250, 255)
    m = o[..., 3] > 0; b = np.pad(m, 1); g = (b[:-2, 1:-1] | b[2:, 1:-1] | b[1:-1, :-2] | b[1:-1, 2:]) & ~m; o[g] = (*I.INK, 255); e = (r > 39) & (r < 40.4); o[e] = (*I.INK, 255); return o
def door():
    """An arch of gold. The middle is open."""
    w, h = 96, 124; y, x = np.mgrid[0:h, 0:w]; cx = 47.5; top = 38.5; o = np.zeros((h, w, 4), np.uint8); Gs = cast.RAMP['g']; A = cast.RAMP['a']; inn = ((np.abs(x - cx) < 21.6) & (y >= top)) | ((((x - cx) / 21.6)**2 + ((y - top) / 28.8)**2 < 1) & (y < top)); ou = ((np.abs(x - cx) < 40) & (y >= top)) | ((((x - cx) / 40)**2 + ((y - top) / 37.4)**2 < 1) & (y < top)); f = ou & ~inn & (y < 122); B = np.tile(cast.BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    d = np.where(y >= top, np.abs(x - cx), 0) ; el = np.where(y < top, np.hypot((x - cx) / 40, (y - top) / 37.4), np.abs(x - cx) / 40); t = 2.5 - (x - cx) / 50 - (y - 60) / 130 + (B - .5) * .8; o[f] = [(*Gs[int(np.clip(v, 1, 4))], 255) for v in t[f]]
    for a, b, k in ((.90, .94, 0), (.60, .64, 0), (.86, .90, 4), (.64, .68, 4)): m = f & (el > a) & (el < b); o[m] = (*Gs[k], 255)
    band_ = f & (el > .68) & (el < .86); 
    s = np.where(y < top, (np.arctan2(top - y, x - cx) % (2 * np.pi)) * 30, y - top); z = band_ & (np.abs((s % 15) - 7.5) + np.abs(el - .77) * 40 < 4.6); o[z] = (*cast.RAMP['r'][2], 255); z2 = band_ & (np.abs((s % 15) - 7.5) + np.abs(el - .77) * 40 < 2.2); o[z2] = (*cast.RAMP['r'][4], 255); z3 = band_ & ((s % 15) < 1.1); o[z3] = (*Gs[0], 255)
    for q in (0, 1):
        bx = 1 if q == 0 else w - 29; m = (x >= bx) & (x < bx + 28) & (y >= 111) & (y < 123); o[m] = [(*Gs[int(np.clip(3.4 - (yy - 111) / 5 + (bb - .5) * .6, 1, 4))], 255) for yy, bb in zip(y[m], B[m])]; o[m & ((y == 114) | (y == 119))] = (*Gs[0], 255)
    k = np.hypot((x - cx), (y - 6) * 1.0) < 7.4; o[k] = (*Gs[3], 255); k = np.hypot(x - cx + 0, y - 6) < 5; o[k] = (*cast.RAMP['b'][2], 255); o[np.hypot(x - cx + 1.6, y - 4.6) < 1.8] = (*cast.RAMP['b'][4], 255)
    m = o[..., 3] > 0; b = np.pad(m, 1); g = (b[:-2, 1:-1] | b[2:, 1:-1] | b[1:-1, :-2] | b[1:-1, 2:]) & ~m; o[g] = (*I.INK, 255); return o
NAMES = {**{f'thing-{k}': None for k in THINGS}, **{f'gold-{k}': None for k in GOLDS}, 'gold-door': None, 'glory': None}
def draw(n):
    if n == 'glory': return glory()
    if n == 'gold-door': return door()
    kind, k = n.split('-'); return one((THINGS if kind == 'thing' else GOLDS)[k], 44 if kind == 'thing' else 54)
