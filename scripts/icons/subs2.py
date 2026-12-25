"""The woodcuts of the subclasses, from the sorcerer to the wizard. The names begin with "sub-"."""
from cut import *
from subs import BOTH, I, FLAME, LEAF, at, flame, leaf, rays, rivets, skull

def draconic():
    """An egg with scales. It breaks, and an eye looks out."""
    c = Cut(); rays(c, 50, 48, 42, 49, 22, 2.6, lambda i: 7 <= i <= 15); egg = sp([(50, 6), (34, 14), (22, 36), (19, 60), (28, 82), (50, 92), (72, 82), (81, 60), (78, 36), (66, 14)]); c.part(egg, base=.4, amp=.9, ang=40, bend=2, round=10); m = fill(tf(egg, 0, 0, .975))
    for r in range(11, -1, -1):
        for k in range(-5, 6):
            x, y = 50 + (k + (r % 2) / 2) * 10.4, 8 + r * 7.6; q = sp([(x - 5.2, y - 4), (x - 5.2, y - 4), (x - 4.4, y + 3), (x, y + 6.6), (x + 4.4, y + 3), (x + 5.2, y - 4), (x + 5.2, y - 4)], False); c.A |= stroke(q, 1.5) & m; c.A &= ~(stroke(q + (0, -1.5), [.3, 1, .3]) & m)
    crack = np.array([(24, 44), (33, 38), (39, 43), (47, 35), (55, 41), (63, 35), (76, 43), (70, 53), (61, 57), (53, 53), (45, 59), (36, 53)], float); c.A &= ~stroke(crack, 3.4, True); c.dark(crack); c.ink(crack, 1.3, True)
    c.light(sp([(35, 47), (35, 47), (42, 43), (50, 42), (58, 44), (65, 48), (65, 48), (57, 51), (50, 51), (42, 50)])); c.dark(sp([(50, 41.6), (50, 41.6), (52.6, 46.6), (50, 51.6), (50, 51.6), (47.4, 46.6)]))
    c.part(sp([(12, 92), (30, 84), (50, 90), (70, 84), (88, 92), (88, 92), (74, 98), (50, 99), (26, 98)]), base=.6, amp=.6, ang=70); return c
def wild():
    c = Cut()
    for i in range(8):
        T = lambda P: tf(P, 0, 0, 1, i * 45); L = 6 if i % 2 == 0 else 13; c.part(T([(47.6, 34), (47.6, L + 9), (43, L + 9), (50, L - 4), (57, L + 9), (52.4, L + 9), (52.4, 34)]), base=.2 if i % 2 == 0 else .6, amp=.7, w=1.4)
    c.part(E(50, 50, 24), base=.1, amp=.6, ang=30, bend=2); t = np.linspace(0, 1, 200); q = t * 4.6 * np.pi; R = 1 + 21 * t; c.ink(np.c_[50 + R * np.cos(q), 50 + R * np.sin(q)], [1.4, 3.4, 5]); return c.sparks((14, 14, 4), (88, 88, 4))
def archfey():
    c = Cut()
    for f in BOTH:
        c.part(f(sp([(48, 46), (48, 46), (40, 24), (20, 8), (5, 14), (6, 36), (18, 52), (46, 54), (46, 54)])), base=.36, amp=.9, ang=30, bend=1.8, round=7); c.part(f(sp([(47, 54), (47, 54), (24, 54), (13, 68), (18, 84), (22, 84), (24, 96), (30, 86), (42, 76)])), base=.55, amp=.7, ang=-20, bend=1.8, round=6)
        c.part(f(E(19, 27, 8)), base=.05, amp=.2); c.dark(f(E(19, 27, 4.6))); c.light(f(E(17.4, 25, 1.6))); c.part(f(E(26, 69, 5)), base=.05, amp=.2, w=1.2); c.dark(f(E(26, 69, 2.2)))
        for q in ([(46, 48), (36, 34), (28, 20)], [(45, 51), (32, 46), (14, 40)]): c.carve(f(sp(q, False)), [1.6, .5])
        c.ink(f(sp([(49, 34), (44, 20), (34, 10), (31, 14), (35, 16)], False)), [2, 1.6, 1.4])
    c.part(sym([(50, 32), (46, 35), (45, 48), (47, 66), (48, 82), (50, 88)]), base=.5, amp=.9, ang=0); [c.carve([(46, y), (54, y)], 1) for y in (52, 58, 64, 70)]; return c
def fiend():
    c = Cut()
    for f in BOTH:
        P = sp([(36, 34), (20, 32), (8, 20), (12, 4), (24, 2)], False); c.part(f(band(P, [14, 13, 10, 6, .8])), base=.4, amp=.9, ang=-20)
        for i in range(5, len(P) - 8, 6): d = P[i + 1] - P[i]; d /= np.hypot(*d); w = 6 - i * .085; c.ink(f([P[i] + (-d[1] * w, d[0] * w), P[i] - (-d[1] * w, d[0] * w)]), 1.1)
    c.part(sym([(50, 24), (36, 26), (27, 36), (26, 50), (32, 60), (38, 74), (41, 90), (50, 94)]), base=.14, amp=.95, ang=60, bend=2.2, round=8)
    for f in BOTH: c.dark(f(sp([(46, 54), (46, 54), (40, 44), (29, 40), (29, 40), (31, 53), (40, 58)]))); c.light(f(E(38, 50, 1.8))); c.dark(f(sp([(48, 72), (44, 70), (45, 80), (48, 82)]))); c.ink(f(sp([(30, 58), (38, 66), (42, 78)], False)), [.4, 1.4, .4])
    c.ink([(42, 88), (58, 88)], 1); [c.ink([(x, 85), (x, 93)], 1) for x in (45, 50, 55)]; c.dark(star(50, 35, 5, .4, 4)); flame(c, 14, 78, .3); flame(c, 86, 78, .3); return c
def oldone():
    c = Cut()
    for f in BOTH:
        for P, w in (((42, 58), (28, 60), (16, 52), (8, 58), (12, 66)), [9, 8, 6, 4, 1]), (((43, 62), (30, 72), (16, 72), (8, 82), (16, 90)), [9, 8, 6, 4, 1]), (((47, 64), (42, 80), (30, 86), (28, 96), (38, 97)), [9, 8, 6, 4, 1]):
            Q = sp(P, False); c.part(f(band(Q, w)), base=.4, amp=.9, ang=20, w=1.4)
            for i in np.linspace(14, len(Q) * .72, 5).astype(int): c.light(f(E(*Q[i], 1.1))); c.ink(f(E(*Q[i], 1.3)), .5, True)
    c.part(sym([(50, 4), (34, 8), (24, 24), (27, 42), (34, 52), (34, 64), (42, 72), (50, 72)]), base=.35, amp=.95, ang=40, bend=2.4, round=9)
    for f in BOTH: c.part(f(sp([(32, 48), (32, 48), (39, 42), (47, 50), (47, 50), (40, 54)])), base=0, amp=0, w=1.5); c.dark(f(E(40, 48.6, 1.6, 4.4)))
    for x, y, r in ((40, 18, 3), (57, 14, 2.2), (62, 26, 3), (48, 29, 2)): c.ink(E(x, y, r), 1.1, True)
    return c.sparks((12, 22, 5), (88, 16, 6), (84, 38, 3))
def abjuration():
    c = Cut(); c.ink(E(50, 50, 46), 2, True); c.ink(E(50, 50, 41), 1, True)
    for i in range(24): a = np.radians(i * 15); c.ink([(50 + 41 * np.cos(a), 50 + 41 * np.sin(a)), (50 + 46 * np.cos(a), 50 + 46 * np.sin(a))], 1.2)
    s = sym([(50, 16), (50, 16), (38, 21), (25, 18), (25, 18), (25, 46), (32, 66), (42, 78), (50, 84), (50, 84)]); c.part(s, base=.6, amp=.6, ang=40, bend=.5); c.part(tf(s, 0, 0, .8), base=.12, amp=.8, ang=30, bend=2, round=7)
    c.ink(sp([(39, 56), (42, 42), (50, 36), (58, 42), (61, 56)], False), 3); c.ink([(36, 57), (45, 57)], 3); c.ink([(55, 57), (64, 57)], 3); c.dark(E(50, 50, 3.4)); return c
def conjuration():
    c = Cut(); c.part([(12, 92), (88, 92), (92, 98), (8, 98)], base=.5, ang=0); inn = np.vstack([[(30, 92), (30, 42)], E(50, 42, 20, None, 0, 180, 360), [(70, 92)]]); c.part(np.vstack([[(16, 92), (16, 42)], E(50, 42, 34, None, 0, 180, 360), [(84, 92)]]), base=.25, amp=.8, ang=25, round=6)
    for i in range(9): a = np.radians(180 + i * 22.5); c.ink([(50 + 20 * np.cos(a), 42 + 20 * np.sin(a)), (50 + 34 * np.cos(a), 42 + 34 * np.sin(a))], 1.6)
    for y in (54, 67, 80): c.ink([(16, y), (30, y)], 1.6); c.ink([(70, y), (84, y)], 1.6)
    c.dark(inn); t = np.linspace(0, 1, 160)
    for o in (0, 2.1, 4.2): q = o + t * 5; R = 3 + 25 * t; P = np.c_[50 + R * .66 * np.cos(q), 58 + R * 1.12 * np.sin(q)]; c.A &= ~(stroke(P, [3, 1.6, .6]) & fill(tf(inn, 0, 0, .93, 0, (50, 62))))
    c.light(star(50, 58, 7, .35, 4)); c.part(star(50, 8, 7), base=.05, amp=.4, w=1.3); return c.sparks((10, 14, 5), (90, 18, 4))
def divination():
    c = Cut(); rays(c, 50, 42, 39, 47, 28, 2.4, lambda i: 9 <= i <= 19); c.part(sp([(30, 74), (30, 74), (70, 74), (70, 74), (74, 84), (84, 97), (84, 97), (16, 97), (16, 97), (26, 84)]), base=.5, amp=.8, ang=0); c.carve(sp([(28, 87), (50, 90), (72, 87)], False), 1.4)
    c.part(E(50, 42, 35), base=.3, amp=.95, ang=40, bend=2.6, round=10); lid = sp([(24, 44), (24, 44), (37, 33), (50, 30), (63, 33), (76, 44), (76, 44), (63, 55), (50, 58), (37, 55)]); c.part(lid, base=.03, amp=.2, w=2); c.part(E(50, 44, 10.5), base=.6, amp=.4); c.dark(E(50, 44, 5)); c.light(E(47, 40.6, 2)); c.light(E(31, 24, 7, 3, -45)); c.part(sp([(26, 72), (50, 78), (74, 72), (74, 80), (50, 86), (26, 80)]), base=.2, amp=.7, ang=0); return c
def enchantment():
    c = Cut(); ch = sp([(50, 34), (60, 20), (52, 8), (36, 6), (22, 12), (14, 4)], False)
    for i in np.linspace(0, len(ch) - 1, 13).astype(int): c.part(E(*ch[i], 2.9), base=.3, w=1.3, halo=.4)
    for a in (150, 180, 0, 30): r = np.radians(a); p = pt(50 + 38 * np.cos(r), 64 + 38 * np.sin(r)); q = pt(50 + 47 * np.cos(r), 64 + 47 * np.sin(r)); c.ink([p, q], [2.8, .5])
    c.part(E(50, 35, 5.4), base=.2, w=1.4); c.part(E(50, 66, 31), base=.45, amp=.9, ang=30, round=6); c.part(E(50, 66, 25), base=0, amp=0, w=1.4); t = np.linspace(0, 1, 260); q = t * 7 * np.pi; R = 1 + 23 * t; c.ink(np.c_[50 + R * np.cos(q), 66 + R * np.sin(q)], [1.4, 3, 3.4]); return c.sparks((86, 22, 6), (76, 10, 3.4), (12, 34, 4))
def evocation():
    c = Cut(); T = lambda P: tf(P, 0, 0, 1, 45)
    c.part(T(sp([(28, 66), (24, 46), (32, 24), (32, 24), (35, 34), (35, 34), (42, 2), (42, 2), (46, 22), (46, 22), (52, -8), (52, -8), (57, 20), (57, 20), (64, 6), (64, 6), (66, 34), (66, 34), (72, 26), (72, 26), (76, 48), (72, 68), (50, 88)])), base=.4, amp=.7, ang=100, bend=1.6, round=8)
    c.part(T(sp([(33, 66), (32, 50), (38, 36), (38, 36), (42, 44), (42, 44), (50, 18), (50, 18), (57, 44), (57, 44), (62, 36), (62, 36), (68, 50), (67, 66), (50, 82)])), base=.1, amp=.4, ang=100, w=1.4); c.part(T(E(50, 66, 14.5)), base=.55, amp=.9, ang=30, bend=2.4); c.light(T(E(43, 62, 3.6, 2.2)))
    for x, y, u, v in ((12, 52, 2, 42), (52, 92, 46, 99), (18, 84, 8, 94), (28, 92, 24, 100), (8, 70, 0, 72)): c.ink([(x, y), (u, v)], [2.8, .5])
    return c
def illusion():
    c = Cut(rot=16); c.part([(45, 64), (55, 64), (56, 97), (44, 97)], base=.55, amp=.8, ang=0); c.part(E(50, 97, 6.4, 4), base=.3); c.part(E(50, 36, 31, 34), base=.4, amp=.8, ang=30); c.part(E(50, 36, 24, 27), base=.04, amp=.2, w=1.6)
    half = fill(c.t(np.vstack([[(50, 9)], E(50, 36, 24, 27, 0, -90, 90)]))); c.A |= half
    e = sp([(33, 32), (33, 32), (39, 28), (46, 32), (46, 32), (39, 35)]); c.dark(e); c.light(mir(e)); c.dark(mir(E(40, 31.6, 1.8))); c.ink(sp([(38, 47), (44, 51), (50, 52)], False), [.8, 2.2, 2.2]); c.carve(sp([(50, 52), (56, 49), (62, 53)], False), [2.2, 2.2, .8]); c.ink(sp([(50, 34), (46, 43), (50, 44)], False), 1.4)
    for a in range(0, 360, 45): r = np.radians(a + 22); c.light(E(50 + 27.5 * np.cos(r), 36 + 30.5 * np.sin(r), 1.5))
    return c.sparks((14, 74, 6), (90, 74, 5), (12, 18, 4))
def necromancy():
    c = Cut()
    for r in (52, -52):
        T = lambda P: tf(P, 0, 13, .92, r); c.part(T(sp([(46, 8), (46, 8), (41, 6), (41, -1), (48, -1), (50, 2), (52, -1), (59, -1), (59, 6), (54, 8), (54, 8), (54, 92), (54, 92), (59, 94), (59, 101), (52, 101), (50, 98), (48, 101), (41, 101), (41, 94), (46, 92), (46, 92)])), base=.2, amp=.9, ang=90, w=1.4)
    skull(c, -5, .9); return c
def transmutation():
    c = Cut(); body = sp([(41, 14), (41, 14), (41, 38), (20, 72), (18, 86), (28, 96), (72, 96), (82, 86), (80, 72), (59, 38), (59, 14), (59, 14)]); c.part(body, base=.06, amp=.6, ang=40, round=8, w=1.9); c.part(sp([(26, 64), (26, 64), (38, 61), (50, 66), (62, 69), (74, 64), (74, 64), (79, 80), (76, 90), (68, 93), (32, 93), (24, 90), (21, 80)]), base=.7, amp=.5, ang=0, w=1.3)
    for x, y, r in ((36, 74, 3.6), (52, 82, 5), (66, 76, 3), (44, 86, 2.2)): c.light(E(x, y, r)); c.ink(E(x, y, r), .7, True)
    for x, y, r in ((50, 54, 3), (47, 44, 2), (53, 34, 2.4)): c.part(E(x, y, r), base=.1, w=1.2, halo=.2)
    c.part(sp([(37, 9), (37, 9), (63, 9), (63, 9), (63, 17), (63, 17), (37, 17), (37, 17)]), base=.25, amp=.7, ang=90); 
    for s in BOTH: c.ink(s(sp([(30, 20), (12, 34), (8, 56)], False)), [1, 3])
    c.dark([(2, 54), (14, 54), (8, 66)]); c.dark([(63, 22), (74, 14), (75, 28)]); return c.sparks((16, 14, 6), (90, 74, 4))
ALL = {f'sub-{f.__name__}': f for f in (draconic, wild, archfey, fiend, oldone, abjuration, conjuration, divination, enchantment, evocation, illusion, necromancy, transmutation)}
