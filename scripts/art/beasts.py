"""The animals. As in an old workshop, their lines were followed by hand, point by point, over scans of medieval manuscripts, and then painted with the kit.
Sources (all public domain, from Wikimedia Commons): Jacob van Maerlant, Der naturen bloeme, The Hague, KB, KA 16, Flanders, about 1350:
  spider: fol. 130r (Aranea). The original has six legs; two were added.
  wolf: fol. 58v (a standing animal, for the pose) and fol. 62v (Lintisius, the child of a dog and a wolf, for the coat).
  bear: fol. 71v (Ursus).
The dragon is a new drawing. Its crest, wings and spots follow a dragon in the Belles Heures (The Metropolitan Museum of Art, CC0)."""
import os
from things import *
from scriptorium import trace

def over(k, o, z):
    """turns points of a scan into units of the kit: o is the point of the scan that lies on the foot of the animal"""
    o = np.array(o, float)
    return lambda *P, **q: spline((np.array(P, float) - o) * z, closed=q.get('closed', True), per=12)

def leg(P, W):
    P = spline(np.array(P, float), per=16); w = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(W)), W); return [ribbon(P, w)] + [circle(P[i], w[i], 20) for i in range(0, len(P), 6)]

def spider(p, at):
    k = Kit(p, at, .047, lw=.25); o = np.array([430, 668.0]); pt = over(k, o, 1); L = [[(300, 225), (262, 175), (212, 128), (130, 180), (52, 232)], [(466, 215), (470, 160), (440, 118), (350, 70), (262, 38)], [(600, 305), (632, 250), (655, 225), (722, 270), (800, 322)], [(575, 455), (596, 486), (640, 488), (730, 445), (806, 412)], [(268, 480), (284, 520), (276, 548), (180, 574), (78, 592)], [(425, 495), (462, 540), (470, 572), (370, 610), (272, 640)], [(380, 205), (350, 130), (300, 96), (200, 90), (120, 60)], [(510, 485), (560, 545), (600, 566), (660, 590), (716, 640)]]
    for i in (6, 7, 0, 1, 2, 3, 4, 5):
        P = np.array(L[i], float) - o; P[-1, 1] = min(P[-1, 1], -6); form(k, joined(k, leg(P, [15, 12, 11.5, 10, 8])), 'umber', width=14, lo=1.1); k.line(spline(P[1:] + [-2, -3], per=12), 1.1, 'white', 'lift', .9)
        e, d = P[-1], unit(P[-1] - P[-2])
        for t in (-.6, 0, .6): c, s = np.cos(t), np.sin(t); k.line([e, e + np.array([d[0] * c - d[1] * s, d[0] * s + d[1] * c]) * 17], 1.3, 'ink', 'taper')
    m = k.fill(pt((76, 354), (130, 310), (200, 262), (300, 222), (400, 206), (500, 214), (574, 256), (622, 310), (634, 372), (610, 430), (560, 466), (470, 492), (370, 497), (290, 482), (215, 448), (150, 400)), 'umber', width=60, lo=.9)
    for a in (((322, 218), (350, 290), (352, 380), (318, 490)), ((405, 208), (436, 290), (436, 390), (396, 494)), ((512, 220), (548, 300), (546, 380), (506, 486))):
        P = spline(np.array(a, float) - o, per=16); k.line(P + [11, 0], 1.0, 'ink', 'swell'); k.line(P, 2.0, 'white', 'lift', .95)
    k.line(pt((228, 252), (262, 310), (264, 380), (226, 446), closed=False), 1.3, 'ink', 'swell')
    for x, y in ((228, 284), (246, 312), (258, 346), (258, 382), (244, 412), (224, 434)): k.dot(np.array([x, y]) - o, 5.6, 'white')
    k.line(pt((186, 288), (222, 318), (236, 356), (222, 398), (188, 420), closed=False), 1.0, 'ink', 'swell')
    for x, y in ((186, 334), (182, 386)): k.fill(circle(np.array([x, y]) - o, 13, ry=10), 'white', width=4, w=k.lw * .7); k.dot(np.array([x - 4, y]) - o, 5, 'sable')
    k.line(pt((200, 340), (234, 372), (226, 380), closed=False), 1.3, 'white', 'lift'); k.line(pt((132, 348), (148, 362), (146, 378), closed=False), 1.4, 'vermilion', 'swell'); k.fill([circle(np.array([608, 358]) - o, 18), circle(np.array([612, 360]) - o, 8)], 'white', width=4, w=k.lw * .7)

def foot(k, x, y, d=-1, w=30, h=17, claws=4):
    """a paw with its claws, as one outline: x, y is the heel at the ground, d the side of the toes"""
    return smooth((x + d * -w * .32, y - h * 1.5), (x + d * w * .22, y - h * 1.35), (x + d * w * .8, y - h * .75), (x + d * w * 1.25, y - h * .2), (x + d * w * 1.2, y), (x, y + 1), (x + d * -w * .4, y - h * .3))

def wolf(p, at, z=.0585):
    """after fol. 58v (the pose) and fol. 62v (the grey coat and the hair on the neck)"""
    k = Kit(p, at, z, lw=.25); o = np.array([1500, 604.0]); q = lambda *P: spline(np.array(P, float) - o, closed=True, per=12); l = lambda *P: spline(np.array(P, float) - o, per=12); w = lambda P, W: leg(np.array(P, float) - o, W); C = 'grey'
    far = lambda *s_: form(k, joined(k, list(s_)), 'slate', width=26, lo=.5)
    far(*w([(1345, 400), (1325, 450), (1312, 510), (1300, 566)], [34, 22, 17, 15]), foot(k, 1296 - o[0], 588 - o[1])); far(*w([(1690, 400), (1712, 470), (1672, 520), (1652, 566)], [52, 26, 17, 15]), foot(k, 1650 - o[0], 590 - o[1]))
    tail = np.array([(1752, 306), (1812, 340), (1858, 400), (1890, 462), (1926, 520), (1900, 528), (1862, 506), (1826, 440), (1796, 384), (1748, 350)], float); form(k, joined(k, [spline(tail - o, closed=True, per=12)]), C, width=24)
    for t in range(7): x, y = 1808 + t * 15, 372 + t * 21; k.line(l((x, y), (x + 14, y + 6), (x + 22, y + 24)), .8, 'white', 'lift', .8); k.line(l((x + 4, y - 8), (x + 22, y - 2), (x + 34, y + 12)), .8, 'ink', 'taper', .8)
    ear2 = q((1306, 150), (1340, 112), (1396, 104), (1380, 138), (1330, 168)); k.fill(ear2, C, width=14); k.fill(q((1326, 146), (1350, 122), (1380, 114), (1366, 136), (1336, 154)), 'rose', width=8, w=k.lw * .7)
    body = q((1262, 128), (1296, 128), (1322, 168), (1336, 214), (1366, 256), (1412, 276), (1500, 274), (1600, 270), (1690, 280), (1752, 300), (1792, 350), (1794, 410), (1768, 446), (1700, 440), (1640, 412), (1560, 420), (1470, 424), (1420, 424), (1372, 414), (1316, 376), (1284, 320), (1272, 262), (1256, 232), (1230, 200), (1226, 160))
    head = q((1184, 150), (1204, 138), (1240, 134), (1268, 120), (1300, 128), (1316, 166), (1300, 208), (1268, 232), (1236, 214), (1212, 196), (1196, 188), (1216, 178), (1206, 166), (1186, 166))
    form(k, joined(k, [body, head] + w([(1396, 380), (1400, 440), (1394, 510), (1386, 578)], [46, 27, 19, 16]) + [foot(k, 1384 - o[0], 604 - o[1])] + w([(1736, 380), (1770, 440), (1806, 482), (1800, 530), (1790, 572)], [66, 40, 22, 17, 16]) + [foot(k, 1790 - o[0], 598 - o[1])]), C, width=44, lo=1.1)
    k.fill(q((1300, 160), (1346, 140), (1402, 142), (1372, 178), (1318, 200)), C, width=14); k.fill(q((1322, 170), (1352, 152), (1386, 152), (1362, 172), (1330, 186)), 'rose', width=8, w=k.lw * .7)
    mouth = q((1194, 166), (1226, 170), (1262, 190), (1274, 212), (1262, 224), (1236, 210), (1216, 192)); k.fill(mouth, 'vermilion', width=8, w=k.lw * .8); k.line(l((1236, 206), (1220, 208), (1200, 202), (1184, 210)), 2.4, 'vermilion', 'taper')
    for x, y in ((1204, 168), (1220, 170), (1238, 175)): k.fill(poly((x - 5 - o[0], y - o[1]), (x + 5 - o[0], y + 1 - o[1]), (x - o[0], y + 15 - o[1])), 'white', w=k.lw * .5, width=2)
    for x, y in ((1226, 200), (1244, 211)): k.fill(poly((x - 5 - o[0], y - o[1]), (x + 5 - o[0], y + 2 - o[1]), (x + 1 - o[0], y - 13 - o[1])), 'white', w=k.lw * .5, width=2)
    k.fill(q((1180, 146), (1194, 138), (1202, 148), (1192, 158), (1182, 156)), 'sable', width=3, w=k.lw * .7); k.fill(q((1256, 152), (1270, 144), (1284, 152), (1270, 161)), 'white', width=3, w=k.lw * .8); k.dot(np.array([1267, 152]) - o, 5, 'sable'); k.line(l((1248, 146), (1268, 134), (1290, 144)), 1.4, 'ink', 'swell')
    for i in range(9): x, y = 1336 + i * 8, 212 + i * 9 - max(0, i - 5) * 4; k.line(l((x, y), (x + 4, y + 14), (x - 2, y + 28)), .9, 'white', 'lift', .85); k.line(l((x + 5, y), (x + 9, y + 14), (x + 3, y + 28)), .8, 'ink', 'taper', .8)
    for i in range(7): k.line(l((1278 + i * 5, 246 + i * 19), (1296 + i * 5, 250 + i * 19), (1312 + i * 5, 246 + i * 19)), .9, 'white', 'lift', .85)
    for i in range(9): x = 1452 + i * 24; k.line(l((x, 306), (x + 9, 330), (x + 6, 358)), .9, 'white', 'lift', .8); k.line(l((x + 6, 302), (x + 15, 328), (x + 12, 360)), .75, 'ink', 'taper', .7)
    k.line(l((1634, 318), (1630, 360), (1646, 404), (1690, 440)), 1.0, 'ink', 'swell'); k.line(l((1368, 330), (1372, 366), (1390, 392)), 1.0, 'ink', 'swell'); k.line(l((1420, 414), (1500, 415), (1610, 407)), 1.6, 'white', 'lift')
    for x, y in ((1384, 604), (1790, 598), (1296, 588), (1650, 590)):
        for t in (.45, .75, 1.02): k.line(l((x - 30 * t, y - 14), (x - 30 * t - 4, y - 3)), .8, 'ink', 'taper')

def dragon(p, at):
    """a small dragon in the manner of the margins: the crest, the two wings and the spotted belly follow the dragon of the Belles Heures"""
    k = Kit(p, at, .3, lw=.25); Q = lambda *P: spline(np.array(P, float), closed=True, per=14); l = lambda *P: spline(np.array(P, float), per=14)
    def wing(dx, dy, c):
        k.fill(V([curve((4 + dx, -46 + dy), (22 + dx, -74 + dy), (54 + dx, -96 + dy)), curve((54 + dx, -96 + dy), (50 + dx, -84 + dy), (54 + dx, -74 + dy)), curve((54 + dx, -74 + dy), (46 + dx, -72 + dy), (47 + dx, -60 + dy)), curve((47 + dx, -60 + dy), (38 + dx, -60 + dy), (37 + dx, -49 + dy)), curve((37 + dx, -49 + dy), (28 + dx, -50 + dy), (22 + dx, -38 + dy)), [(4 + dx, -46 + dy)]]), c, width=12)
        for a in ((52, -78), (45, -63), (36, -52)): k.line(l((6 + dx, -48 + dy), ((6 + a[0]) / 2 + dx + 2, (-48 + a[1]) / 2 - 4 + dy), (a[0] + dx, a[1] + dy)), .9, 'ink', 'taper')
        k.line(l((8 + dx, -52 + dy), (24 + dx, -74 + dy), (50 + dx, -92 + dy)), 1, 'white', 'lift')
    wing(-19, -2, 'minium'); P = l((-34, -62), (-20, -72), (-10, -58), (-14, -40), (-6, -22), (16, -16), (38, -22), (54, -15), (60, -7), (52, -1.5), (41, -4), (42, -11)); w = np.interp(np.linspace(0, 1, len(P)), [0, .1, .28, .45, .56, .7, .85, 1], [7, 7, 7.5, 10, 13, 8.5, 4.5, 1.6])
    hind = leg([(8, -20), (12, -10), (4, -4)], [8, 5, 3.4]) + [foot(k, 4, 0, -1, 9, 4)]; fore = leg([(-12, -26), (-16, -14), (-20, -5)], [6.5, 4.2, 3]) + [foot(k, -20, 0, -1, 9, 4)]
    head = Q((-36, -76), (-26, -74), (-22, -64), (-26, -55), (-38, -52), (-50, -48), (-60, -47), (-62, -50), (-52, -55), (-46, -58), (-54, -60), (-64, -60), (-66, -65), (-60, -68), (-48, -70)); form(k, joined(k, leg([(20, -18), (27, -9), (20, -3)], [7, 4.4, 3]) + [foot(k, 20, 0, -1, 9, 4)]), 'azure', width=5); form(k, joined(k, [ribbon(P, w), head, circle(P[-1], 1.6, 16), circle(P[0], 7, 24)] + hind + fore), 'azure', width=8, lo=1.0)
    crest = V([curve((-30, -74), (-38, -84), (-46, -90)), curve((-46, -90), (-36, -92), (-32, -98)), curve((-32, -98), (-26, -90), (-16, -92)), curve((-16, -92), (-16, -82), (-8, -78)), curve((-8, -78), (-16, -72), (-16, -64)), curve((-16, -64), (-22, -72), (-30, -74))]); k.fill(crest, 'minium', width=5)
    for a in ((-42, -88), (-31, -94), (-18, -89), (-11, -78)): k.line(l((-24, -73), ((-24 + a[0]) / 2, (-73 + a[1]) / 2 - 1), a), .8, 'white', 'lift')
    k.fill(Q((-51, -56.6), (-42, -58), (-37, -57), (-44, -53.6), (-52, -51.4), (-60, -49.4), (-56, -53)), 'vermilion', width=3, w=k.lw * .7)
    for x, y, h in ((-61, -59.6, 4), (-56, -59.2, 4), (-50, -58, 3.6), (-57, -50.6, -3.6), (-51, -53, -3.4)): k.fill(poly((x - 1.4, y), (x + 1.4, y + .2), (x, y + h)), 'white', w=k.lw * .5, width=1)
    k.fill(Q((-46, -67), (-42, -70), (-37, -67), (-42, -64.4)), 'leadtin', width=1.5, w=k.lw * .8); k.dot((-42.4, -67.2), 1.3, 'sable'); k.line(l((-48, -68), (-42, -73), (-35, -69)), 1.3, 'ink', 'swell'); k.dot((-62, -64.6), .9, 'sable')
    B = P[int(len(P) * .10):int(len(P) * .62)]; N = normals(B); i0 = np.interp(np.linspace(0, 1, len(B)), [0, .3, .6, 1], [4.4, 5.4, 7.4, 5]); sgn = np.sign(np.dot(N[len(B) // 2], np.array([-1, .6]))) or 1; E = B + N * (i0 * sgn)[:, None]
    for i in range(4, len(E) - 4, max(1, len(E) // 13)): k.fill(circle(E[i], 2.0, 20), 'rose', width=1, w=k.lw * .6)
    B2 = B - N * (i0 * sgn)[:, None] * 1.3
    for i in range(int(len(B2) * .12), len(B2) - 2, max(1, len(B2) // 11)): n = -N[i] * sgn; g = np.array([-n[1], n[0]]); k.fill(poly(B2[i] - g * 2.2, B2[i] + n * 4.4, B2[i] + g * 2.2), 'minium', width=1, w=k.lw * .6)
    for i in range(int(len(P) * .2), int(len(P) * .8), max(1, len(P) // 26)): c = P[i]; k.line(l(c + [-2, -1], c + [0, 1.4], c + [2, -1]), .7, 'indigo', 'swell')
    wing(-10, 10, 'vermilion');
    for x, y in ((4, 0), (-20, 0), (20, 0)):
        for t in (.5, .85, 1.15): k.line([(x - 9 * t, y - 3.4), (x - 9 * t - 1.6, y - .4)], .8, 'ink', 'taper')

def bear(p, at, z=.0372):
    """after fol. 71v, with its collar"""
    k = Kit(p, at, z, lw=.26); o = np.array([690, 1010.0]); q = lambda *P: spline(np.array(P, float) - o, closed=True, per=12); l = lambda *P: spline(np.array(P, float) - o, per=12); w = lambda P, W: leg(np.array(P, float) - o, W); C = 'chestnut'
    paw = lambda x, y, s=1.0: smooth(*[(x + a * s - o[0], y + b * s - o[1]) for a, b in ((-40, -116), (44, -110), (56, -40), (48, 4), (0, 10), (-90, 12), (-170, 4), (-176, -26), (-140, -62), (-84, -92))])
    for g, (x, y) in ((w([(440, 600), (438, 700), (420, 800), (404, 890)], [62, 52, 42, 40]), (400, 990)), (w([(1190, 560), (1250, 690), (1312, 760), (1300, 900)], [92, 66, 34, 42]), (1304, 992))): form(k, joined(k, g + [paw(x, y, .96)]), 'umber', width=50, lo=.7)
    k.fill(V([curve(*(np.array([(1190, 490), (1250, 552), (1326, 566)], float) - o)), curve(*(np.array([(1326, 566), (1310, 604), (1212, 606)], float) - o)), [np.array([1190, 490.0]) - o]]), C, width=20)
    body = q((470, 282), (560, 290), (690, 330), (840, 362), (990, 362), (1090, 384), (1170, 440), (1216, 520), (1216, 640), (1180, 720), (1080, 740), (1010, 690), (960, 690), (820, 690), (690, 686), (620, 700), (520, 686), (420, 650), (340, 590), (280, 520), (246, 450), (230, 400), (300, 320))
    head = q((112, 222), (130, 200), (180, 188), (238, 140), (300, 114), (370, 112), (408, 150), (440, 200), (470, 262), (460, 310), (400, 340), (300, 352), (210, 340), (160, 318), (150, 296), (126, 282), (116, 252))
    form(k, joined(k, [body, head] + w([(590, 560), (600, 680), (606, 790), (590, 890)], [104, 62, 46, 44]) + [paw(586, 996)] + w([(1090, 560), (1110, 690), (1140, 800), (1140, 900)], [118, 86, 52, 46]) + [paw(1136, 1010)]), C, width=80, lo=1.0)
    k.line(l((486, 510), (490, 600), (530, 690)), 1.1, 'ink', 'swell'); k.line(l((974, 470), (980, 590), (1020, 710)), 1.1, 'ink', 'swell'); k.line(l((520, 688), (620, 702)), .9, 'ink', 'taper')
    r = np.random.default_rng(3)
    for x in range(520, 1150, 27):
        y0 = np.interp(x, [470, 690, 990, 1170], [300, 344, 374, 450]); L = r.uniform(90, 200); k.line(l((x, y0 + 14), (x + 15, y0 + L * .5), (x - 3, y0 + L)), .75, 'ink', 'taper', .7)
    for x, y in ((590, 330), (692, 344), (822, 390), (900, 400), (1064, 430), (1146, 440)): k.line(l((x, y), (x + 14, y + 60), (x - 26, y + 128), (x - 8, y + 192)), 1.3, 'white', 'lift', .85)
    for x, y in ((356, 404), (330, 452), (440, 520), (456, 318)): k.line(l((x, y), (x + 34, y + 30), (x + 16, y + 74), (x + 32, y + 122)), 1.1, 'white', 'lift', .8)
    for i in range(16): x = 700 + i * 18; k.line(l((x, 654), (x - 3, 672)), .8, 'white', 'lift', .7)
    collar = V([curve(*(np.array([(200, 392), (300, 400), (440, 330)], float) - o)), curve(*(np.array([(440, 330), (430, 304), (416, 300)], float) - o)), curve(*(np.array([(416, 300), (300, 360), (196, 356)], float) - o)), [np.array([200, 392.0]) - o]]); k.fill(collar, 'gold', width=10); k.fill([circle(np.array([196, 398]) - o, 34), circle(np.array([196, 398]) - o, 14)], 'gold', width=8)
    k.fill(q((380, 262), (398, 224), (440, 232), (468, 262), (440, 290), (400, 296)), C, width=16); k.line(l((396, 266), (420, 244), (446, 262), (420, 280)), 1.0, 'white', 'lift')
    for i in range(7): k.line(l((318 + i * 17, 124 + i * 11), (344 + i * 17, 134 + i * 12), (366 + i * 15, 160 + i * 13)), .9, 'white', 'lift', .8)
    k.fill(q((106, 220), (124, 196), (150, 200), (148, 226), (126, 240)), 'sable', width=8, w=k.lw * .7); k.line(l((120, 250), (140, 268), (200, 262), (258, 292)), 1.5, 'ink', 'swell'); k.line(l((132, 280), (190, 278), (250, 304)), 1.1, 'white', 'lift')
    k.fill(q((226, 220), (250, 196), (276, 216), (254, 240)), 'white', width=6, w=k.lw * .8); k.dot(np.array([253, 218]) - o, 11, 'sable'); k.line(l((214, 206), (250, 180), (288, 204)), 1.4, 'ink', 'swell')
    for x, y in ((400, 990), (586, 996), (1304, 992), (1136, 1010)):
        for t in range(4): a = x - 160 + t * 34; k.line(l((a + 54, y - 62 + t * 3), (a + 16, y - 36), (a, y - 4)), 1.2, 'white', 'lift', .9); k.line(l((a + 66, y - 58 + t * 3), (a + 28, y - 32), (a + 12, y)), .9, 'ink', 'taper')

BEASTS = dict(spider=spider, wolf=wolf, bear=bear, dragon=dragon)
