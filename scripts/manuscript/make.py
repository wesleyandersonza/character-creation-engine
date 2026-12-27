"""Brings the pictures of the Scriptorium tool into the manuscript edition.

  SCRIPTORIUM=.../scriptorium/scripts python make.py PACK [portraits] [figures] [icons] [web] [credits]

PACK is the folder that "examples/art_pack.py" of that tool has filled with the rooms, the furniture, the people and the 75 icons. "portraits" paints the barkeepers without a background,
"figures" paints the whole barkeepers with open eyes, closed eyes and an open mouth, "icons" paints the equipment and the things on the table, and "web" writes everything in the size of the app
to src/editions/manuscript/art and icons. "credits" writes docs/CREDITS-MEDIEVAL.md, the list of the sources. Without a word, it does everything.
"front.mjs" in this folder then takes the picture of the street for the main page."""
import os, sys
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ED = os.path.join(HERE, '../../src/editions/manuscript'); sys.path.insert(0, os.environ['SCRIPTORIUM']); os.environ.setdefault('OMP_NUM_THREADS', '1')
from PIL import Image, ImageDraw, ImageFilter, ImageChops
PACK = sys.argv[1]; WHAT = sys.argv[2:] or ['portraits', 'figures', 'icons', 'web', 'credits']; EXTRA = os.path.join(PACK, 'extra'); ICONS = os.path.join(PACK, 'icons')
KEEPS = 'Bram Hilde Sorin Ozra Zefira Pip Vask Berta Fizz Ilse'.split()
def portrait(a):
    """The head and the shoulders alone, for the bar."""
    name, mood = a; from scriptorium import cast; R = cast.R; old = R.sitter; again = []
    def sitter(p, *q, **k): again.append(lambda: old(p, *q, **k)); return old(p, *q, **k)
    R.sitter = sitter; p = cast.portrait(name, None, mood, 900); R.sitter = old; Image.fromarray(cut(p, again[0])).save(f'{EXTRA}/bust-{name.lower()}-{mood}.png'); return a
def figure(a):
    """The whole barkeeper with another look on the face, for the view at the bar. All three pictures have the same size."""
    name, mood = a; from scriptorium import cast; R = cast.R; old, him = R.sitter, cast.CAST['Vask']
    if name == 'Vask': cast.CAST['Vask'] = dict(him, before=lambda f: cast._vask(f, mood))      # The head of the dragon has three looks of its own.
    else: R.sitter = lambda p, ob, at, size, _, *q, **k: old(p, ob, at, size, mood, *q, **k)
    cast.figure(name, f'{EXTRA}/full-{name.lower()}-{mood}.png', px=2200); R.sitter, cast.CAST['Vask'] = old, him; return a
def cut(p, draw):
    import numpy as np
    m = p.outline(draw); im = np.asarray(p.image() if callable(getattr(p, 'image', None)) else p.im)[..., :3]; m = np.asarray(m, float); m = m / max(m.max(), 1e-6)
    if m.shape != im.shape[:2]: m = np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(im.shape[1::-1])) / 255.
    return np.dstack([im.astype('uint8'), (np.clip(m, 0, 1) * 255).astype('uint8')])
RACES = {'human': 'Bram', 'dwarf': 'Hilde', 'elf': 'Sorin', 'half-orc': 'Ozra', 'tiefling': 'Zefira', 'halfling': 'Pip', 'dragonborn': 'Vask', 'gnome': 'Fizz', 'half-elf': 'Ilse'}
CLASSES = 'barbarian bard cleric druid fighter monk paladin ranger rogue sorcerer warlock wizard'.split()
R_, B_, G_, V_, P_ = 'vermilion', 'azure', 'verdigris', 'murrey', 'rose'
SUBS = dict(berserker=('greataxe', R_), totem=('paw', R_), lore=('quill and ink', B_), valor=('horn', B_), knowledge=('eye', P_), life=('heart', B_), light=('candle', B_), nature=('tree', P_), tempest=('trident', B_), trickery=('mask', V_), war=('warhammer', R_), land=('mountain', G_), moon=('moon', B_), champion=('crown', R_), battlemaster=('lance', R_), eldritch=('shortsword', V_),
            hand=('quarterstaff', P_), shadow=('dark hood', V_), elements=('flame', B_), devotion=('shield', B_), ancients=('oak', P_), vengeance=('greatsword', R_), hunter=('quiver', G_), beastmaster=('falcon', G_), thief=('lockpicks', P_), assassin=('dagger', V_), trickster=('dice', B_), draconic=('horns', R_), wild=('star', V_), archfey=('mushroom', G_), fiend=('skull', R_), oldone=('orb', V_),
            abjuration=('amulet', B_), conjuration=('key', V_), divination=('reading lens', B_), enchantment=('ring', V_), evocation=('wand', R_), illusion=('hand mirror', V_), necromancy=('hourglass', G_), transmutation=('potion', B_))
BACKS = {'acolyte': 'holy symbol', 'charlatan': 'coins', 'criminal': 'chest', 'custom': 'banderole', 'entertainer': 'drum', 'folk-hero': 'pitchfork', 'guild-artisan': 'mortar and pestle', 'hermit': 'lantern', 'noble': 'chalice', 'outlander': 'campfire', 'sage': 'scroll', 'sailor': 'rope', 'soldier': 'helm', 'urchin': 'pouch'}
LOOSE = ['map', 'sealed scroll', 'quill and ink', 'scroll', 'longsword', 'star', 'wand', 'orb', 'tankard', 'open book', 'key', 'hourglass', 'reading lens', 'open helm']
GEAR = dict(sword='longsword', dagger='dagger', axe='battleaxe', mace='mace', staff='quarterstaff', spear='spear', bow='longbow', arrows='quiver', armor='breastplate', leather='leather armour', shield='shield', pack='backpack', potion='potion', book='spellbook', scroll='scroll', torch='torch', rope='rope', tool='mortar and pestle', music='lute', dice='dice', holy='holy symbol', clothes='cloak', coins='coin pouch', bag='pouch')
# Equipment that people painted in the old books. These pictures are traced, so the app shows them and not the drawing with the same name in GEAR. The other drawings show the object more exactly.
TRACED = dict(sword='crossed swords', dagger='mailed arm with a sword', axe='crossed axes', mace='war hammer', staff='crossed lily staffs', bow='arm drawing a bow', shield='shield with a red cross', scroll='parchment with a seal', torch='burning brand', tool='golden shears', music='lute', dice='three dice', holy='golden cross', bag='tied sack', star='shield with a star')
def icon(a):
    out, name, k = a; from scriptorium import icons, objects, redraw
    if k is None: (redraw if name in redraw.names() else objects).export(name, f'{ICONS}/{out}.png', px=900); return out
    icons.export(name, f'{ICONS}/{out}.png', px=320, **k); return out
def jobs():
    """The 75 icons of races, classes, subclasses and backgrounds come from the pack. Only the small pictures for the bar and for the equipment are painted here."""
    return [('mug', 'tankard', {})] + [(f'loose-{n.replace(" ", "-")}', n, dict(framed=False)) for n in LOOSE] + [(f'gear-{k}', n, dict(framed=False)) for k, n in GEAR.items()] + [(f'traced-{k}', n, None) for k, n in TRACED.items()]
def save(im, path, long, q=82, trim=True):
    im = im.convert('RGBA')
    if trim: b = im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); im = im.crop(b)
    k = min(1, long / max(im.size)); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    if im.getchannel('A').getextrema()[0] == 255: im = im.convert('RGB')
    im.save(path, 'WEBP', quality=q, method=4)
def box(im): return im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
def soft(im):
    """A drawing with softer colours and a brown line, so that it fits beside the traced pictures."""
    import numpy as np
    a = np.float32(np.asarray(im)); g = a[..., :3].mean(-1, keepdims=True); c = (a[..., :3] * .74 + g * .26) / 255; c = np.float32((66, 44, 34)) / 255 * .62 * (1 - c) + c * (1 - .1 * (1 - c)); a[..., :3] = np.clip(c * 1.07, 0, 1) * 255; return Image.fromarray(np.uint8(a), 'RGBA')
def flags(P, I, art):
    """The plain banner in six colours, with a picture on it. A long piece of the cloth in the middle is left out, because the flags of the app are short."""
    import numpy as np
    F = np.float32(np.asarray(P('flag-blank'))); rod = F[1000:, 322:404]; rod[:] = F[1000:, 246:328][:, ::-1]      # The cloth covers the red rod between the two slits.
    F = np.concatenate([F[352:900], F[1268:1504]])[:, 50:704]; h, w = F.shape[:2]; Y = np.arange(h)[:, None] / h; cloth = (Y > .072) & (F[..., 0] - F[..., 2] < 60)
    for n, pic, col in (('home', 'castle-far', (158, 48, 40)), ('tavern', 'jug', (172, 112, 32)), ('codex', 'crystal-ball', (40, 110, 74)), ('inspect', None, (48, 78, 148)), ('undo', 'hourglass', (100, 64, 128)), ('settings', 'clockwork', (96, 88, 100))):
        f = F.copy(); dye = np.where((Y > .94)[..., None], np.float32((214, 168, 70)), np.float32(col)); f[..., :3] = np.where(cloth[..., None], f[..., :3] / 236 * dye * (1.06 - .16 * Y[..., None]), f[..., :3])
        f = Image.fromarray(np.uint8(np.clip(f, 0, 255)), 'RGBA').resize((464, 592), Image.LANCZOS); a = box(I('loose-reading-lens') if pic is None else P(pic)); a.thumbnail((236, 226), Image.LANCZOS); glow = Image.new('RGBA', a.size, (30, 14, 8, 150)); glow.putalpha(a.getchannel('A').point(lambda v: v * 150 // 255)); under = Image.new('RGBA', f.size); under.alpha_composite(glow, ((464 - a.width) // 2 + 4, 178 - a.height // 2 + 8)); f.alpha_composite(under.filter(ImageFilter.GaussianBlur(7))); f.alpha_composite(a, ((464 - a.width) // 2, 178 - a.height // 2)); save(f, f'{art}/flag-{n}.webp', 300, trim=False)
def boards(P, art):
    """The board of the traced sign without its chains. In the middle it is lighter, so that the words are easy to read."""
    b = P('sign-blank').crop((52, 618, 1548, 1348)).resize((480, 300), Image.LANCZOS); soft = Image.new('L', (480, 300)); ImageDraw.Draw(soft).rounded_rectangle((26, 26, 453, 273), 16, fill=150); b.paste(Image.new('RGBA', b.size, (250, 226, 176, 255)), (0, 0), soft.filter(ImageFilter.GaussianBlur(11)))
    for d, t in dict(tavern=None, castle=(196, 194, 190), forest=(186, 190, 136), harbour=(156, 182, 198), crypt=(176, 168, 186)).items():
        e = b
        if t: g = b.convert('L'); m = Image.merge('RGB', [g.point(lambda v, k=k: min(255, int(v * k / 178))) for k in t]); e = Image.blend(b.convert('RGB'), m, .86).convert('RGBA'); e.putalpha(b.getchannel('A'))
        save(e, f'{art}/board-{d}.webp', 240, 90, False)
    b = box(P('notice-board')); w = b.crop((round(b.width * .09), round(b.height * .08), round(b.width * .91), round(b.height * .93))).convert('RGB').resize((640, 480), Image.LANCZOS); o = Image.new('RGB', (1280, 960)); o.paste(w, (0, 0)); o.paste(w.transpose(0), (640, 0)); o.paste(w.transpose(1), (0, 480)); o.paste(w.transpose(0).transpose(1), (640, 480)); o.save(f'{art}/wood.webp', 'WEBP', quality=78, method=4)
def border(P, art):
    """A frame that fits around every page: the ivy leaves, the coloured bar and the knots of the ivy page. A side is as long as the page needs, because its two ends meet without a gap."""
    import numpy as np
    a = np.float32(np.asarray(P('page-border').convert('RGB'))); N, L = 430, 1100; ground = a[700:1500, 520:1240]; big = np.tile(np.concatenate([np.concatenate([ground, ground[:, ::-1]], 1), np.concatenate([ground[::-1], ground[::-1, ::-1]], 1)]), (2, 2, 1))
    side = a[425:425 + L // 2, 60:60 + N].copy(); foot = a[1715:1715 + N, 500:500 + L // 2].copy(); corner = a[1715:1715 + N, 60:60 + N].copy()
    def clean(t, y0, x0, y1, x1, soft=10):      # Empty parchment covers the leaves that would be cut.
        m = np.zeros(t.shape[:2], np.float32); m[y0:y1, x0:x1] = 1; m = np.asarray(Image.fromarray(np.uint8(m * 255)).filter(ImageFilter.GaussianBlur(soft / 3)), np.float32)[..., None] / 255; t[:] = t * (1 - m) + big[200:200 + t.shape[0], 200:200 + t.shape[1]] * m
    clean(foot, 0, 0, 76, L // 2); clean(corner, 0, 402, 74, N)
    side = np.concatenate([side, side[::-1]]); foot = np.concatenate([foot, foot[:, ::-1]], 1); o = np.zeros((N * 2 + L, N * 2 + L, 3), np.float32); o[:] = big[:o.shape[0], :o.shape[1]]
    o[N:N + L, :N] = side; o[N:N + L, -N:] = side[:, ::-1]; o[-N:, N:N + L] = foot; o[:N, N:N + L] = foot[::-1]; o[-N:, :N] = corner; o[-N:, -N:] = corner[:, ::-1]; o[:N, :N] = corner[::-1]; o[:N, -N:] = corner[::-1, ::-1]
    k = 960 / o.shape[0]; i = Image.fromarray(np.uint8(np.clip(o, 0, 255))).resize((960, 960), Image.LANCZOS); i.save(f'{art}/page-border.webp', 'WEBP', quality=80, method=4)
    # For the dark mode: golden leaves on dark parchment.
    a = np.float32(np.asarray(i)); d = np.clip((222 - a.mean(-1, keepdims=True)) / 150, 0, 1) ** .8; a = np.float32((42, 30, 20)) * (1 - d) + np.float32((178, 138, 84)) * d; Image.fromarray(np.uint8(a)).save(f'{art}/page-border-dusk.webp', 'WEBP', quality=74, method=4); print('border: slice', round(N * k, 1))
def web():
    from table import longtable
    art, ic = f'{ED}/art', f'{ED}/icons'; os.makedirs(art, exist_ok=True); os.makedirs(ic, exist_ok=True); P = lambda n: Image.open(f'{PACK}/{n}.png').convert('RGBA'); I = lambda n: Image.open(f'{ICONS}/{n}.png').convert('RGBA')
    for n in ('tavern', 'castle', 'forest', 'harbour', 'crypt'): save(P(f'room-{n}'), f'{art}/room-{n}.webp', 1920, 80, False)
    for n in ('tavern-front', 'cellar', 'portal'): save(P(n), f'{art}/{n}.webp', 1920, 80, False)
    for n in ('hills', 'path', 'mountains', 'sky-day'): save(P(n), f'{art}/{n}.webp', 1600, 80, False)
    save(longtable(P('table-long')), f'{art}/table-banquet.webp', 1240, 84)
    for n in ('stairs-up', 'stairs-down', 'bar-counter', 'bench', 'shelf-bottles'): save(P(n), f'{art}/{n}.webp', 720)
    for n in ('fireplace', 'door-closed', 'door-open', 'bookcase', 'tree-oak', 'castle-armour', 'castle-banner', 'forest-vines', 'harbour-anchor', 'crypt-gravestone', 'crypt-candle'): save(P(n), f'{art}/{n}.webp', 560)
    for n in ('notice-board', 'sign-blank', 'chandelier', 'barrel', 'barrel-tap', 'tree-pine', 'tree-birch', 'tree-apple', 'bush', 'castle-far', 'village', 'windmill', 'castle-shield', 'forest-antlers', 'forest-mushrooms', 'harbour-wheel', 'harbour-net', 'crypt-skulls', 'crypt-cobweb', 'herbs-hanging', 'frame-fallen', 'frame-legend', 'signpost', 'flowers', 'window', 'wall-lantern', 'birds', 'chair'): save(P(n), f'{art}/{n}.webp', 400)
    save(P('table-long'), f'{art}/table-long.webp', 900)
    for n in ('crystal-dice', 'story-book', 'cards'): save(P(n), f'{art}/{n}.webp', 520)
    for n in ('crystal-ball', 'guest-book', 'hourglass', 'clockwork', 'mug', 'jug', 'goblet', 'plate-meat', 'plate-bread', 'fruit-bowl', 'candle-holder', 'jug-blue', 'dog', 'cat', 'pot-clay', 'basket', 'sack'): save(P(n), f'{art}/{n}.webp', 240)
    for k in KEEPS:
        save(P(f'keeper-{k.lower()}'), f'{art}/keeper-{k.lower()}.webp', 620)
        for m in ('open', 'blink', 'talk'):
            # Behind the bar, only the upper part can be seen.
            f = Image.open(f'{EXTRA}/full-{k.lower()}-{m}.png' if os.path.exists(f'{EXTRA}/full-{k.lower()}-{m}.png') else f'{PACK}/keeper-{k.lower()}.png').convert('RGBA'); save(f.crop((0, 0, f.width, round(f.height * .56))), f'{art}/full-{k.lower()}-{m}.webp', 1000, 80, False)
            save(Image.open(f'{EXTRA}/bust-{k.lower()}-{m}.png'), f'{art}/bust-{k.lower()}-{m}.webp', 640, 80, False)
    for c in CLASSES: save(P(f'hero-{c}'), f'{art}/hero-{c}.webp', 640)
    for k in ('map', 'quill-and-ink', 'scroll', 'open-helm'): save(I(f'loose-{k}'), f'{art}/loose-{k}.webp', 300)
    save(I('traced-scroll'), f'{art}/loose-sealed-scroll.webp', 300)
    for k in GEAR: save(I(f'traced-{k}') if k in TRACED else soft(I(f'gear-{k}')), f'{art}/gear-{k}.webp', 160)
    # four playing cards: two swords, a star, a sword and a star, and dice for a surprise. The star is cut out of its dark shield.
    import numpy as np
    a = np.float32(np.asarray(I('traced-star'))); a[..., 3] *= np.asarray(Image.fromarray(np.uint8(np.clip((a[..., 0] - a[..., 2] - 34) / 40, 0, 1) * 255)).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(1)), np.float32) / 255; star = Image.fromarray(np.uint8(a), 'RGBA'); CARD = {'star': star, 'swords': I('traced-sword'), 'sword': I('traced-dagger'), 'dice': I('traced-dice')}
    for n, pics, col in (('weapons', ['swords'], (150, 42, 34)), ('magic', ['star'], (38, 62, 128)), ('both', ['sword', 'star'], (40, 98, 62)), ('any', ['dice'], (150, 104, 30))):
        w, h = 300, 440; c = Image.new('RGBA', (w * 2, h * 2)); d = ImageDraw.Draw(c); d.rounded_rectangle((4, 4, w * 2 - 5, h * 2 - 5), 44, (240, 228, 196), (70, 46, 28), 6); d.rounded_rectangle((36, 36, w * 2 - 37, h * 2 - 37), 28, None, col, 14); d.rounded_rectangle((58, 58, w * 2 - 59, h * 2 - 59), 18, None, (196, 150, 62), 6)
        for x in (96, w * 2 - 96):
            for y in (96, h * 2 - 96): d.ellipse((x - 16, y - 16, x + 16, y + 16), (206, 160, 64), (96, 62, 24), 4)
        for i, q in enumerate(pics): a = box(CARD[q]); s = 440 if len(pics) == 1 else 330; a = a.resize((round(a.width * s / max(a.size)), round(a.height * s / max(a.size))), Image.LANCZOS); c.alpha_composite(a, (w - a.width // 2, h - a.height // 2 + (0 if len(pics) == 1 else (-150, 160)[i])))
        save(c, f'{art}/card-{n}.webp', 420)
    flags(P, I, art); boards(P, art); border(P, art); save(I('mug'), f'{ic}/mug.webp', 220, 84)
    for n in CLASSES + list(RACES) + [f'sub-{k}' for k in SUBS] + [f'bg-{k}' for k in BACKS]: save(P(n), f'{ic}/{n}.webp', 240, 84)
def credits():
    """The list of the sources: one line for every picture of the set that the app uses, and for the equipment that is traced."""
    from scriptorium import objects, redraw
    rows = {l.split('`')[1]: l for l in open(f'{PACK}/CREDITS.md', encoding='utf8') if l.startswith('| `')}; have = {f[:-5] for d in ('art', 'icons') for f in os.listdir(f'{ED}/{d}') if f.endswith('.webp')} | {'flag-blank', 'sign-blank', 'notice-board', 'table-long', 'tavern-front', 'jug-blue', 'wall-lantern'}
    use = [n for n in rows if n in have or n.startswith('keeper-')]; icons = [n for n in use if n != 'mug' and os.path.exists(f'{ED}/icons/{n}.webp')]; people = [n for n in use if n.startswith(('hero-', 'keeper-'))]; rest = [n for n in use if n not in icons and n not in people]; HEAD = '| File | Shows | Made from | Source |\n|---|---|---|---|\n'
    shown = {'sword': '`gear-sword`, `card-weapons`', 'dagger': '`gear-dagger`, `card-both`', 'dice': '`gear-dice`, `card-any`', 'scroll': '`gear-scroll`, `loose-sealed-scroll`', 'star': '`card-magic`, `card-both`'}
    line = lambda k, n: f"| {shown.get(k, f'`gear-{k}`')} | {n} | traced | {(redraw if n in redraw.names() else objects).credit(n)} |\n"
    text = open(os.path.join(HERE, 'credits.md'), encoding='utf8').read()
    for mark, part in dict(SCENES=HEAD + ''.join(rows[n] for n in rest), PEOPLE=HEAD + ''.join(rows[n] for n in people), ICONS=HEAD + ''.join(rows[n] for n in icons), GEAR=HEAD + ''.join(line(k, n) for k, n in TRACED.items())).items(): text = text.replace('{' + mark + '}\n', part)
    open(os.path.join(HERE, '../../docs/CREDITS-MEDIEVAL.md'), 'w', encoding='utf8').write(text); print('credits:', len(rest), 'scenes and things,', len(people), 'people,', len(icons), 'icons,', len(TRACED), 'pieces of equipment'); print('without a line:', sorted(n for n in have if n not in rows and not n.startswith(('bust-', 'full-', 'gear-', 'card-', 'loose-', 'flag-', 'board'))))
if __name__ == '__main__':
    os.makedirs(EXTRA, exist_ok=True); os.makedirs(ICONS, exist_ok=True)
    with ProcessPoolExecutor(4) as ex:
        if 'portraits' in WHAT: list(ex.map(portrait, [(k, m) for k in KEEPS for m in ('open', 'blink', 'talk')]))
        if 'figures' in WHAT: list(ex.map(figure, [(k, m) for k in KEEPS for m in ('open', 'blink', 'talk')]))
        if 'icons' in WHAT: list(ex.map(icon, [j for j in jobs() if not os.path.exists(f'{ICONS}/{j[0]}.png')]))
    if 'web' in WHAT: web()
    if 'credits' in WHAT: credits()
