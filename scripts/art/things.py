"""The things and the gold objects of the game: most come from the library of the skill, and the others are drawn here with its kit."""
from manner import *
from scriptorium import items as IT
from scriptorium.items import _leaf, _flame, _shaft
from scriptorium.kit import mirror

V = np.vstack
shut = lambda *a: V([*a, a[0][:1]])


class Gilt(Kit):
    """a kit that paints everything in gold leaf, with ochre for the dark parts"""
    def fill(self, d, mat='steel', **k):
        if mat in ('dark_wood', 'sable', 'iron', 'leather', 'dark_steel', 'umber', 'fire', 'minium', 'indigo', 'ink'):
            mat = 'ochre'
        elif mat not in ('vermilion', 'azure', 'ultramarine') or np.size(d[0] if isinstance(d, tuple) else d) > 400:
            mat = 'gold'
        return super().fill(d, mat, **k)

    def sub(self, *a, **k):
        q = Kit.sub(self, *a, **k)
        q.__class__ = Gilt
        return q


def bread(k):
    m = k.fill(smooth((-44, 14), (-40, -10), (-18, -26), (12, -26), (38, -12), (45, 12), (30, 24), (-28, 25)), 'ochre', width=12, lo=.7)
    for x in (-24, -4, 16):
        k.fill(smooth((x - 4, 10), (x + 1, -14), (x + 10, -21), (x + 8, -4), (x + 1, 13)), 'white', clip=m, width=3, w=k.lw * .7, lo=.12)
    k.light(curve((-36, -6), (-20, -20), (2, -23)), 1.2)

def bone(k):
    q = k.sub((0, 0), 1, np.radians(40))
    q.fill(joined(q, [poly((-5, -34), (5, -34), (4, 0), (5, 34), (-5, 34), (-4, 0))] + [circle((x, y), 9) for x in (-7, 7) for y in (-37, 37)]), 'bone', width=5, lo=.12)
    for y in (-37, 37):
        q.line(curve((-3, y * 1.13), (0, y * .98), (3, y * 1.13)), .8)

def chalk(k):
    q = k.sub((0, -4), 1, np.radians(52))
    q.fill(poly((-8, -34), (8, -34), (9, 30), (-9, 30)), 'white', width=5, lo=.5); q.fill(circle((0, -34), 8, ry=3.4), 'white', w=q.lw * .8)
    q.line([(3, -26), (3, 24)], .6, 'grey')
    for P in (curve((-40, 34), (-26, 27), (-12, 34), (2, 28)), curve((-34, 42), (-14, 37), (10, 41))):
        k.line(P, 2.2, 'white', 'lift')

def lamp(k):
    k.fill(shut(curve((26, 6), (40, -8), (46, 4), (36, 14), (24, 14))), "gold", width=2)
    k.fill(circle((35, 4), 5), 'white', line=True, width=1)
    k.fill(shut(curve((-46, -8), (-34, 2), (-18, -6), (8, -10), (28, 0), (28, 12), (10, 24), (-16, 22), (-34, 8), (-46, -8))), 'gold', width=8)
    k.fill(poly((-14, 22), (12, 22), (18, 32), (-20, 32)), 'gold', width=3); k.stud((6, -13), 4)
    q = k.sub((-45, -10), .55); _flame(q)

def seeds(k):
    IT.ITEMS['pouch'](k.sub((0, -4), .95))
    for x, y in ((-34, 38), (-22, 43), (-8, 40), (6, 44), (20, 40), (34, 43), (26, 34)):
        k.fill(smooth((x - 3, y), (x, y - 4), (x + 3.5, y), (x, y + 3)), 'leadtin', width=1)

def handbell(k):
    k.rod([(0, -46), (0, -20)], [5, 3.6], 'wood', cap=True); k.stud((0, -20), 5)
    k.fill(mirror((0, -18), (10, -16), (16, -4), (19, 16), (30, 28), straight=False), 'gold', width=7); k.fill(poly((-30, 28), (30, 28), (30, 34), (-30, 34)), 'gold', width=2)
    k.fill(circle((0, 38), 5), 'iron'); k.line(curve((-19, 14), (0, 18), (19, 14)), .8); k.light(curve((-10, -10), (-13, 4), (-15, 16)), 1.1)

def coin(k):
    for x, y in ((12, 12), (-8, -4)):
        k.fill(circle((x + 2, y + 3), 30), 'ochre'); k.fill(circle((x, y), 30), 'gold', width=4); k.fill(circle((x, y), 23), 'gold', w=k.lw * .7)
    k.fill(circle((-8, -4), 23), 'gold', w=k.lw * .7); q = k.sub((-8, -2), .36); q.lw = k.lw * .8; IT.ITEMS['crown'](q)

def chain(k):
    P = [(-34, -30), (-22, -12), (-4, -2), (14, 6), (28, 22), (36, 40)]
    for i, (a, b) in enumerate(zip(P, P[1:])):
        a, b = np.array(a, float), np.array(b, float); c, t = (a + b) / 2, np.arctan2(*(b - a)[::-1]); q = k.sub(c, 1, t); w = 6 if i % 2 else 9
        o, n = circle((0, 0), 15.5, ry=w), circle((0, 0), 9.6, ry=max(1.8, w - 5)); q.fill([o, n], 'iron', width=3); q.light(curve((-11, -w * .62), (0, -w * .86), (10, -w * .62)), .9)
    k.fill([circle((-38, -38), 11), circle((-38, -38), 6)], 'iron', width=2)

def net(k):
    S = smooth((-6, -40), (8, -40), (24, -10), (42, 26), (26, 40), (0, 36), (-26, 42), (-42, 24), (-22, -10)); m = k.fill(S, 'parchment', width=6, load=.5)
    import cv2 as c
    for t in np.linspace(-1, 1, 9):
        k.line(curve((0, -40), (t * 22, -6), (t * 42, 40 - 6 * abs(t))), .9, 'umber', 'even')
    for y, w in ((-22, 13), (-8, 22), (6, 31), (20, 39), (32, 39)):
        k.line(curve((-w, y), (-w * .5, y + 5), (0, y + 1.5), (w * .5, y + 5), (w, y)), .9, 'umber', 'even')
    for x in (-34, -18, 0, 18, 34): k.stud((x, 38), 3.4, 'grey')
    k.rod(curve((0, -40), (6, -48), (22, -46), (34, -36)), 2.2, 'ochre'); k.fill(poly((-8, -42), (8, -42), (8, -37), (-8, -37)), 'ochre')

def crystal(k):
    for x, r, h, w in ((-20, -26, 46, 9), (22, 24, 50, 10), (0, 0, 78, 14)):
        q = k.sub((x * .6, 36), 1, np.radians(r)); q.fill(poly((-w, 0), (-w, -h * .72), (0, -h), (w, -h * .72), (w, 0)), 'white', width=4, load=.7, lo=.25)
        q.fill(poly((0, -h), (w, -h * .72), (w, 0), (w * .2, 0), (w * .2, -h * .68)), 'azure', width=2, load=.5, w=q.lw * .7); q.line([(-w, -h * .72), (w * .2, -h * .68), (w, -h * .72)], .7); q.light([(-w * .6, -h * .66), (-w * .6, -6)], 1.1)
    k.fill(smooth((-36, 38), (-24, 28), (-6, 34), (10, 28), (30, 30), (38, 40), (0, 46)), 'grey', width=4)

def feather(k):
    q = k.sub((0, 0), 1, np.radians(32)); P = curve((0, 46), (-2, 10), (4, -44))
    m = q.fill(shut(curve((4, -46), (-14, -22), (-13, 8), (-3, 26)), curve((-3, 26), (10, 14), (16, -12), (4, -46))), 'sable', width=5); q.rod(P, [1.6, 1.2, .5], 'white', w=q.lw * .5)
    for y in range(-34, 22, 7):
        q.line(curve((0, y + 6), (-7, y), (-12, y - 7)), .6, 'slate', 'taper'); q.line(curve((1, y + 6), (8, y), (13, y - 7)), .6, 'slate', 'taper')

def flag(k):
    k.rod([(-24, 50), (-24, -46)], 2.4, 'wood'); k.stud((-24, -47), 4)
    m = k.fill(shut(curve((-22, -40), (0, -46), (20, -36), (42, -42)), np.array([(34, -26), (44, -16), (32, -8), (42, 4)], float), curve((42, 4), (18, 10), (0, 2), (-22, 8))), 'vermilion', width=6)
    q = k.sub((6, -17), .34); q.lw = k.lw * .8; q.fill(IT._star(8, 46, 20), 'gold')
    for x in (-10, 14, 28): k.line(curve((x, -36), (x + 3, -16), (x - 1, 3)), .7, 'ink', 'taper')

def branch(k):
    k.rod(curve((-20, 48), (-6, 20), (4, -8), (18, -38)), [3.4, 2.8, 2.0, 1.0], 'chestnut'); k.rod(curve((0, 4), (16, 0), (30, 6)), [1.8, .9], 'chestnut'); k.rod(curve((-6, 20), (-22, 12), (-34, 14)), [1.8, .9], 'chestnut')
    for x, y, r in ((18, -36, 20), (10, -22, 74), (6, -14, -56), (30, 6, 96), (18, 2, 150), (-34, 14, -80), (-20, 13, -20), (-2, 14, 66), (12, -28, -30)):
        q = k.sub((x, y), 1, np.radians(r)); q.fill(shut(curve((0, 2), (-8, -10), (0, -25)), curve((0, -25), (8, -10), (0, 2))), 'verdigris', width=4, hi=.8, lo=.06); q.line([(0, 0), (0, -20)], .6, 'leadtin', 'lift')

def cobble(k):
    m = k.fill(smooth((-36, 20), (-42, -2), (-26, -24), (4, -30), (32, -18), (40, 8), (26, 26), (-10, 30)), 'stone', width=12)
    k.line(curve((-22, -16), (-6, -6), (-10, 12)), .7, 'ink', 'taper'); k.line(curve((-6, -6), (14, -10), (28, -2)), .7, 'ink', 'taper'); k.light(curve((-30, -10), (-16, -22), (4, -25)), 1.3)

# ---- Gold objects that the library does not have ----
def medal(k):
    for d in (-1, 1): Kit.fill(k, poly((0, -4), (d * 16, -44), (d * 30, -44), (d * 12, 4)), 'vermilion' if d < 0 else 'azure', width=3)
    k.fill(circle((0, 16), 28), 'gold', width=5); k.fill(circle((0, 16), 21), 'gold', w=k.lw * .7); q = k.sub((0, 16), .4); q.lw = k.lw * .9; q.fill(IT._star(5, 42, 18), 'gold')

def lock(k):
    k.fill([shut(curve((-26, 2), (-26, -24), (0, -46), (26, -24), (26, 2))), shut(curve((-15, 3), (-15, -20), (0, -33), (15, -20), (15, 3)))], 'gold', width=4)
    k.fill(poly((-36, -2), (36, -2), (36, 40), (0, 48), (-36, 40)), 'gold', width=7); k.line(poly((-29, 5), (29, 5), (29, 35), (0, 41), (-29, 35)), .7); Kit.fill(k, V([circle((0, 14), 6, 30), poly((-3, 16), (-6, 32), (6, 32), (3, 16))]), 'sable', width=1)
    for x in (-23, 23): k.stud((x, 11), 3)

def fish(k):
    k.fill(shut(curve((26, 0), (46, -20), (42, 0), (46, 20), (26, 0))), 'gold', width=3); k.fill(shut(curve((-8, -18), (6, -34), (20, -14))), 'gold', width=2)
    m = k.fill(shut(curve((-46, 2), (-28, -18), (2, -20), (30, 0)), curve((30, 0), (4, 21), (-26, 20), (-46, 2))), 'gold', width=7)
    for x in range(-18, 24, 8):
        for y in range(-14, 16, 7):
            if abs(y) < 17 - abs(x + 4) * .45: k.line(curve((x, y - 4), (x + 4, y), (x, y + 4)), .7)
    k.line(curve((-24, -15), (-18, 0), (-25, 16)), .9); Kit.fill(k, circle((-33, -4), 4), 'white', width=1); k.dot((-33, -4), 1.8, 'sable')

def egg(k):
    k.fill(mirror((0, -44), (18, -32), (30, 2), (24, 32), (0, 44)), 'gold', width=10)
    for y, w in ((-14, 25), (12, 29)):
        k.line(curve((-w, y), (0, y + 8), (w, y)), .8); k.line(curve((-w, y + 7), (0, y + 15), (w, y + 7)), .8)
    for x, y in ((-18, 0), (0, 4), (18, 0)): Kit.fill(k, circle((x, y - 2 + 1), 3.4), 'vermilion' if x else 'azure', width=1)

def compass(k):
    k.fill(circle((0, 4), 40), 'gold', width=6); Kit.fill(k, circle((0, 4), 31), 'white', width=4); k.fill([circle((0, -42), 7), circle((0, -42), 3.4)], 'gold')
    for i in range(16):
        a = i * np.pi / 8; r = 24 if i % 4 else 21; k.line([(np.cos(a) * r, 4 + np.sin(a) * r), (np.cos(a) * 29, 4 + np.sin(a) * 29)], .8)
    for r, c in ((25, 'vermilion'), (205, 'azure')):
        q = k.sub((0, 4), 1, np.radians(r)); Kit.fill(q, poly((-5, 0), (0, -26), (5, 0)), c, width=2)
    k.stud((0, 4), 4)

def leaf(k):
    _leaf(k, (0, 42), 86, 0, 'gold')

def gold_door(k):
    """a round arch with an open way, 100 units high"""
    o = shut(curve((-34, 50), (-34, -12), (-26, -38), (0, -50), (26, -38), (34, -12), (34, 50))); n = shut(curve((-23, 50), (-23, -10), (-17, -29), (0, -37), (17, -29), (23, -10), (23, 50)))
    k.fill([o, n], 'gold', width=4)
    for i in range(13):
        a = np.pi * (1 + i / 12); c = np.array([np.cos(a) * 28.6, -10 + np.sin(a) * 33]); (k.gem(c, 1.9, 'vermilion' if i % 2 else 'azure', False) if i % 3 == 0 else k.dot(c, .9, 'umber'))
    for x in (-28.5, 28.5):
        for y in range(0, 46, 11): k.fill(poly((x - 3.4, y), (x, y - 4.2), (x + 3.4, y), (x, y + 4.2)), 'gold', w=k.lw * .7); k.dot((x, y), .9, 'vermilion')
        k.fill(poly((x - 8, 50), (x - 7, 45), (x + 7, 45), (x + 8, 50)), 'gold', width=2)

lib = lambda n, **o: (lambda k: IT.ITEMS[n](k, **o))
#        drawing, size of 100 units in the picture of 100, turn, shift
THINGS = dict(stone=(cobble, .8, 0, (0, 14)), rope=(lib('rope'), .82, 0, (0, 8)), torch=(lib('torch'), .98, 18, (0, 0)), lamp=(lamp, .86, 0, (3, 14)), bottle=(lib('potion', pig='azure'), .84, 0, (0, 7)), herbs=(lib('herb'), .9, 0, (0, 4)), seeds=(seeds, .84, 0, (0, 6)), bread=(bread, .86, 0, (0, 16)),
  bone=(bone, .86, 0, (0, 8)), skull=(lib('skull'), .72, 0, (0, 12)), candle=(lib('candle'), .9, 0, (0, 4)), chalk=(chalk, .84, 0, (0, 8)), book=(lib('spellbook', pig='vermilion'), .82, 0, (0, 8)), scroll=(lib('scroll'), .84, 0, (0, 7)), flute=(lib('flute'), .92, 0, (0, 6)), drum=(lib('drum'), .84, 0, (0, 8)), handbell=(handbell, .84, 0, (0, 8)),
  glass=(lib('hand mirror'), .92, 14, (0, 4)), knife=(lib('dagger'), .92, 34, (0, 4)), spear=(lib('spear'), 1.16, 38, (0, 2)), sword=(lib('longsword'), 1.12, 38, (0, 2)), shield=(lib('buckler'), .84, 0, (0, 8)), bow=(lib('shortbow'), 1.0, 28, (-4, 2)), staff=(lib('quarterstaff'), 1.14, 36, (0, 2)), cloak=(lib('cloak', pig='murrey', lining='slate'), .9, 0, (0, 4)),
  coin=(coin, .74, 0, (0, 14)), mask=(lib('mask'), .84, 0, (0, 8)), chain=(chain, .88, 0, (0, 6)), hammer=(lib('warhammer'), 1.02, 30, (0, 3)), net=(net, .88, 0, (0, 5)), crystal=(crystal, .9, 0, (0, 4)), feather=(feather, .94, 0, (0, 4)), flag=(flag, .92, 0, (0, 3)), branch=(branch, .94, 0, (0, 3)))
GOLDS = dict(lantern=lib('lantern'), key=lib('key'), bell=lib('bell'), medal=medal, eye=lib('eye'), book=lib('spellbook'), cup=lib('chalice'), lock=lock, lute=lib('lute'), moon=lib('moon'), leaf=leaf, fish=fish, heart=lib('heart'), egg=egg, sun=lib('sun'), hourglass=lib('hourglass'), horn=lib('horn'), bird=lib('falcon'), compass=compass, mask=lib('mask'), crown=lib('crown'), mirror=lib('hand mirror'))
