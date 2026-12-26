"""The 24 places of the pixel edition. The gold thing hangs at 161, 106. The traveller stands at 73, 208, and a creature at 248, 206. So the middle stays calm, and the ground in front stays free."""
from brush import *
PLACES = {}
def place(f): PLACES[f.__name__] = f; return f

@place
def road(s):
    s.sky(['#4c5c9c', '#7c7cb8', '#c898b8', '#f0b8a0', '#fcdca8'], 138); s.moon(352, 96, 15, '#fff0c0'); s.cumulus(60, 52, 46, '#e8b8b8', 3); s.cumulus(410, 44, 56, '#e0aab8', 8); s.cumulus(228, 30, 30, '#d8a8c0', 5)
    s.range_(150, 62, 74, '#8478b0', 4, 9, .6); s.wood(152, 26, '#54688c', 5, 8); s.hill(142, 154, '#8cac5c', 11, 6, 130); s.hill(168, 154, '#7c9c4c', 12, 7, 150)
    for x in range(292, 480, 11): s.line(band([(x, 158), (x + 4, 172)], 1), '#dcc070')
    s.path([(330, 150, 3), (300, 160, 7), (322, 174, 16), (252, 194, 40), (190, 222, 90), (150, 246, 150)], '#c09868', 3)
    for i, x in enumerate(range(-6, 132, 17)): s.rock(x + 6, 182 + i % 2, 21, 12 + (i * 5) % 6, '#948c98', i, '#6c8c48')
    s.tree(414, 206, 176, '#c87c30', '#5c4038', 6, .62); s.bush(470, 214, 60, '#7c8c3c', 3); s.bush(12, 214, 50, '#6c8c40', 4); s.light((.98, .92, .96), .3)
@place
def cart(s):
    s.sky(['#6c94bc', '#94b4cc', '#c4d0c8', '#ecdcb0'], 130); s.cumulus(330, 62, 60, '#ece0d4', 2); s.cumulus(92, 40, 48, '#e4dcd8', 7); s.range_(144, 40, 96, '#7c94a8', 8, None, .5); s.wood(152, 34, '#4c7468', 15, 9); s.hill(152, 146, '#a8a850', 31, 5); s.hill(172, 166, '#98984a', 32, 5); s.path([(90, 158, 6), (150, 172, 18), (250, 194, 46), (260, 244, 130)], '#b48c60', 5); s.tree(26, 196, 158, '#6c9444', '#6a4a38', 13, .6)
    wood = '#9a6638'
    def wheel(x, y, r, flat=1.):
        m = disc(x, y, r, r * flat) & ~disc(x, y, r - 4, (r - 4) * flat); 
        for a in np.arange(0, 3.1, np.pi / 4): m |= band([(x - np.cos(a) * r * .9, y - np.sin(a) * r * .9 * flat), (x + np.cos(a) * r * .9, y + np.sin(a) * r * .9 * flat)], 2)
        s.solid(m, '#8a5830', -1, 2, 1, .5); s.solid(disc(x, y, 4, 4 * flat), '#6c6878', -1, 2, 1)
    wheel(438, 176, 23); b = poly([(322, 138), (462, 120), (466, 150), (330, 176)]); s.boards(b, wood, 8, 'x', 4); s.out(b); s.solid(poly([(318, 134), (464, 114), (465, 120), (320, 141)]), wood, -1, 2, 1, .6)
    for x, y in ((334, 134), (372, 129), (410, 124), (448, 119)): s.post(x, y - 4, 5, 34, '#7c4e2c')
    s.solid(band([(330, 172), (292, 190), (270, 206)], 5, 4), wood, -1, 2, 1); s.barrel(388, 122, 20, 24); s.solid(blob([(404, 120), (402, 104), (414, 96), (428, 100), (432, 118)]), '#c8a878', -1, 5, 2); s.crate(420, 206, 28, 22); wheel(352, 196, 19, .42); s.bush(300, 178, 26, '#8c9444', 2); s.hill(226, 218, '#8c9044', 33, 3, 90, .7); s.light((.98, .96, .92), .3)
@place
def fork(s):
    s.sky(['#2c3468', '#545090', '#94689c', '#d88c88', '#f4c08c'], 140); s.stars(40, 60); s.streak(40, 44, 130, '#c87c94', 1); s.streak(300, 30, 150, '#a86c9c', 4); s.streak(190, 66, 90, '#e09c90', 2); s.range_(152, 46, 88, '#5c4c84', 12, None, .5); s.hill(148, 124, '#5c6c5c', 41, 6)
    t = box(424, 62, 34, 78); s.stones(t, '#7c7090', 11, 7, 4); s.line(t & (X > 446), INK, .35); s.out(t); s.solid(poly([(418, 64), (441, 24), (464, 64)]), '#5c3c60', -1, 9, 3)
    for y in (78, 104): w = s.arch(441, y + 10, 8, 14); s.glass(w, True, cell=4); s.lamp(441, y + 4, 30, '#ffb050', .6)
    s.hill(166, 146, '#70804c', 42, 6); s.path([(438, 140, 4), (400, 156, 8), (330, 172, 20), (240, 200, 60), (180, 246, 120)], '#a88468', 7); s.path([(60, 160, 4), (110, 174, 12), (170, 192, 34), (210, 214, 70)], '#a88468', 8); s.path([(480, 196, 20), (380, 200, 34), (260, 212, 60)], '#a88468', 9)
    s.post(348, 84, 8, 108, '#7c5438'); s.solid(poly([(344, 86), (352, 76), (360, 86)]), '#7c5438', -1, 2, 1)
    for y, f, l in ((96, 1, 52), (116, -1, 48), (136, 1, 40)): P = [(-14, 0), (l - 9, -1), (l, 7), (l - 9, 14), (-14, 14), (-10, 7)]; m = poly([(352 + f * a, y + b) for a, b in P]); s.boards(m, '#a87848', 7, 'x', y); s.out(m); s.flat(box(351, y + 6, 2, 2), '#d8d0d8')
    s.rock(326, 196, 30, 16, '#8c8494', 3, '#6c8448'); s.rock(372, 198, 22, 11, '#8c8494', 5); s.tree(16, 210, 168, '#4c6c48', '#4c3840', 17, .5); s.lamp(300, 150, 260, '#ff9c70', .35, 1.5); s.light((.78, .74, .92), .4)
def fortress(s, c='#8c8498'): s.stones(box(0, 0, W, 206), c, 25, 12, s.seed, None, .3)
@place
def gate(s):
    s.sky(['#1c2450', '#34407c', '#5c5c9c'], 90); s.stars(60, 60); fortress(s); top = (Y < 26) & ~((X // 26) % 2 == 0) | (Y < 12); s.sky(['#1c2450', '#2c386c'], 40) if False else None
    sky = Scene(9); sky.sky(['#1c2450', '#34407c', '#5c5c9c'], 60); sky.stars(120, 40); s.c[top] = sky.c[top]; s.line(edge(top) & ~top, ramp('#8c8498')[5])
    for x in (238, 470): t = box(x - 32, 0, 60, 214); s.stones(t, '#9c94a4', 19, 12, x); s.line(t & (X > x + 8), INK, .32); s.out(t)
    out = s.arch(354, 206, 150, 172, 1.05); s.stones(out, '#a89cac', 14, 9, 77); s.out(out); inn = s.arch(354, 206, 116, 150, 1.05); s.tone(inn, .32 - (Y - 60) / 500, '#3c3050'); s.line(edge(inn))
    bars = inn & (Y < 128) & (((X - 354) % 14 < 4) | (Y % 18 < 3)); tips = inn & (Y >= 128) & (Y < 137) & (np.abs((X - 354 + 5) % 14 - 7) >= 0) & (((X - 354) % 14 < 4 - (Y - 128) // 3)); s.tone(bars | tips, .5 - ((X - 354) % 14) * .06, '#7c7484'); s.torch(262, 96); s.torch(446, 96); s.banner(120, 40, 34, 82, '#a83844', 'tower'); s.banner(196, 34, 28, 70, '#a83844')
    s.cobbles(box(0, 196, W, 44), '#7c7488', 196, 4); s.torch(40, 90); s.crate(8, 206, 30, 26); s.barrel(56, 204); s.light((.60, .56, .80), .35)
@place
def yard(s):
    s.sky(['#6c8cb8', '#a0b4c8', '#dcd0b8'], 80); s.cumulus(120, 40, 50, '#e4dcdc', 4); w = (Y > 40 + ((X // 22) % 2) * 9) & (Y < 200); s.stones(w, '#a09488', 24, 12, 6, None, .3, '#7c8c50'); s.out(w); s.tone(box(0, 186, W, 60), .5 + (noise(5, 40, 6, 3) - .5) * .8, '#b8986c')
    s.boards(box(300, 78, 168, 9), '#8a5a34', 9, 'x', 2); s.out(box(300, 78, 168, 9)); s.boards(box(300, 132, 168, 8), '#8a5a34', 8, 'x', 3); s.out(box(300, 132, 168, 8))
    for i, x in enumerate(range(314, 466, 19)):
        k = i % 4
        if k == 0: s.solid(box(x - 1, 60, 3, 92), '#8a5c38', -1, 1, 1); s.solid(poly([(x - 5, 62), (x + .5, 42), (x + 6, 62)]), '#b0b8cc', -1, 4, 1)
        if k == 1: s.solid(poly([(x - 3, 92), (x + 4, 92), (x + 3, 150), (x + .5, 158), (x - 2, 150)]), '#b0b8cc', -1, 3, 1); s.solid(box(x - 8, 88, 18, 4), '#c89c40', -1, 1, 1); s.solid(box(x - 1, 72, 4, 16), '#6a4030', -1, 1, 1)
        if k == 2: s.solid(box(x - 1, 62, 3, 88), '#8a5c38', -1, 1, 1); s.solid(blob([(x, 62), (x + 12, 56), (x + 15, 70), (x + 11, 84), (x, 76)]), '#a4acc0', -1, 4, 1)
        if k == 3: m = blob([(x - 11, 90), (x, 86), (x + 11, 90), (x + 9, 110), (x, 122), (x - 9, 110)]); s.solid(m, '#b04038', -1, 5, 2); s.solid(disc(x, 102, 4), '#c89c40', -1, 2, 1)
    def dummy(x, y): s.post(x - 3, y - 74, 6, 76, '#7c5030'); s.solid(band([(x - 24, y - 52), (x + 24, y - 52)], 5), '#7c5030', -1, 2, 1); m = blob([(x - 13, y - 58), (x + 13, y - 58), (x + 12, y - 28), (x, y - 22), (x - 12, y - 28)]); s.solid(m, '#d0a860', -1, 5, 2, .5, True, .8, .8); s.solid(disc(x, y - 68, 9, 10), '#d8b878', -1, 5, 2, .5, True, .8, .6); s.line(m & ((Y == y - 46) | (Y == y - 34)), '#6a4030')
    dummy(26, 198); s.crate(100, 190, 34, 26); s.crate(106, 164, 22, 18); s.barrel(292, 192, 22, 28); s.crate(442, 204, 32, 26); s.rock(214, 190, 18, 7, '#948c88', 3); s.light((.96, .93, .92), .35)
@place
def hall(s):
    s.stones(box(0, 0, W, 186), '#7c748c', 30, 14, 8, None, .2)
    for x in (22, 161, 300, 439): o = s.arch(x, 150, 50, 118); s.solid(grow(o, 4), '#a098a8', -1, 4, 2, .5, True, .5, .4); s.glass(o, False, '#6c94c8', 9, diamond=True); s.tone(o & disc(x, 66, 11), .75, '#e0b050'); s.line(o & edge(disc(x, 66, 11)), INK); s.line(o & ((X - x) % 25 == 0), '#2c2030')
    for x in (92, 230, 369): s.column(x, 24, 192, 24, '#a89cac')
    s.boards(box(0, 0, W, 16), '#6a4634', 8, 'x', 3); s.out(box(0, 0, W, 16)); s.banner(346, 28, 46, 104, '#4c3c80', 'crown'); s.banner(70, 30, 42, 92, '#a03848', 'crown'); s.tiles(box(0, 188, W, 52), '#a49cac', '#5c5474', 188, 190); s.line(box(0, 187, W, 2)); m = poly([(170, 188), (236, 188), (300, 240), (110, 240)]); s.tone(m, .5 + np.sin(X * .7) * .05, '#a83844'); s.line(m & ~cv2.erode(m.astype(np.uint8), np.ones((3, 7))).astype(bool), '#d8a840')
    for x in (22, 161, 300, 439): s.rays(x, 64, 40, 160, .38, '#bcd4ff', .30)
    for x in (110, 388): s.torch(x, 118)
    s.light((.72, .72, .98), .4)
@place
def camp(s):
    s.sky(['#141a40', '#24306a', '#44489c', '#7c5c94'], 140); s.stars(130, 110); s.moon(94, 40, 14); s.range_(152, 56, 90, '#343c74', 21, None, .3); s.wood(156, 30, '#28405c', 24, 8); s.hill(156, 150, '#4c6454', 51, 5); s.hill(180, 176, '#54684c', 52, 4, 120, .8)
    def tent(x, y, w, h, c): L = poly([(x, y - h), (x - w * .5, y), (x + w * .16, y + 6)]); Q = poly([(x, y - h), (x + w * .16, y + 6), (x + w * .56, y - 6), (x + w * .36, y - h * .94)]); s.tone(L, .60 + np.sin(X * .32) * .08, c); s.tone(Q, .34 + np.sin(X * .3) * .06, c); s.line((L | Q) & (Y % 22 < 3), ramp('#e8d0a0')[4], .35); s.out(L | Q); d = poly([(x - 2, y - h * .72), (x - w * .20, y + 2), (x + w * .06, y + 4)]); s.tone(d, .5 - (Y - y) / 90, '#e09840'); s.shine(d); s.line(edge(d)); s.line(band([(x - w * .5, y), (x - w * .68, y + 6)], 1), '#c8b898'); s.lamp(x - w * .08, y - 8, 58, '#ffa848', .8)
    tent(404, 192, 104, 86, '#a05848'); tent(320, 176, 62, 50, '#6c7ca0'); tent(20, 184, 74, 62, '#a08c60')
    for a, b in ((-13, 9), (13, 8)): s.solid(band([(286 + a, 210 + b - 9), (286 - a, 203)], 5), '#6a4430', -1, 2, 1)
    for i in range(9): s.rock(286 + np.cos(i * .7) * 22, 212 + np.sin(i * .7) * 6, 9, 6, '#7c7484', i)
    s.flame(286, 206, 2.6, light=150, power=1.0); s.solid(band([(262, 212), (286, 168), (310, 212)], 2), '#7c5034', -1, 1, 1); s.solid(blob([(277, 180), (295, 180), (297, 190), (286, 196), (275, 190)]), '#4c4860', -1, 4, 1); s.light((.62, .62, .90), .35)
@place
def bridge(s):
    s.sky(['#5c84b4', '#8cacc8', '#c0ccd0', '#e8d8c0'], 150); s.cumulus(420, 58, 60, '#e8e0e0', 11); s.cumulus(70, 40, 40, '#e0dce4', 12); s.range_(176, 120, 120, '#8490b4', 31, 26, .6); s.fog(140, 26, '#e4e4e8', .7, 3); s.range_(214, 78, 100, '#5c7088', 36, None, .5); s.fog(188, 34, '#eceaec', .95, 7); s.fog(222, 30, '#f0eeee', .9, 9)
    for x0, d in ((-40, 1), (520, -1)): r = [(x0, 60), (x0 + d * 74, 88), (x0 + d * 84, 120), (x0 + d * 78, 160), (x0 + d * 92, 196), (x0 + d * 70, 250), (x0, 250)]; m = poly(r); f = noise(61 + x0, 22, 34, 3); s.tone(m, .3 + (f - .4) * .9 - (X - x0 - d * 40) * .003, '#8c7c74'); s.line(m & (np.abs(f - .5) < .02), INK, .6); s.out(m); g = m & (Y < 60 + (X - x0) * d * .5 + 0) if False else m & ~shift(m, 0, 7); s.tone(g, .5 + (noise(5, 4, 4, 1) - .5), '#6c8c4c')
    Yb = lambda x: 204 + ((x - 240) / 240)**2 * -16 + 6
    for x in range(-2, 482, 11): y = int(Yb(x)); m = poly([(x, y), (x + 9, y), (x + 11, y + 11), (x + 1, y + 11)]); s.solid(m, ['#a07848', '#8c6840', '#ac8450'][x // 11 % 3], -1, 3, 1, .5, True, .5, .6)
    for off, th in ((-44, 3), (-22, 2)): P = [(x, Yb(x) + off + 9 - ((x - 240) / 240)**2 * 26) for x in range(-20, 520, 30)]; s.solid(band(P, th), '#d0b078', -1, 1, 1)
    for x in range(6, 480, 33): y = Yb(x); s.solid(band([(x, y + 2), (x, y - 37 - ((x - 240) / 240)**2 * 26)], 1), '#c8a870', -1, 1, 1)
    for x in (42, 438): s.post(x, 118, 9, 92, '#7c5438')
    s.light((.98, .97, 1.0), .25)
@place
def tower(s):
    s.sky(['#1c1c4c', '#343878', '#6c5ca0', '#b87ca0'], 150); s.stars(100, 100); s.moon(70, 46, 20); s.streak(110, 84, 120, '#8c6ca8', 3); s.range_(166, 44, 80, '#3c3c74', 22, None, .4); s.wood(172, 40, '#2c4458', 44, 9); s.hill(172, 166, '#506850', 61, 5)
    t = (np.abs(X - 352) < 50 + np.clip(Y - 150, 0, 60) * .22) & (Y > 26) & (Y < 200); s.stones(t, '#8c84a0', 17, 10, 5, None, .28, '#54704c'); sh = np.clip((X - 352) / 52, -1, 1); s.line(t & (sh > .35) & (BAYER > .3), INK, .35); s.line(t & (sh > .7), INK, .45); s.out(t); c = poly([(290, 30), (352, -40), (414, 30)]); s.tone(c, .55 - (X - 352) / 130 + ((Y // 5 + X // 7) % 2) * .06, '#54407c'); s.line(c & (Y % 6 == 0), INK, .5); s.out(c); s.solid(box(294, 26, 116, 6), '#a098b0', -1, 2, 1)
    for i in range(13):
        a = -1.35 + i * .225; x = 352 + np.sin(a) * 49; y = 112 + np.cos(a) * 9 - i * 1.2
        m = [box(int(x) - 2, int(y), 5, 6) & ~box(int(x), int(y) + 2, 1, 2), box(int(x), int(y), 2, 9), box(int(x) - 2, int(y), 2, 8) | box(int(x), int(y), 3, 2), box(int(x), int(y), 1, 8) | box(int(x) - 2, int(y) + 3, 5, 2)][i % 4]; s.flat(m, '#a8f0ff'); s.shine(m)
    s.lamp(352, 118, 80, '#58b8e8', .8, 1.2); s.path([(330, 200, 60), (260, 214, 70), (180, 246, 110)], '#9c8c94', 5); s.rock(300, 208, 26, 16, '#8c84a0', 6, '#54704c'); s.rock(422, 212, 40, 22, '#8c84a0', 7, '#54704c'); s.tree(462, 214, 130, '#3c5c54', '#443444', 27, .5); s.bush(20, 212, 60, '#48644c', 5); s.light((.76, .74, 1.0), .35)
def shelf(s, x0, y0, w, h, rows, seed, c='#7c5034'):
    m = box(x0, y0, w, h); s.tone(m, .16, c); st = h / rows
    for i in range(rows): y = int(y0 + (i + 1) * st) - 3; s.books(x0 + 5, x0 + w - 5, y, st - 6, seed + i); b = box(x0, y, w, 4); s.tone(b, .58, c); s.line(box(x0 + 4, y + 4, w - 8, 1))
    for x in (x0, x0 + w - 5): s.post(x, y0, 5, h, c, -1, False)
    s.out(m); s.solid(box(x0 - 3, y0 - 5, w + 6, 6), c, -1, 2, 1, .6)
@place
def library(s):
    s.boards(box(0, 0, W, 190), '#5c4038', 12, 'y', 3); shelf(s, 288, 14, 92, 178, 5, 3); shelf(s, 388, 14, 96, 178, 5, 12); shelf(s, -14, 14, 100, 178, 5, 31); o = s.arch(161, 160, 96, 142); s.solid(grow(o, 5), '#8c7c84', -1, 4, 2, .5, True, .5, .4); s.glass(o, False, '#5c70a8', 12, diamond=True); s.line(o & (((X - 161) % 32 == 0) | (Y == 74)), '#2c2030'); shelf(s, 98, 150, 126, 42, 1, 40); s.moon(182, 52, 10)
    for y in range(20, 200, 15): s.solid(band([(252 + (y - 20) * .10, y), (272 + (y - 20) * .10, y)], 2), '#a87448', -1, 1, 1)
    for x in (250, 272): s.solid(band([(x, 10), (x + 19, 204)], 4), '#a87448', -1, 1, 1)
    s.boards(box(0, 192, W, 48), '#7c5438', 11, 'x', 7); s.line(box(0, 191, W, 2)); m = disc(190, 236, 190, 30); s.tone(m, .46 + np.sin(np.hypot((X - 190) / 6, (Y - 236))) * .08, '#7c3448'); s.line(m & ~disc(190, 236, 182, 27) & ~disc(190, 236, 190, 30) == 0, '#000000', 0); s.line(m & ~disc(190, 236, 184, 28), '#d0a048')
    for i, (x, h) in enumerate(((284, 5), (283, 5), (286, 4), (284, 5))): s.solid(box(x - 14, 200 - i * 6, 30 - i, h), ['#8c3438', '#34507c', '#40704c', '#b08c50'][i], -1, 3, 1)
    s.solid(box(283, 172, 4, 8), '#f0e4c8', -1, 1, 1); s.flame(285, 170, 1.0, light=96, power=.9); s.torch(236, 92, light=88) if False else None; s.rays(161, 60, 80, 170, .3, '#b0c4ff', .3); s.lamp(161, 90, 150, '#7c94e0', .5); s.light((.64, .56, .74), .45)
@place
def study(s):
    s.stones(box(0, 0, W, 190), '#7c6c80', 24, 12, 14, None, .2); s.boards(box(0, 0, W, 12), '#5c3c30', 6, 'x', 3); o = disc(161, 84, 54); s.solid(grow(o, 6), '#6a4a38', -1, 4, 2); w = Scene(5); w.sky(['#1c2456', '#3c4488', '#7c649c'], 130); w.stars(160, 130); s.c[o] = w.c[o]; s.keep |= o; s.moon(140, 62, 13)
    for a in (0, 1): s.solid((o) & ((np.abs(X - 161) < 2) if a else (np.abs(Y - 84) < 2)), '#6a4a38', -1, 1, 1, .5, False)
    for y in (58, 100): s.solid(box(300, y, 176, 5), '#8a5a38', -1, 2, 1, .6)
    s.books(306, 360, 58, 32, 3); s.books(410, 470, 58, 34, 9); C = ['#4c9cac', '#a85ca0', '#5ca05c', '#c89440', '#c05848']
    for i, x in enumerate((372, 388, 402)): s.solid(disc(x, 51, 6), C[i], -1, 4, 1); s.solid(box(x - 2, 38, 5, 9), '#b8d0d8', -1, 1, 1)
    for i, x in enumerate(range(312, 470, 20)): h = 14 + i * 5 % 9; c = C[(i * 2 + 1) % 5]; s.solid(blob([(x - 6, 98), (x + 6, 98), (x + 6, 98 - h * .7), (x + 2, 98 - h), (x - 2, 98 - h), (x - 6, 98 - h * .7)]), c, -1, 4, 1); s.solid(box(x - 2, 95 - h, 5, 5), '#a87448', -1, 1, 1)
    s.boards(box(0, 190, W, 50), '#6c4a3c', 11, 'x', 9); s.line(box(0, 189, W, 2)); d = box(296, 150, 184, 9); s.boards(d, '#9a6640', 9, 'x', 4); s.out(d)
    for x in (306, 462): s.post(x, 159, 10, 46, '#7c4e34')
    s.solid(blob([(334, 150), (324, 138), (328, 126), (340, 122), (352, 126), (356, 138), (346, 150)]), '#58b070', -1, 6, 2); s.solid(box(337, 108, 7, 15), '#b8dcd0', -1, 2, 1); s.solid(band([(341, 110), (362, 104), (378, 122), (380, 134)], 3), '#b8dcd0', -1, 1, 1); s.solid(blob([(372, 150), (370, 138), (380, 132), (390, 138), (388, 150)]), '#b060b0', -1, 5, 2); s.lamp(340, 136, 70, '#58e088', .7); s.solid(box(416, 142, 5, 8), '#f0e4c8', -1, 1, 1); s.flame(418, 140, 1.1, light=90)
    s.solid(poly([(430, 150), (462, 150), (458, 145), (434, 145)]), '#ece0c0', -1, 2, 1); s.solid(band([(24, 204), (44, 150), (64, 204)], 4), '#7c4e34', -1, 1, 1); s.solid(band([(8, 168), (84, 112)], 13, 9), '#c08c40', -1, 4, 2); s.solid(band([(12, 166), (22, 158)], 16), '#8a5c30', -1, 4, 2); m = disc(180, 228, 120, 14); s.tone(m, .5, '#4c3c78'); s.line(m & ~disc(180, 228, 114, 12), '#d0a048')
    s.lamp(161, 84, 120, '#8c94e8', .5); s.light((.66, .60, .84), .4)
@place
def peak(s):
    n = noise(71, 90, 44, 4); s.tone(np.ones((H, W), bool), .18 + n * .62 - Y / 600, ramp('#5c5c94', 6)); s.tone(n > .56, .2 + (n - .56) * 3.4, '#7c74ac', .8); s.tone((n < .4) & (Y < 150), .1 + n * .5, '#2c2c5c')
    def bolt(x, y, l, w, seed):
        r = np.random.default_rng(seed); P = [(x, y)]
        while P[-1][1] < y + l: a, b = P[-1]; P.append((a + r.uniform(-13, 13), b + r.uniform(8, 17)))
        for (a, b), (c, d) in zip(P[:-1], P[1:]): m = band([(a, b), (c, d)], w + 3); s.flat(m, '#8ca4ff'); s.shine(m)
        for (a, b), (c, d) in zip(P[:-1], P[1:]): m = band([(a, b), (c, d)], w); s.flat(m, '#ffffff'); s.shine(m)
        for i in range(2, len(P) - 2, 3): s.shine(s.flat(band([P[i], (P[i][0] + r.choice([-1, 1]) * 16, P[i][1] + 14), (P[i][0] + r.choice([-1, 1]) * 20, P[i][1] + 27)], 1), '#dce4ff'))
        s.lamp(x, y + l * .6, 170, '#94a8ff', .7)
    bolt(392, -4, 134, 3, 5); bolt(36, -4, 100, 2, 9); s.range_(196, 60, 80, '#2c3460', 29, 12, 0); s.fog(176, 22, '#7c80b0', .6, 4)
    for i in range(9): x = i * 62 - 30; m = box(x, 128, 38, 70); s.stones(m, '#8480a0', 19, 11, 80 + i); s.out(m); s.solid(box(x - 2, 123, 42, 6), '#a09cb8', -1, 2, 1, .6)
    m = box(0, 160, W, 40); s.stones(m, '#7c789c', 24, 12, 33); s.out(m); s.tiles(box(0, 196, W, 44), '#8c88a8', '#6c688c', 196, 200, 40); s.line(box(0, 195, W, 2)); s.solid(box(436, 74, 4, 66), '#6c5444', -1, 1, 1); f = poly([(440, 76), (478, 82), (468, 90), (480, 100), (440, 102)]); s.tone(f, .5 + np.sin(X * .4) * .2, '#a83c50'); s.out(f)
    for x, y in ((210, 216), (330, 226), (120, 230)): s.shine(s.flat(band([(x, y), (x + 9, y - 3), (x + 14, y + 2), (x + 26, y - 1)], 1), '#a8c0ff')); s.lamp(x + 12, y, 26, '#8ca4ff', .6)
    s.light((.80, .80, 1.0), .35)
def houses(s, y, seed, c='#5c4c74', roof='#4c3860', lit=.45, k=1.):
    r = np.random.default_rng(seed); x = -10
    while x < W:
        w = int(r.integers(34, 58) * k); h = int(r.integers(34, 74) * k); m = box(x, y - h, w, h); s.tone(m, .45 + (noise(seed + x, 9, 9, 2) - .5) * .4, c); s.line(m & (((X - x) % 14 == 0) | ((Y - y) % 17 == 0)), ramp('#4c3038')[1], .7); s.out(m); q = poly([(x - 4, y - h + 1), (x + w / 2, y - h - w * .62), (x + w + 4, y - h + 1)]); s.tone(q, .54 - (X - x - w / 2) / w * .5, roof); s.line(q & (Y % 5 == 0), INK, .4); s.out(q)
        for wx in range(x + 6, x + w - 8, 14):
            for wy in range(y - h + 7, y - 8, 17):
                if r.random() < lit: b = box(wx, wy, 6, 8); s.flat(b, '#ffc060'); s.shine(b); s.line(box(wx + 3, wy, 1, 8), INK); s.lamp(wx + 3, wy + 4, 16, '#ffa040', .5)
                else: s.flat(box(wx, wy, 6, 8), '#28203c')
        x += w
@place
def market(s):
    s.sky(['#141640', '#282c64', '#4c4080', '#7c5084'], 130); s.stars(80, 70); houses(s, 160, 6); s.cobbles(box(0, 158, W, 82), '#746884', 158, 6)
    def stall(x, y, w, c, goods):
        for a in (x + 2, x + w - 6): s.post(a, y - 84, 5, 86, '#7c5034')
        b = box(x - 2, y - 30, w + 4, 6); t = box(x, y - 26, w, 28); s.boards(t, '#8a5a38', 7, 'y', x); s.out(t); s.solid(b, '#a87444', -1, 2, 1, .6); n = 7; sw = (w + 16) / n
        for i in range(n): a = x - 8 + i * sw; m = poly([(a + (x + w / 2 - a) * .14, y - 100), (a + sw + (x + w / 2 - a - sw) * .14, y - 100), (a + sw, y - 74), (a, y - 74)]) | disc(a + sw / 2, y - 74, sw / 2, 5); s.tone(m, .62 - (Y - y + 100) / 90, c if i % 2 == 0 else '#e8dcc4'); s.line(edge(m))
        r = np.random.default_rng(abs(x))
        for i in range(x + 7, x + w - 6, 11): g = goods[r.integers(len(goods))]; s.solid(disc(i, y - 36, 4), g, -1, 3, 1); s.solid(box(i - 1, y - 45, 3, 6), '#c8dce0', -1, 1, 1); s.lamp(i, y - 36, 14, g, .5)
    stall(290, 194, 84, '#a83c44', ['#58b8c8', '#b868c0', '#68c070']); stall(392, 202, 100, '#3c5c9c', ['#e0a040', '#d86058', '#68b8b0']); stall(-22, 196, 74, '#4c8054', ['#c8a050', '#a868b0'])
    P = lambda a, b, d: [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + np.sin(t * np.pi) * d) for t in np.linspace(0, 1, 9)]
    for a, b, d in (((0, 58), (210, 40), 26), ((210, 40), (480, 62), 28)):
        L = P(a, b, d); s.line(band(L, 1), '#2c1c28')
        for i, (x, y) in enumerate(L[1:-1]): c = ['#ffb850', '#ff8860', '#ffd880'][i % 3]; m = disc(x, y + 7, 5, 6); s.tone(m, .7 - np.hypot(X - x, Y - y - 7) / 16, c); s.shine(m); s.line(edge(m)); s.lamp(x, y + 8, 56, c, .5)
    s.light((.66, .60, .86), .3)
@place
def ballroom(s):
    s.tone(np.ones((H, W), bool), .52 + ((X // 8 + Y // 8) % 2) * .05, '#6c4c80'); s.line((np.abs((X % 24) - 12) + np.abs((Y % 24) - 12) < 3), '#b08850', .6)
    for x in (20, 161, 302, 443):
        o = s.arch(x, 172, 62, 150, 1.0); s.solid(grow(o, 5), '#d0a858', -1, 3, 2, .5); w = Scene(int(x)); w.sky(['#1c2458', '#38488c', '#7c70a8'], 170); w.stars(150, 150); s.c[o] = w.c[o]; s.keep |= o; s.solid(o & ((np.abs(X - x) < 2) | ((Y - 40) % 44 < 3)), '#e0c078', -1, 1, 1, .6, False)
        for d in (-1, 1): m = poly([(x + d * 34, 18), (x + d * 2, 18), (x + d * 8, 60), (x + d * 24, 104), (x + d * 30, 176), (x + d * 44, 176), (x + d * 42, 18)]); s.tone(m, .46 + np.sin((X - x) * .7 + Y * .02) * .22, '#a03050', .5); s.out(m); s.solid(box(int(x + d * 27 - 6), 104, 13, 4), '#e0b050', -1, 1, 1)
    s.solid(box(0, 0, W, 12), '#c09850', -1, 3, 2); s.solid(box(0, 176, W, 14), '#d8c8c0', -1, 3, 2, .5, True, .5, .3); s.tiles(box(0, 190, W, 50), '#d8c8b8', '#7c5474', 190, 190, 36)
    s.line(band([(232, 0), (232, 26)], 1), '#e0b050')
    for w, y in ((34, 48), (20, 34)): s.solid(disc(232, y, w, 5) & ~disc(232, y - 3, w - 3, 4), '#e0b050', -1, 2, 1); [(s.solid(box(int(232 + np.cos(a) * w) - 1, int(y + np.sin(a) * 4) - 7, 3, 6), '#f4ecd8', -1, 1, 1), s.flame(232 + np.cos(a) * w, y + np.sin(a) * 4 - 8, .7, light=40, power=.5)) for a in np.linspace(.2, 2.94, 6)]
    def guest(x, y, c, k, dress): m = blob([(x - 5, y - 60 * k), (x + 5, y - 60 * k), (x + 9, y - 40 * k), (x + (17 if dress else 8), y), (x - (17 if dress else 8), y), (x - 9, y - 40 * k)]); s.solid(m, c, -1, 5, 2, .4); s.solid(disc(x, y - 67 * k, 6, 7), '#d8b8a8', -1, 3, 1, .45); s.solid(disc(x + 1, y - 71 * k, 7, 5), '#3c2c40', -1, 3, 1); s.flat(box(int(x) - 5, int(y - 68 * k), 10, 3), '#f0d070')
    guest(332, 194, '#4c70a0', 1, True); guest(356, 196, '#40344c', 1.06, False); guest(456, 198, '#5c8c6c', 1.05, True); guest(108, 192, '#8c5c98', .95, True) if False else None
    s.lamp(232, 60, 170, '#ffc878', .5, 1.4); s.light((.74, .68, .86), .3)
@place
def vault(s):
    s.stones(box(0, 0, W, 200), '#6c687c', 34, 17, 19, None, .22); x, y = 350, 100; s.solid(disc(x, y, 92), '#847c90', -1, 8, 3, .5, True, .6, .5); s.solid(disc(x, y, 80), '#4c4860', -1, 6, 2); d = disc(x, y, 74); ang = np.arctan2(Y - y, X - x); rr = np.hypot(X - x, Y - y); s.tone(d, .48 - ((X - x) + (Y - y)) / 420 + (np.floor(rr / 3) % 2) * .03, '#8c90a4', .8); s.out(d)
    for r in (62, 34): s.line(d & (np.abs(rr - r) < 1.2), INK, .8); s.line(d & (np.abs(rr - r - 2) < .8), '#c8ccd8', .6)
    for a in np.arange(0, 6.2, np.pi / 6): s.solid(disc(x + np.cos(a) * 68, y + np.sin(a) * 68, 4), '#c0a058', -1, 3, 1); 
    for a in np.arange(.26, 6.2, np.pi / 3): s.solid(band([(x + np.cos(a) * 38, y + np.sin(a) * 38), (x + np.cos(a) * 58, y + np.sin(a) * 58)], 8), '#a4a8bc', -1, 3, 1)
    for a in np.arange(.5, 6.6, np.pi / 2.5): s.solid(band([(x, y), (x + np.cos(a) * 30, y + np.sin(a) * 30)], 5, 4), '#d0a444', -1, 2, 1); s.solid(disc(x + np.cos(a) * 30, y + np.sin(a) * 30, 5), '#d0a444', -1, 3, 1)
    s.solid(disc(x, y, 10), '#e0b850', -1, 5, 2); s.flat(disc(x, y - 1, 2), INK); s.flat(box(x - 1, y, 3, 6), INK)
    for hx in (252, 262): s.solid(box(hx, 60 if hx == 252 else 60, 12, 24), '#5c5870', -1, 3, 1); s.solid(box(hx, 120, 12, 24), '#5c5870', -1, 3, 1)
    for px in (18, 214): s.column(px, 10, 200, 30, '#7c7890')
    s.torch(118, 82, light=120); s.torch(462, 82, light=90); s.cobbles(box(0, 196, W, 44), '#646078', 196, 9, 1.4); s.line(box(0, 195, W, 2)); r = np.random.default_rng(4)
    for _ in range(46): a, b = 424 + r.normal(0, 22), 214 - abs(r.normal(0, 7)); s.solid(disc(a, b, 4, 2), '#e8b840', -1, 2, 1)
    s.crate(52, 200, 30, 20, '#7c5434'); s.light((.58, .55, .78), .35)
@place
def stage(s):
    s.boards(box(0, 0, W, 180), '#4c3040', 14, 'y', 5); w = Scene(3); w.sky(['#3c4c8c', '#7c7cb4', '#d8a4a0'], 160); w.hill(130, 140, '#6c8c6c', 3, 8); w.tree(230, 170, 110, '#5c8450', '#5c4038', 4, .6); w.moon(120, 50, 16); o = box(92, 26, 296, 156); s.c[o] = w.c[o]; s.line(o & ((X % 74) < 1), INK, .4)
    for x0, x1, d in ((-10, 108, 1), (330, 490, -1)): q = (x1 if d > 0 else x0); m = (X >= x0) & (X < x1) & (Y < 188) & ((X < q - np.clip(np.abs(Y - 128), 0, 60) * -.0 - np.exp(-((Y - 120) / 26)**2) * 26) if d > 0 else (X > q + np.exp(-((Y - 120) / 26)**2) * 26)); t = .44 + np.sin(X * .42 + np.sin(Y * .03) * 1.2) * .26; s.tone(m, t, '#a82c3c', .5); s.out(m); s.line(m & (Y > 180), '#d8a840')
    m = (Y < 34 + np.abs(np.sin(X * np.pi / 80)) * 15); s.tone(m, .5 + np.sin(X * .4) * .1 - np.abs(np.cos(X * np.pi / 80)) * .22, '#b83040', .5); s.line(m & ~shift(m, 0, -4), '#e0b048'); s.out(m); s.solid(box(0, 0, W, 9), '#c89840', -1, 3, 1)
    for x in (72, 336): s.solid(box(x, 118, 22, 6), '#e0b048', -1, 2, 1)
    s.boards(box(0, 184, W, 36), '#a87444', 12, 'x', 8); s.line(box(0, 183, W, 2)); s.solid(box(0, 218, W, 6), '#c89840', -1, 2, 1); s.tone(box(0, 224, W, 16), .2, '#4c2c3c')
    for x in range(20, 480, 40): s.solid(disc(x, 219, 7, 5) & (Y < 220), '#d8a840', -1, 2, 1); s.shine(s.flat(disc(x, 215, 3, 2), '#fff0b0')); s.lamp(x, 206, 52, '#ffc870', .5)
    for a, y, c in ((-6, 0, '#fff0c0'),): m = (Y > 20) & (np.abs(X - 250 - (Y - 190) * -.3) < 14 + (Y - 20) * .20) & (Y < 200); s.c[m & (BAYER > .55)] = (s.c * .72 + rgb(c) * .28)[m & (BAYER > .55)]
    s.light((.84, .76, .86), .4)
@place
def roofs(s):
    s.sky(['#141a48', '#283474', '#4c4c90', '#9c6c94', '#d89488'], 170); s.stars(120, 100); s.moon(120, 50, 24); s.streak(200, 60, 130, '#6c5c98', 4); s.streak(20, 92, 110, '#8c6898', 6); houses(s, 176, 16, '#44406c', '#3c3464', .3, .8); s.fog(166, 20, '#8c6c9c', .5, 3); houses(s, 206, 25, '#5c4c74', '#54385c', .4, 1.1)
    for x, y, h in ((394, 108, 46), (430, 120, 34)): m = box(x, y, 24, h + 60); s.stones(m, '#94606c', 9, 6, x); s.out(m); s.solid(box(x - 3, y - 4, 30, 6), '#a89ca8', -1, 2, 1); [s.solid(box(x + 4 + i * 9, y - 11, 6, 8), '#b06850', -1, 2, 1) for i in (0, 1)]; [s.line(disc(x + 10 + i * 3 + np.sin(i) * 4, y - 18 - i * 11, 4 + i * 2, 3 + i) & (BAYER > .45), '#8c84ac', .5) for i in range(5)]
    top = 176 + np.abs(X - 330) * .06; m = Y > top; r = np.random.default_rng(3); C = ramp('#8c4c58'); s.c[m] = C[0]; row = 0; yy = 176.
    while yy < H + 10:
        k = 7 + row * 1.5; w = 15 + row * 2.4
        for i in range(-2, int(W / w) + 3): x = i * w + (row % 2) * w / 2; b = m & (X >= x) & (X < x + w - 1) & (Y >= yy + np.abs(X - 330) * .06) & ((Y < yy + k * .62 + np.abs(X - 330) * .06) | disc(x + w / 2 - .5, yy + k * .6 + np.abs(x - 330) * .06, w / 2, k * .5)); v = .46 + r.uniform(-.14, .14); s.tone(b, np.where(Y < yy + 2 + np.abs(X - 330) * .06, v + .2, v - (Y - yy) / k * .1), C, .6)
        yy += k; row += 1
    s.solid((Y > top - 5) & (Y <= top), '#b06c68', -1, 2, 1, .6); s.solid(blob([(300, 172), (296, 160), (302, 152), (304, 145), (308, 149), (312, 145), (314, 153), (318, 162), (316, 173)]), '#1c1828', -1, 2, 1, .4, False); s.line(band([(316, 171), (326, 174), (328, 164)], 2), '#1c1828'); s.lamp(120, 60, 220, '#8c9ce0', .4, 1.5); s.light((.76, .72, .96), .35)
def trunk(s, x, w, c, seed, y=214, side=-1, roots=True):
    e0, e1 = rough(seed, 30, w * .12)[Y], rough(seed + 1, 34, w * .12)[Y]; fl = np.clip((Y - y + 40) / 40, 0, 1)**2 * w * .5 if roots else 0; m = (X > x - w / 2 + e0 - fl) & (X < x + w / 2 + e1 + fl) & (Y < y + (np.sin(X * .3 + seed) * 3)); g = noise(seed + 3, 5, 46, 3); t = .46 - (X - x) / w * .42 * -side * 1 + (g - .5) * .9; s.tone(m, t, c, .7); s.line(m & (np.abs(g - .42) < .022), INK, .6); s.out(m); return m
@place
def forest(s):
    s.sky(['#d8e4a0', '#a8cc90', '#6ca080', '#487868'], 190); r = np.random.default_rng(5)
    for c, n, w in (('#7cac88', 15, 7), ('#548470', 10, 12), ('#3c6458', 6, 20)):
        for i in range(n): x = (i + r.uniform(.1, .9)) * W / n; m = (np.abs(X - x + np.sin(Y * .02 + i) * 4) < w / 2 * (1 + np.clip(Y - 150, 0, 60) / 90)) & (Y < 196); s.tone(m, .5 - (X - x) / w * .3, c, .6)
        s.fog(176, 26, '#b8d8a8', .28, n)
    for x, l in ((210, .5), (290, .42), (130, .6)): s.rays(x, -6, 26, 200, -l, '#f4f4b8', .34)
    s.hill(190, 184, '#5c8448', 71, 6, 90); s.path([(236, 182, 10), (214, 194, 26), (170, 212, 66), (120, 246, 130)], '#8c7850', 6)
    trunk(s, 414, 58, '#7c5a44', 3, 212); trunk(s, 14, 46, '#6c4c40', 8, 208); s.solid(band([(400, 74), (360, 50), (322, 52), (300, 40)], 9, 2), '#7c5a44', -1, 3, 1); s.solid(band([(28, 60), (58, 36), (90, 34)], 8, 2), '#6c4c40', -1, 3, 1)
    for i in range(34): x = r.uniform(0, W); y = 22 * r.random()**.6 + abs(x - 200) / 200 * 26; q = r.uniform(9, 20); j = noise(100 + i, 3, 3, 1); b = np.hypot(X - x, (Y - y) * 1.2) / q + (j - .5) * .7 < 1; s.tone(b, .40 + ((x - X) * .3 + (y - Y)) / q * .22 + (j - .5) * .5, ['#4c8444', '#5c9448', '#3c7048'][i % 3], .5)
    for x, y, q in ((392, 196, 7), (402, 200, 5), (436, 200, 6), (42, 204, 5)): s.solid(box(x - 2, y - 2, 4, 8), '#ecdcc0', -1, 1, 1); s.solid(disc(x, y - 2, q, q * .7) & (Y < y), '#c84c40', -1, 2, 1); s.flat(box(x - 2, y - 5, 2, 1), '#fff0e0')
    s.ferns(208, '#5c9048', 6, 9, 22); s.ferns(236, '#48783c', 9, 14, 22); s.rock(332, 200, 34, 18, '#8c948c', 4, '#6c9848'); s.light((.92, .94, .84), .4)
@place
def river(s):
    s.sky(['#5878b0', '#94a4c4', '#dcb8b4', '#f4d0a4'], 128); s.cumulus(120, 54, 50, '#ecd0cc', 6); s.cumulus(330, 40, 44, '#e4c4cc', 9); s.range_(132, 44, 84, '#7484b0', 45, None, .5); s.wood(140, 42, '#40685c', 33, 9); s.wood(144, 30, '#34584c', 34, 10); s.tone(box(0, 140, W, 5), .5, '#7c9450'); s.water(Y >= 144, 144, '#5880a8', .62, 5); m = s.hill(204, 212, '#7c9448', 81, 5, 100); s.tree(404, 216, 190, '#7ca048', '#6a4c3c', 36, .66)
    r = np.random.default_rng(8)
    for i in range(46): x = 330 + r.random() * 146; y = 60 + r.random() * 50; l = 20 + r.random() * 46; s.line(band([(x, y), (x + 3, y + l * .5), (x + 1, y + l)], 1) & (BAYER > .2), ramp('#8cac4c')[2 + i % 4])
    for cx in (18, 300): 
        for i in range(12): x = cx + r.integers(-20, 20); h = r.integers(22, 48); s.line(band([(x, 214), (x + r.integers(-5, 6), 214 - h)], 1), '#6c8c40'); s.solid(box(int(x + r.integers(-4, 5)), int(214 - h - 5), 3, 9), '#8a5430', -1, 1, 1, .5, False) if i % 2 else None
    for x, y, w in ((206, 178, 26), (256, 190, 20), (160, 166, 16)): s.rock(x, y, w, w * .4, '#9098a4', x)
    s.rock(346, 216, 34, 16, '#9098a4', 5, '#7c9c4c'); s.light((.96, .92, .95), .3)
@place
def chapel(s):
    s.sky(['#10143c', '#1c2860', '#3c4888', '#5c6ca0'], 170); s.stars(190, 150); s.moon(296, 40, 17); s.range_(176, 34, 90, '#28345c', 52, None, .2); s.wood(182, 34, '#20384c', 41, 9)
    top = 70 + np.abs(rough(91, 26, 46, 0, 4)) + np.where(np.abs(X[0] - 161) < 70, -40, np.abs(X[0] - 161) * .12); w = (Y > top[X]) & (Y < 202); holes = np.zeros((H, W), bool)
    for x, ww, h in ((161, 74, 142), (62, 44, 104), (262, 44, 104), (356, 50, 104)): holes |= s.arch(x, 178, ww, h, 1.3)
    s.stones(w & ~holes, '#8890a8', 19, 10, 12, None, .28, '#587c5c'); s.out(w & ~holes); rim = grow(holes, 5) & ~holes & w; s.tone(rim, .66, '#a0a8bc'); s.line(edge(holes) & w); s.line(rim & (((X + Y) // 8) % 4 == 0) & (BAYER > .3), INK, .6)
    t = s.arch(161, 178, 74, 142, 1.3); m = t & ((np.abs(X - 161) < 2) | (np.abs(np.hypot(X - 161, Y - 72) - 17) < 1.6)) & (Y < 150 + 0); s.solid(m, '#a0a8bc', -1, 1, 1); q = np.arctan2(Y - 72, X - 161); g = t & (np.hypot(X - 161, Y - 72) < 15); s.tone(g, .5 + np.sin(np.floor(q * 4 / np.pi) * 5) * .2, '#c05868'); s.tone(g & (np.floor(q * 4 / np.pi) % 2 == 0), .55, '#4c88c0'); s.line(g & (np.abs(np.sin(q * 2)) < .1), INK); s.shine(g)
    s.hill(192, 190, '#4c6858', 92, 4, 80); s.tiles(poly([(110, 200), (260, 200), (330, 240), (30, 240)]), '#7c849c', '#5c6480', 200, 170, 34)
    for x, y, h, k in ((416, 210, 38, 0), (452, 216, 32, 1), (326, 204, 26, 2), (14, 212, 36, 1)):
        m = (box(x - 11, y - h, 22, h) & ~(box(x - 11, y - h, 22, 9))) | disc(x, y - h + 10, 11, 10) if k != 1 else box(x - 3, y - h, 7, h) | box(x - 10, y - h + 8, 21, 6); s.solid(m, '#8c90a8', -1, 5, 2, .5, True, .6, .6); s.line(box(x - 5, y - h + 14, 10, 1) | box(x - 5, y - h + 18, 8, 1), INK, .6) if k != 1 else None
    s.solid(band([(400, 80), (380, 110), (392, 150), (376, 190)], 3, 1), '#4c7c50', -1, 1, 1, .5, False); r = np.random.default_rng(6)
    for _ in range(90): x, y = 384 + r.normal(0, 9), r.uniform(74, 192); s.line(disc(x, y, 2, 1.6), ramp('#5c8c58')[r.integers(1, 5)])
    s.solid(box(404, 194, 6, 9), '#e8dcc0', -1, 1, 1); s.flame(406, 191, 1.0, light=70, power=.9); s.lamp(200, 120, 260, '#90a4e8', .35, 1.4); s.light((.78, .80, 1.02), .35)
@place
def heartwood(s):
    g = noise(101, 26, 80, 4); s.tone(np.ones((H, W), bool), .42 + (g - .5) * 1.0 - np.abs(X - 200) / 900, '#6c4838'); s.line(np.abs((g * 9) % 1 - .5) < .05, INK, .5)
    o = blob([(161, 20), (236, 34), (284, 92), (274, 160), (240, 206), (80, 206), (46, 156), (42, 88), (88, 32)]); w = Scene(8); w.sky(['#e8f0a8', '#b4d890', '#78b084'], 200)
    w.hill(176, 170, '#8cb45c', 5, 5); w.path([(180, 172, 5), (190, 184, 14), (160, 208, 50)], '#c8b078', 4); w.tree(90, 200, 150, '#7cac54', '#5c5040', 3, .7); w.tree(236, 196, 150, '#6c9c4c', '#5c5040', 5, .6); w.fog(178, 22, '#e0f0b8', .5, 4); s.c[o] = w.c[o]; s.keep |= o
    for k, c in ((9, '#a87450'), (4, '#6c4434')): r = grow(o, k) & ~o; s.tone(r, .55 + (161 - X) / 400 + (g - .5) * .8, c)
    s.line(edge(grow(o, 9))); s.line(edge(o)); s.lamp(161, 110, 190, '#d8f0a0', .7, 1.2)
    for P, a, c in (([(300, -10), (318, 60), (300, 130), (330, 200), (300, 226)], 26, '#8a5c44'), ([(480, 40), (430, 90), (440, 150), (404, 196), (372, 214)], 30, '#7c5040'), ([(-10, 90), (20, 140), (10, 190), (46, 216)], 24, '#7c5040'), ([(390, -10), (400, 40), (460, 70)], 16, '#8a5c44')): m = band(P, a * .6, a); s.tone(m, .5 + (g - .5) * 1.1, c); d = m & ~shift(m, -5, -2); s.tone(d, .24 + (g - .5) * .5, c); s.line(m & ~shift(m, 1, 1), ramp(c)[4]); s.out(m)
    s.hill(200, 202, '#5c8044', 104, 4, 80); r = np.random.default_rng(12)
    for x, y, c in ((348, 66, '#60e8c0'), (366, 104, '#60e8c0'), (352, 150, '#80f0a0'), (430, 60, '#60e8c0'), (456, 130, '#80f0a0'), (20, 60, '#60e8c0')):
        for k in range(4): a, b = x + r.integers(-10, 11), y + r.integers(-7, 8); s.solid(disc(a, b, 5, 3) & (Y <= b), c, -1, 2, 1); s.shine(disc(a, b, 5, 3) & (Y <= b)); s.solid(box(a - 1, b, 2, 4), '#d8ecd0', -1, 1, 1, .5, False)
        s.lamp(x, y, 54, c, .7)
    s.ferns(232, '#5c9048', 16, 10, 20); s.light((.66, .60, .66), .35)
@place
def lake(s):
    s.sky(['#2c3c7c', '#5c60a4', '#a87cac', '#e89c9c', '#f8d0a0'], 124); s.stars(40, 40); s.moon(290, 82, 13, '#fff0c8'); s.streak(60, 52, 140, '#c884a4', 2); s.streak(340, 40, 120, '#9870a8', 5); s.range_(128, 84, 96, '#6464a0', 63, 14, .5); s.range_(130, 40, 70, '#4c4c84', 65, None, .4); s.wood(132, 20, '#38446c', 71, 8); s.water(Y >= 130, 130, '#5c68a0', .72, 9); s.line((Y >= 132) & (np.abs(X - 290 + np.sin(Y * .9) * 5) < 9 + (Y - 130) * .06) & (noise(3, 24, 2, 2) > .5), '#fff0c8', .7)
    s.hill(206, 214, '#64784c', 111, 4, 90); s.tree(438, 218, 170, '#54745c', '#4c3c48', 47, .5); m = box(332, 184, 70, 5)
    for i in range(6): s.solid(poly([(306 + i * 9, 196 - i * 3), (350 + i * 7, 196 - i * 3), (350 + i * 7, 199 - i * 3), (306 + i * 9, 199 - i * 3)]), '#9c7450', -1, 2, 1, .5, True, .5, .5)
    for x, y in ((312, 206), (350, 206), (356, 192)): s.post(x, y - 22, 4, 26, '#7c5438')
    r = np.random.default_rng(3)
    for i in range(14): x = 24 + r.integers(-22, 26); h = r.integers(24, 50); s.line(band([(x, 214), (x + r.integers(-5, 6), 214 - h)], 1), '#7c8c54')
    for x, y in ((190, 158), (226, 172), (150, 176), (250, 150)): s.solid(disc(x, y, 9, 2.4), '#5c8c60', -1, 3, 1); s.flat(disc(x + 2, y - 2, 2, 1.6), '#f0b0c8')
    s.light((.92, .86, .98), .3)
@place
def door(s):
    s.sky(['#141448', '#2c2c78', '#5c4c98', '#a46ca4', '#e8a098'], 156); s.stars(190, 130); q = (np.abs(Y - (112 - X * .22) + (noise(7, 40, 40, 3) - .5) * 46) < 20); s.c[q & (BAYER > .62)] = s.c[q & (BAYER > .62)] * .6 + rgb('#c8b8f0') * .4; s.range_(170, 40, 100, '#443c80', 73, None, .5); s.hill(172, 166, '#586c5c', 121, 6, 130); s.path([(430, 164, 4), (380, 176, 12), (270, 190, 44), (165, 208, 84), (150, 246, 170)], '#a48c9c', 8)
    for x, y, w, h, k in ((336, 196, 26, 74, 3), (378, 188, 22, 58, 5), (432, 200, 34, 92, 9), (22, 194, 28, 80, 4)):
        s.rock(x, y, w, h, '#8c84a4', k, '#5c7c60')
        for i in range(2): m = [box(x - 3, int(y - h * .6) + i * 14, 6, 6) & ~box(x - 1, int(y - h * .6) + 2 + i * 14, 2, 2), box(x - 1, int(y - h * .6) + i * 14, 2, 9) | box(x - 3, int(y - h * .6) + 2 + i * 14, 6, 2)][(i + k) % 2]; s.flat(m, '#a8d8ff'); s.shine(m)
        s.lamp(x, y - h * .5, 46, '#70a8f0', .7)
    s.hill(214, 220, '#64784c', 122, 5, 90, 1.4); r = np.random.default_rng(9)
    for _ in range(40): x, y = r.integers(0, W), r.integers(212, 238); s.flat(disc(x, y, 1.5), ['#f0c8e0', '#f4e8a0', '#b8c8ff'][r.integers(3)])
    s.lamp(159, 120, 150, '#ffd080', .5); s.light((.80, .78, 1.0), .3)
@place
def throne(s):
    s.stones(box(0, 0, W, 190), '#5c5480', 30, 15, 27, None, .2)
    for x in (68, 161, 420): o = s.arch(x, 158, 48, 134, 1.3); s.solid(grow(o, 4), '#8c84a8', -1, 4, 2, .5, True, .5, .4); s.glass(o, False, '#4c78c0', 10, diamond=True); d = np.floor((Y - 30) / 26) % 3; s.tone(o & disc(x, 60, 12), .7, '#d85870'); s.tone(o & disc(x, 60, 6), .8, '#f0d070'); s.line(o & (edge(disc(x, 60, 12)) | edge(disc(x, 60, 6)) | ((X - x) % 24 == 0)), '#241c34')
    for x in (20, 114, 210, 470): s.column(x, 14, 196, 24, '#9890b4')
    s.solid(box(0, 0, W, 14), '#7c749c', -1, 3, 2)
    for x, c in ((232, '#7c3458'), (374, '#7c3458')): s.banner(x, 20, 30, 116, c, 'crown')
    s.tiles(box(0, 192, W, 48), '#8c88b0', '#4c4474', 192, 240)
    for i, (w, y) in enumerate(((150, 206), (122, 198), (96, 190))): s.solid(box(316 - w // 2, y - 8, w, 9), '#a098bc', -1, 4, 2, .55, True, .5, .3)
    m = poly([(290, 182), (342, 182), (380, 240), (200, 240)]); s.tone(m, .5 + np.sin(Y * .6) * .06, '#a02c48'); s.line(m & ~cv2.erode(m.astype(np.uint8), np.ones((3, 7))).astype(bool), '#e0b050')
    b = poly([(286, 184), (282, 70), (292, 48), (300, 62), (316, 34), (332, 62), (340, 48), (350, 70), (346, 184)]); s.solid(b, '#c8983c', -1, 7, 3, .5, True, .6, .4); q = blob([(296, 160), (294, 84), (316, 62), (338, 84), (336, 160)]); s.tone(q, .5 + ((X + Y) % 16 < 2) * -.12 + ((X - Y) % 16 < 2) * -.12, '#a83050'); s.line(edge(q)); s.solid(box(286, 146, 60, 14), '#b83858', -1, 4, 2); 
    for x in (278, 342): s.solid(box(x, 126, 12, 58), '#c8983c', -1, 3, 1); s.solid(disc(x + 6, 124, 8), '#e0b450', -1, 4, 2)
    s.solid(disc(316, 46, 5), '#58b8e8', -1, 2, 1)
    for x in (68, 161): s.rays(x, 60, 36, 150, .42, '#a8c4ff', .28)
    for x in (262, 378): s.solid(box(x - 2, 140, 4, 60), '#b08840', -1, 1, 1); s.solid(box(x - 9, 136, 18, 5), '#c89840', -1, 2, 1); s.flame(x, 133, 1.8, light=96)
    s.light((.74, .68, .98), .35)
