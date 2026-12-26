"""The people of the game: the traveller, the creatures with a human form, and the ten barkeepers."""
from things import *
from scriptorium import page as PG
from scriptorium.figures import person, BUILDS

def pigment(name, rgb, body=2.6, grain=.06, shade='umber'):
    """a new mixed colour"""
    PG.PIGMENTS[name] = (rgb, body, grain); R = np.clip(PG.lin(rgb), .004, .985).astype(np.float64); a = 1 + (1 - R) ** 2 / (2 * R)
    PG._KM[name] = (a, np.sqrt(a * a - 1), np.full(3, body) * (1.0 / (.35 + R)) ** .5, grain); PG.SHADE[name] = shade
    from scriptorium import kit; kit.CLOTH_SHADE[name] = shade
pigment('skin_teal', (92, 146, 132), shade='indigo'); pigment('skin_rose', (190, 104, 116), shade='lake'); pigment('mist', (206, 212, 216), 2.4, .05, 'grey'); pigment('granite', (142, 134, 128), 2.6, .1, 'umber')
F._BLUSH.update(skin_teal=('indigo', .06), skin_rose=('lake', .16), granite=('umber', .06), mist=('grey', .05)); F._LINE.update(skin_teal='sable', skin_rose='sable', granite='ink', mist='ink')
F.SKINS.update(teal='skin_teal', wine='skin_rose', granite='granite', mist='mist')

STATE = dict(face='open', specs=False)      # open, shut, look, talk1, talk2
_features = F.Person.features

def features(self, q, sk, ln, ex, eyes, age, tusks):
    _features(self, q, sk, ln, ex, eyes, age, tusks)
    f = STATE['face']
    if f in ('shut', 'look'):
        lid = -3 if ex in ('stern', 'fierce') else 0
        for x0, x1, x, s in ((-54, -8, -40, 1.0), (50, 88, 59, .86)):
            c = (x0 + x1) / 2
            if f == 'shut':
                q.fill(smooth((x0 - 2, -10), (c - 8, -30), (c + 9, -30), (x1 + 2, -9), (c, 6)), sk, line=False, width=8, lo=.12)
                q.line(curve((x0 - 3, -8), (c, 2), (x1 + 3, -7)), 1.6, ln, 'swell')
                for t in (-12, 0, 12): q.line([(c + t, -1), (c + t * 1.2, 5)], .7, ln, 'taper')
            else:
                m = q.fill(np.vstack([curve((x0, -10), (c, -29 - lid), (x1, -8)), curve((x1, -8), (c, 2), (x0, -10))]), 'white', line=False, lo=.05, width=6)
                q.fill(circle((x, -14.5), 9.4 * s), eyes, clip=m, line=False, width=4, reserve=False); q.dot((x - 1, -14.5), 4.8 * s, 'sable')
                q.line(curve((x0 - 3, -8), (c, -30 - lid), (x1 + 3, -7)), 1.5, ln, 'swell'); q.line(curve((x0 + 8, -1), (c, 5), (x1 - 3, 0)), .7, ln, 'swell')
    if f in ('talk1', 'talk2'):
        h = 9 if f == 'talk1' else 17
        q.fill(smooth((0, 66), (26, 54), (54, 65), (46, 88), (28, 94), (10, 88)), sk, line=False, width=10, lo=.06)
        red = 'vermilion' if sk in ('flesh', 'skin_tan') else 'lake'
        q.fill(smooth((5, 67), (18, 59), (27, 62), (36, 59), (49, 67), (40, 72 + h), (28, 76 + h), (15, 72 + h)), red, ink=ln, width=4, w=q.lw * .8)
        q.fill(smooth((11, 67.5), (28, 65), (43, 67.5), (36, 68 + h), (28, 70 + h), (19, 68 + h)), 'sable', line=False)
        if h > 10: q.fill(smooth((20, 68 + h), (28, 62 + h), (37, 68 + h), (28, 70 + h)), 'lake', line=False)
        if tusks:
            for x, b in ((6, -4), (50, 4)): q.fill(np.vstack([curve((x - 9, 74), (x - 6 + b * .4, 56), (x + b, 38)), curve((x + b, 38), (x + 7, 58), (x + 8, 74)), [(x - 9, 74)]]), 'bone', width=3)
    if STATE['specs']:
        for x, r in ((-31, 33), (69, 27)): q.fill([circle((x, -12), r + 4), circle((x, -12), r)], 'gold', w=q.lw * .8)
        q.line(curve((4, -14), (20, -24), (40, -14)), 3.0, 'umber', 'even'); q.line([(-66, -14), (-100, -22)], 2.4, 'umber', 'even')
F.Person.features = features

def dragon_head(s, q, hp, sk, o):
    """the head of a dragonborn, turned to the right: skull, snout and neck are one form"""
    f = STATE['face']; n = s.neck; T = lambda x, y: (x, y); ln = 'sable'; op = dict(talk1=9, talk2=20).get(f, 0)
    for d in (-1, 1):                                                 # horns
        a = -52 if d < 0 else 34; q.fill(np.vstack([curve((a - 20, -84), (a - 58, -140), (a - 118, -176)), curve((a - 118, -176), (a - 34, -158), (a + 20, -98)), [(a - 20, -84)]]), 'bone', width=12, lo=.16)
        for t in (.3, .5, .7): q.line(curve((a - 20 - 72 * t, -84 - 76 * t), (a - 8 - 60 * t, -90 - 84 * t), (a + 14 - 70 * t, -98 - 84 * t)), .7, 'umber', 'taper')
    jaw = smooth((-60, 40), (-20, 62 + op), (40, 74 + op), (104, 66 + op), (132, 56 + op), (112, 84 + op), (50, 104 + op), (-10, 98), (-52, 78)); q.fill(jaw, sk, width=14, ink=ln)
    if op: q.fill(smooth((10, 58), (70, 58), (124, 56), (110, 64 + op), (50, 70 + op), (14, 64 + op)), 'lake', width=6, ink=ln)
    head = np.vstack([curve((-96, -40), (-70, -100), (-10, -118), (44, -98), (74, -56)), curve((74, -56), (112, -34), (150, -12), (160, 18), (148, 46)), curve((148, 46), (100, 62), (46, 60), (6, 56)), curve((6, 56), (-20, 80), (-14, 150), (34, 232)), curve((34, 232), (-60, 266), (-160, 232)), curve((-160, 232), (-132, 130), (-116, 40), (-96, -40))])
    s.face = q.fill(head, sk, width=30, ink=ln, lo=.24, hi=.5)
    for i, (x, y) in enumerate(((-98, -30), (-110, 4), (-117, 40), (-121, 78), (-124, 116))):   # the crest on the neck
        q.fill(np.vstack([curve((x + 12, y - 16), (x - 18, y - 14), (x - 36, y - 2)), curve((x - 36, y - 2), (x - 10, y + 4), (x + 4, y + 18)), [(x + 12, y - 16)]]), 'vermilion', width=6, ink=ln)
    for r in range(5):                                                 # scales
        for i in range(4): x, y = -92 + i * 17 + (r % 2) * 8, 70 + r * 22; q.line(curve((x - 8, y - 5), (x, y + 6), (x + 8, y - 5)), .7, 'indigo', 'swell')
    for x, y in ((-60, -60), (-40, -74), (-44, -44), (-22, -86), (-18, -58), (4, -78), (26, 34), (50, 40), (76, 42), (-6, 30), (-28, 20), (-50, 6)): q.line(curve((x - 8, y - 4), (x, y + 5), (x + 8, y - 4)), .7, 'indigo', 'swell')
    q.line(curve((8, 57), (60, 63), (112, 58), (150, 45)), 1.3, ln, 'swell'); q.fill(smooth((124, -4), (138, 0), (140, 10), (128, 8)), 'sable', width=3); q.line(curve((112, -14), (128, -14), (144, -4)), .9, ln, 'swell')
    for x in (62, 88, 114, 136): q.fill(poly((x - 6, 60 - abs(x - 90) * .06), (x + 6, 59 - abs(x - 90) * .06), (x, 74)), 'white', width=2, ink=ln)
    m = q.fill(smooth((14, -34), (36, -54), (66, -42), (60, -24), (36, -20)), 'leadtin', width=6, ink=ln)
    if f == 'shut': q.fill(smooth((13, -33), (36, -55), (67, -42), (60, -23), (36, -19)), sk, width=6, ink=ln); q.line(curve((16, -32), (38, -20), (62, -28)), 1.5, ln, 'swell')
    else: q.fill(smooth(*[(x + (-12 if f == 'look' else 0), y) for x, y in ((42, -50), (48, -38), (44, -22), (38, -36))]), 'sable', clip=m, line=False)
    q.line(curve((6, -44), (34, -68), (74, -52)), 2.2, ln, 'swell')
F.HATS['dragon'] = dragon_head
_head = F.Person.head
def head(self, skin='flesh', hair='curls', hair_col='blond', beard=None, wear=None, *o):
    if wear != 'dragon': return _head(self, skin, hair, hair_col, beard, wear, *o)
    old = F.HATS['great_helm']; F.HATS['great_helm'] = dragon_head
    try: return _head(self, skin, hair, hair_col, beard, 'great_helm', *o)
    finally: F.HATS['great_helm'] = old
F.Person.head = head

# One hand shows something beside the shoulder: the elbow hangs, and the forearm goes up. The other arm goes down behind the bar.
KEEPERS = [
  ('azure', dict(build='broad', hair='short', hair_col='brown', beard='moustache', cloth='murrey', expression='glad', near=('tankard', 20), trim='gold')),
  ('murrey', dict(folk='dwarf', beard=None, build='curved', hair='braids', hair_col='red', dress='gown', cloth='verdigris', trim='gold', wear='circlet', expression='glad', near=('tankard', 21))),
  ('verdigris', dict(folk='elf', hair='long', hair_col='white', cloth='azure', dress='robe', trim='gold', near=('chalice', 21), eyes='azure', pattern='stars')),
  ('azure', dict(folk='half_orc', build='curved', hair='bun', cloth='vermilion', trim='gold', expression='wise', near=('dice', 13), palm=True)),
  ('verdigris', dict(folk='tiefling', build='slender', skin='wine', hair='long', hair_col='black', wear='horns', dress='gown', cloth='murrey', trim='gold', expression='glad', near=('chalice', 21), eyes='ochre')),
  ('azure', dict(build='curved', hair='curls', hair_col='brown', cloth='ochre', expression='glad', trim='white', collar='verdigris', near=('mushroom', 14), palm=True)),
  ('murrey', dict(build='broad', skin='teal', wear='dragon', cloth='chestnut', trim='gold', near=('tankard', 20))),
  ('verdigris', dict(build='average', skin='brown', hair='bun', hair_col='white', age=1, dress='gown', cloth='slate', collar='rose', trim='white', expression='wise', near=('candle', 24), specs=True)),
  ('vermilion', dict(folk='gnome', build='curved', beard='long', hair='short', hair_col='white', cloth='azure', expression='glad', near=('hourglass', 17), palm=True, specs=True)),
  ('murrey', dict(folk='half_elf', build='slender', skin='brown', hair='curls', hair_col='black', dress='gown', cloth='verdigris', trim='gold', expression='glad', near=('flute', 34, -34))),
]
def keeper(p, i, M=0, s=1.12, x=31, foot=127):
    o = dict(KEEPERS[i][1]); STATE['specs'] = o.pop('specs', False); palm = o.pop('palm', False)
    o = dict(dict(pose='hold', belt='chestnut', cuff='gold', near_at=(17, -61.5) if palm else (17.5, -67.5), far_at=(-15.5, -45), hand_far='rest'), **o); b = o.get('build', 'average')
    if o['near'][0] == 'tankard': x -= 8 if b == 'broad' else 5; o['near_at'] = (21.5, -66) if b == 'broad' else (17.5, -67)
    try: person(p, (x + M, foot + M), 100 * s / BUILDS[b]['h'], **o)
    finally: STATE['specs'] = False

# ---- The creatures with a human form. The point is between the feet; the size is that of a grown person in mm. ----
def guard(p, at, s): person(p, at, s, flip=True, pose='guard', armour='mail', surcoat='slate', hose='slate', wear='kettle_hat', beard='short', hair_col='grey', expression='stern', near=('halberd', s * 1.25, 0), far=('shield', s * .42, 0), shoes='sable', trim='white')
def knight(p, at, s): person(p, at, s, flip=True, pose='guard', armour='mail', surcoat='indigo', hose='slate', wear='great_helm', near=('greatsword', s * .95), far=('shield', s * .46, 0, dict(pig='indigo', charge='white')), cloak='sable', cloak_lining='slate', trim='white', build='broad')
def shadow(p, at, s): person(p, at, s, flip=True, pose='cast', build='tall', skin='dark', dress='gown', cloth='sable', sleeve='hanging', under='sable', lining='slate', wear='hood', wear_opts=dict(cloth='sable'), cloak='sable', cloak_lining='slate', expression='sad', belt=None, cuff=None, eyes='leadtin', wind=.6)
def ghost(p, at, s): person(p, at, s, flip=True, pose='speak', skin='mist', dress='gown', cloth='mist', sleeve='hanging', under='white', lining='white', wear='veil', cloak='white', cloak_lining='mist', expression='sad', belt=None, cuff=None, hair='long', hair_col='white', eyes='grey')
def paper(p, at, s): person(p, at, s, flip=True, pose='stride', build='slender', skin='mist', dress='tunic', cloth='white', pattern='bars', pattern_col='umber', wear='hood', wear_opts=dict(cloth='white'), hose='white', shoes='white', cloak='white', cloak_lining='rose', near=('scroll', s * .3), far=('sealed scroll', s * .24), expression='glad', belt='umber', cuff=None, wind=.8)
def giant(p, at, s): person(p, at, s, flip=True, pose='guard', build='broad', skin='granite', hair='bald', dress='kilt', cloth='chestnut', bare_arms=True, hose='granite', shoes='granite', near=('club', s * .8), far=None, hand_far='fist', expression='sad', belt='umber', beard='stubble', feet=(-14, 14), tilt=8)
def king(p, at, s): person(p, at, s, flip=True, pose='hold', dress='robe', cloth='slate', cloak='grey', cloak_lining='ermine', collar='ermine', lining='white', trim='white', wear=None, hair='long', hair_col='white', beard='long', near=('wizard staff', s * 1.2, 0), near_at=(20, -66), expression='sad', belt='white', age=1, build='tall', skin='grey')
def traveller(p, at, s, **k): person(p, at, s, **dict(dict(pose='speak', dress='cotte', cloth='vermilion', cloak='azure', cloak_lining='leadtin', hose='white', boots='chestnut', hair_col='brown', hand_near='open', pouch=True, trim='white', cuff='white'), **k))

def bones(p, at, s):
    """the bone watchman: a skeleton in a torn cloak with a spear"""
    k = Kit(p, at, s / 100, 0, True); k.lw = float(np.clip(.0036 * s, .11, .38)); B = dict(width=2.2, lo=.10)
    k.fill(np.vstack([curve((-9, -78), (-17, -56), (-21, -24), (-24, -4)), [(-18, -10), (-13, -3), (-7, -11), (-1, -4), (5, -12), (11, -4), (16, -11), (22, -5)], curve((22, -5), (19, -26), (15, -54), (9, -78)), [(-9, -78)]]), 'slate', width=6)
    for d in (-1, 1):                                                  # each leg is one form
        h, kn, f = np.array([d * 4.5, -47]), np.array([d * 6.8, -25.5]), np.array([d * 7.2, -3.5])
        foot = smooth((f[0] - 1.6, -4.5), (f[0] + 1.4, -4.4), (f[0] + d * 5, -1.4), (f[0] + d * 9, .8), (f[0] + d * 4, 1.4), (f[0] - 1.8 * d, .8))
        form(k, joined(k, [ribbon(curve(h, (h + kn) / 2 + [d * .5, 0], kn), np.interp(np.linspace(0, 1, len(curve(h, (h + kn) / 2 + [d * .5, 0], kn))), [0, .15, .5, .85, 1], [2.6, 1.4, 1.15, 1.6, 2.3])), circle(h + [0, .6], 2.5), circle(kn, 2.4), ribbon(curve(kn, (kn + f) / 2 + [d * .3, 0], f), np.interp(np.linspace(0, 1, len(curve(kn, (kn + f) / 2 + [d * .3, 0], f))), [0, .2, .8, 1], [2.1, 1.25, 1.0, 1.5])), foot]), 'bone', **B)
        for t in (.3, .55, .8): k.line([f + [d * (2 + t * 5), .2], f + [d * (3 + t * 7), 3.0]], .6, 'umber', 'taper')
    k.fill(smooth((0, -53), (6, -55), (9.5, -51), (7, -45.5), (2.4, -43), (0, -45), (-2.4, -43), (-7, -45.5), (-9.5, -51), (-6, -55)), 'bone', **B); k.dot((-4.2, -49.5), 1.5, 'sable'); k.dot((4.2, -49.5), 1.5, 'sable')
    form(k, joined(k, [circle((0, y), 1.9, 20, 1.35) for y in np.arange(-80, -52, 2.4)] + [poly((-1, -80), (1, -80), (1, -52), (-1, -52))]), 'bone', **B)
    for i, y in enumerate((-75, -71.2, -67.4, -63.6, -60)):             # ribs
        w = (8.2, 9.6, 9.8, 9.0, 7.2)[i]
        for d in (-1, 1): k.rod(curve((d * .8, y - 1), (d * w * .7, y - 2.2), (d * w, y + .8), (d * w * .72, y + 3.6), (d * 1.6, y + 3.4 if i < 4 else y + 2.2)), [1.0, .95, .85, .7], 'bone', width=1.4, lo=.1, w=k.lw * .85)
    k.fill(poly((-1.5, -74), (1.5, -74), (1.2, -58), (0, -56), (-1.2, -58)), 'bone', width=1.4)
    for d, e, h in ((-1, (-15, -62), (-15.5, -47)), (1, (16.5, -64), (19, -52))):
        sh, e, h = np.array([d * 10, -77.0]), np.array(e, float), np.array(h, float); a, b = curve(sh, (sh + e) / 2 + [d * .5, 0], e), curve(e, (e + h) / 2, h)
        if d > 0: IT.ITEMS['spear'](k.sub((h[0] + .4, -58), 1.16))
        form(k, joined(k, [ribbon(a, np.interp(np.linspace(0, 1, len(a)), [0, .15, .85, 1], [1.9, 1.1, 1.1, 1.8])), circle(sh, 2.1), circle(e, 1.9), ribbon(b, np.interp(np.linspace(0, 1, len(b)), [0, .2, .8, 1], [1.7, 1.0, .95, 1.3])), circle(h + [0, 1.2], 2.1)] + [ribbon(curve(h + [x, 1], h + [x * 1.5 - (d * 1.2 if d > 0 else 0), 4 + .4 * abs(x)], h + [x * 1.5 - (2.4 if d > 0 else 0), 6.6 if d < 0 else 4.2]), .55) for x in (-1.3, -.45, .4, 1.3)]), 'bone', **B)
        k.rod(curve((d * .8, -79.4), (d * 5, -81), (d * 10.4, -78)), [.9, .8, 1.0], 'bone', width=1.2, w=k.lw * .85)
    IT.ITEMS['skull'](k.sub((0, -92), .27))
    q = k.sub((0, -96), .3); q.fill(np.vstack([curve((-44, 0), (-36, -30), (0, -46), (36, -30), (44, 0)), curve((44, 0), (0, 8), (-44, 0))]), 'iron', width=10); q.fill(poly((-52, -2), (52, -2), (50, 7), (-50, 7)), 'iron', width=4)
