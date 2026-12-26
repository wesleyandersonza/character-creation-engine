"""The 76 icons in pixel art: python icons.py [names...] [--sheet file]. Without names, it draws all of them.

The outlines come from the woodcuts in "scripts/engrave". Here they are not cut into wood: every form becomes a flat body of one colour on a grid of 64 x 64 pixels,
with five tones, light from the upper left, a dark line around the figure, and a darker line where one form lies behind another.
"""
import os, sys, types, colorsys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); ENG = os.path.join(HERE, '../engrave'); OUT = os.path.join(HERE, '../../src/editions/pixel/icons'); sys.path.insert(0, ENG)
# The same engraver on a smaller sheet, because only the forms and the light are needed.
E = types.ModuleType('engrave'); E.__file__ = os.path.join(ENG, 'engrave.py'); exec(compile(open(E.__file__).read().replace('R, LOW = 20, 4', 'R, LOW = 10, 2'), E.__file__, 'exec'), E.__dict__); sys.modules['engrave'] = E
import numpy as np, cv2
from PIL import Image
G, N, R = 64, E.N, E.R
COLORS = dict(s='#a9b4c8', d='#5f6684', g='#e2ae3c', l='#8c5432', w='#a86a3a', a='#d8a868', r='#cc4038', b='#4070bc', n='#4c9a50', p='#9052b4', c='#ecdcb4', f='#e4a47c', h='#7c4a2c', o='#ee7a2c', y='#f8d04c', k='#40324c', t='#2f9a90', x='#9a94a4', m='#e47ca4', v='#5c3c84', e='#f4f0e6', i='#8cd4ec')
def ramp(c):
    r, g, b = (int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)); h, l, s = colorsys.rgb_to_hls(r, g, b); o = []
    # Shadows go towards violet, and light goes towards yellow.
    for k, (dl, to, q) in enumerate(((.34, .76, .34), (.62, .78, .2), (1, 0, 0), (1.18, .13, .14), (1.36, .14, .26))):
        L = l * dl if k < 3 else 1 - (1 - l) * (.68 if k == 3 else .36); a = np.array(colorsys.hls_to_rgb(h, min(L, .97), s * (1 if k else .8))); z = np.array(colorsys.hls_to_rgb(to, min(L, .97), .6)); o.append(tuple(int(round(v * 255)) for v in a * (1 - q) + z * q))
    return o
RAMP = {k: ramp(v) for k, v in COLORS.items()}; INK = (28, 16, 24)
# The colours of forms that many icons share, in the order in which they are drawn.
PARTS = dict(sword='sslgg', flame='oy', leaf='n', skull='cc', eye='pei', shield='gr', book='lcccccc', bust='fb', face='f', round_ear='f', curl='h', quill='e', note='ggg', candle='c', bush='n', cloud='x', bolt='y', mask='c', wing='e', pine='wnnn', laurel='n', acorn='all', bottle='inaaeeeee', link='s', cup='ogg')
# The colours of the forms of each icon. The last letter counts for all other forms. After it come changes for the shared parts, for skin, light spots, rays and dark places.
LOOK = {
    'barbarian': ('w' + 'l' * 9 + 'ssd', {}), 'bard': ('c' * 8 + 'lwalgl', {}), 'druid': ('cccccl' * 2 + 'lw', {}), 'wizard': ('bbpg', dict(lite='y')), 'rogue': ('nnfg', dict(lite='i')), 'elf': ('yffyfg', {}),
    'human': ('h', dict(bust='fr')), 'half-elf': ('nofg', {}), 'dwarf': ('roosg' + 's' * 5 + 'c', {}), 'halfling': ('h', dict(bust='fn', curl='o')), 'gnome': ('ferrg', dict(bust='fp')), 'half-orc': ('lcfkk', dict(skin='n')), 'tiefling': ('kfck', dict(skin='r', bust='fv')), 'dragonborn': ('ooooffff'[:7] + 'c', dict(skin='t')),
    'cleric': ('go' * 8 + 'oy', {}), 'fighter': ('cg', {}), 'monk': ('w' * 27 + 'm' * 14 + 'n', {}), 'paladin': ('rsssggg', {}), 'ranger': ('wwlasr', {}), 'sorcerer': ('p', dict(flame='pi' + 'ppp')), 'warlock': ('v', dict(eye='vyn')),
    'sub-berserker': ('f' * 7 + 'cll', dict(ray='r')), 'sub-totem': ('lllar', {}), 'sub-lore': ('g', {}), 'sub-valor': ('ckgggl' + 'rrg', {}), 'sub-knowledge': ('g', dict(book='bcccccc', eye='ceb')), 'sub-life': ('rn', {}), 'sub-light': ('g', {}), 'sub-nature': ('w', {}), 'sub-tempest': ('y', dict(ink='i')), 'sub-trickery': ('r', dict(mask='pc')), 'sub-war': ('wllllgsg', {}), 'sub-land': ('yxxn', {}), 'sub-moon': ('yd', dict(lite='y')),
    'sub-champion': ('g', {}), 'sub-battlemaster': ('wcaw', {}), 'sub-eldritch': ('mm', dict(lite='i')), 'sub-hand': ('f', dict(ray='i')), 'sub-shadow': ('vsk', dict(lite='y', hole=1)), 'sub-elements': ('bi', {}), 'sub-devotion': ('gy', dict(shield='gb')), 'sub-ancients': ('n', {}), 'sub-vengeance': ('g', dict(flame='o')),
    'sub-hunter': ('l' + 'arr' * 4 + 'wgggg', {}), 'sub-beastmaster': ('xxxe', dict(lite='y')), 'sub-thief': ('sgodss' + 'w', {}), 'sub-assassin': ('sglgn', {}), 'sub-trickster': ('cbcrcg', {}), 'sub-draconic': ('lr', dict(eye='yn', clip=1)), 'sub-wild': ('prgbnyimo', {}), 'sub-archfey': ('mpggyyyyy' * 2 + 'h', {}), 'sub-fiend': ('d', dict(lite='r', flame='r')), 'sub-oldone': ('t' * 9 + 'yyv', {}),
    'sub-abjuration': ('ggy', dict(shield='sb', ray='i')), 'sub-conjuration': ('x' * 18 + 'g', dict(lite='m')), 'sub-divination': ('gbg', dict(eye='iep')), 'sub-enchantment': ('g' * 12 + 'c', {}), 'sub-evocation': ('oyo', {}), 'sub-illusion': ('gggi', {}), 'sub-necromancy': ('aan', {}), 'sub-transmutation': ('g', dict(bottle='ipaaeeeee')),
    'bg-acolyte': ('g' + 'x' * 13 + 'rgx', {}), 'bg-charlatan': ('rg', {}), 'bg-criminal': ('sd', {}), 'bg-custom': ('wn' + 'add' * 3 + 'lb', {}), 'bg-entertainer': ('rbnggg' + 'rgbg' * 3 + 'gr', {}), 'bg-folk-hero': ('wsssyyy', dict(leaf='y')), 'bg-guild-artisan': ('dsws', dict(lite='y')), 'bg-hermit': ('wdyd', dict(ray='y')), 'bg-noble': ('g' + 'i' * 5 + 'g' + 'rbb' + 'eeee' + 'r', {}), 'bg-outlander': ('wawax', {}), 'bg-sage': ('ccaacaa', dict(quill='b')), 'bg-sailor': ('sswggsssa', {}), 'bg-soldier': ('wgbg', {}), 'bg-urchin': ('mxxmmmyo', {}), 'mug': ('wwsse', {}),
}
class Pixels(E.Plate):
    def __init__(self, own, look):
        super().__init__(); self.own, (self.colors, self.more) = own, look; self.ident = np.zeros((N, N), np.int16); self.mats = ['']; self.used = {}; self.lines = np.zeros((N, N), np.float32); self.lites = np.zeros((N, N), np.float32); self.first = []
    def _color(self):
        f = sys._getframe(2)
        while f.f_code.co_name in ('<listcomp>', '<genexpr>', '<lambda>', 'form', '_color'): f = f.f_back
        k = f.f_code.co_name
        if k == 'laurel': k = 'leaf'
        if k == self.own or k not in PARTS: k, L = '', self.colors
        else: L = self.more.get(k, PARTS[k])
        i = self.used.get(k, 0); self.used[k] = i + 1; c = L[i % len(L)] if k else L[min(i, len(L) - 1)]; return k, i, self.more.get('skin', 'f') if c == 'f' else c
    def form(self, *a, **q):
        k, i, c = self._color(); super().form(*a, **q); m = self.last > .5
        if self.more.get('clip') and not k:
            if i == 1: self.egg = m
            elif i > 1: m = m & self.egg
        self.mats.append(c); self.ident[m] = len(self.mats) - 1; self.lines[m] = 0; self.lites[m] = 0; return self
    def _mark(self, k, ink, c):
        if ink: self.lites[k] = 0; self.lines[k & (self.ident > 0)] = 1; out = k & (self.ident == 0); self.mats.append(c); self.ident[out] = len(self.mats) - 1
        else:
            if self.more.get('hole') and k.mean() > .15: self.ident[k] = 0; self.lines[k] = 0; self.black[k] = 0; return
            self.lines[k] = 0; self.lites[k] = 1
    def cut(self, P, w=.7, w1=None, ink=1, mid=None, inside=True):
        super().cut(P, w, w1, ink, mid, inside); k = E.fill([E.ribbon(P, .05, .05 if w1 is None else w1, max(w if mid is None else mid, 1.5 if not inside else 0))]) > .5
        if inside: k &= self.body > .5
        self._mark(k, ink, self.more.get('string', 'c')); return self
    def solid(self, *paths, ink=1, polys=()):
        super().solid(*paths, ink=ink, polys=polys); self._mark(E.fill([E.curve(p) for p in paths] + list(polys)) > .5, ink, self.more.get('ink', 'k')); return self
    def picture(self):
        small = lambda f: cv2.resize(f.astype(np.float32), (G, G), interpolation=cv2.INTER_AREA)
        rays = (self.black > .5) & (self.ident == 0) & (self.lites < .5); self.mats.append(self.more.get('ray', 'g')); self.ident[cv2.dilate(rays.astype(np.uint8), np.ones((5, 5))).astype(bool) & (self.ident == 0) & (cv2.blur(rays.astype(np.float32), (9, 9)) > .3)] = len(self.mats) - 1
        cover = np.stack([small(self.ident == i) for i in range(len(self.mats))]); some = 1 - cover[0]; best = cover[1:].argmax(0) + 1; solid = some > .46; out = np.zeros((G, G, 4), np.uint8)
        tone = small(cv2.GaussianBlur(self.tone, (0, 0), 6)); lines, lites = small(self.lines), small(self.lites); lite = self.more.get('lite', 'e')
        idx = np.where(solid | (lites > .5), best, 0); big = {i: int((idx == i).sum()) for i in range(1, len(self.mats))}
        for y in range(G):
            for x in range(G):
                i = idx[y, x]
                if not i: continue
                c = RAMP[self.mats[i]]; t = tone[y, x]; k = 4 if t < .10 else 3 if t < .26 else 2 if t < .52 else 1
                if self.mats[i] == self.more.get('ray', 'g') and i == len(self.mats) - 1: k = 3
                if self.mats[i] == 'k' and self.more.get('ink', 'k') == 'k' and big[i] > 30 and i != len(self.mats) - 1: k = 1
                for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                    v, u = y + dy, x + dx; j = idx[v, u] if 0 <= v < G and 0 <= u < G else 0
                    if j > i and big[i] > 8 and big[j] > 5 and (self.mats[j] != self.mats[i] or dy + dx > 0): k = 0 if big[i] > 24 else 1
                if lines[y, x] > .44: k = 0
                p = c[k]
                if lites[y, x] > .42: p = RAMP[lite][4 if lites[y, x] > .7 else 3]
                out[y, x] = (*p, 255)
        # The dark line around the whole figure
        a = out[..., 3] > 0; b = np.pad(a, 1); e = (b[:-2, 1:-1] | b[2:, 1:-1] | b[1:-1, :-2] | b[1:-1, 2:]) & ~a; out[e] = (*INK, 255); return out
def one(n):
    f = DRAW[n]; p = Pixels(f.__name__, LOOK[n]); f(p); im = p.picture(); os.makedirs(OUT, exist_ok=True); Image.fromarray(im).quantize(255, method=Image.Quantize.FASTOCTREE, dither=0).save(f'{OUT}/{n}.png', optimize=True); return n
def load():
    import importlib.util as U; m = {}
    for part in ('icons', 'motifs', 'people', 'paths', 'paths2', 'lives'):
        s = U.spec_from_file_location(part, f'{ENG}/{part}.py'); q = U.module_from_spec(s); sys.modules[part] = q; s.loader.exec_module(q)
    return sys.modules['icons'].ICONS
DRAW = load()
if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if a in DRAW] or list(DRAW)
    with Pool(4) as pool:
        for n in pool.imap_unordered(one, names): pass
    if '--sheet' in sys.argv:
        k, c = 2, 13; s = Image.new('RGB', (c * 132, -(-len(names) // c) * 132), '#f6efe0')
        for i, n in enumerate(names):
            a = Image.open(f'{OUT}/{n}.png').convert('RGBA').resize((G * k, G * k), 0); s.paste(a, (i % c * 132 + 2, i // c * 132 + 2), a)
        s.save(sys.argv[sys.argv.index('--sheet') + 1])
