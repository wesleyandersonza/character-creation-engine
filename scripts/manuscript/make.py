"""Brings the pictures of the Scriptorium tool into the manuscript edition.

  SCRIPTORIUM=.../scriptorium/scripts python make.py PACK [portraits] [figures] [icons] [web]

PACK is the folder that "examples/art_pack.py" of that tool has filled. "portraits" paints the barkeepers without a background, "icons" paints the 76 icons, and "web" writes everything
in the size of the app to src/editions/manuscript/art and icons. "figures" paints the whole barkeepers with open eyes, closed eyes and an open mouth. Without a word, it does everything."""
import os, sys
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ED = os.path.join(HERE, '../../src/editions/manuscript'); sys.path.insert(0, os.environ['SCRIPTORIUM']); os.environ.setdefault('OMP_NUM_THREADS', '1')
from PIL import Image, ImageDraw, ImageFilter, ImageChops
PACK = sys.argv[1]; WHAT = sys.argv[2:] or ['portraits', 'figures', 'icons', 'web']; EXTRA = os.path.join(PACK, 'extra'); ICONS = os.path.join(PACK, 'icons')
KEEPS = 'Bram Hilde Sorin Ozra Zefira Pip Vask Berta Fizz Ilse'.split()
def portrait(a):
    """The head and the shoulders alone, for the bar."""
    name, mood = a; from scriptorium import cast; R = cast.R; old = R.sitter; again = []
    def sitter(p, *q, **k): again.append(lambda: old(p, *q, **k)); return old(p, *q, **k)
    R.sitter = sitter; p = cast.portrait(name, None, mood, 900); R.sitter = old; Image.fromarray(cut(p, again[0])).save(f'{EXTRA}/bust-{name.lower()}-{mood}.png'); return a
def figure(a):
    """The whole barkeeper with another look on the face, for the view at the bar. All three pictures have the same size."""
    name, mood = a; from scriptorium import cast; R = cast.R; old, scale = R.sitter, cast._vask
    R.sitter = lambda p, ob, at, size, _, *q, **k: old(p, ob, at, size, mood, *q, **k); cast._vask = lambda f, _: scale(f, mood)
    cast.figure(name, f'{EXTRA}/full-{name.lower()}-{mood}.png', px=2200); R.sitter, cast._vask = old, scale; return a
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
def icon(a):
    out, name, k = a; from scriptorium import icons
    icons.export(name, f'{ICONS}/{out}.png', px=320, **k); return out
def jobs():
    j = [(c, c, {}) for c in CLASSES] + [(f'sub-{k}', n, dict(shape='quatrefoil', field=f)) for k, (n, f) in SUBS.items()] + [(f'bg-{k}', n, dict(shape='tile')) for k, n in BACKS.items()] + [('mug', 'tankard', {})] + [(f'loose-{n.replace(" ", "-")}', n, dict(framed=False)) for n in LOOSE] + [(f'gear-{k}', n, dict(framed=False)) for k, n in GEAR.items()]
    return j
def save(im, path, long, q=82, trim=True):
    im = im.convert('RGBA')
    if trim: b = im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); im = im.crop(b)
    k = min(1, long / max(im.size)); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    if im.getchannel('A').getextrema()[0] == 255: im = im.convert('RGB')
    im.save(path, 'WEBP', quality=q, method=4)
def web():
    art, ic = f'{ED}/art', f'{ED}/icons'; os.makedirs(art, exist_ok=True); os.makedirs(ic, exist_ok=True); P = lambda n: Image.open(f'{PACK}/{n}.png').convert('RGBA'); I = lambda n: Image.open(f'{ICONS}/{n}.png').convert('RGBA')
    for n in ('tavern', 'castle', 'forest', 'harbour', 'crypt'): save(P(f'room-{n}'), f'{art}/room-{n}.webp', 1920, 80, False)
    for n in ('tavern-front', 'cellar', 'portal'): save(P(n), f'{art}/{n}.webp', 1920, 80, False)
    for n in ('hills', 'path', 'mountains', 'sky-day'): save(P(n), f'{art}/{n}.webp', 1600, 80, False)
    save(P('page-border'), f'{art}/page-border.webp', 1500, 78, False)
    for n in ('stairs-up', 'stairs-down', 'fireplace', 'door-closed', 'door-open', 'bookcase', 'tree-oak', 'castle-armour', 'forest-vines', 'harbour-anchor', 'crypt-gravestone'): save(P(n), f'{art}/{n}.webp', 560)
    for n in ('bar-counter', 'shelf-bottles', 'bench', 'notice-board', 'sign-blank'): save(P(n), f'{art}/{n}.webp', 760)
    for n in ('chandelier', 'chair', 'barrel', 'barrel-tap', 'tree-pine', 'tree-birch', 'tree-apple', 'bush', 'castle-far', 'village', 'windmill', 'castle-shield', 'castle-banner', 'forest-antlers', 'forest-mushrooms', 'harbour-wheel', 'harbour-net', 'crypt-skulls', 'crypt-cobweb', 'crypt-candle', 'herbs-hanging', 'frame-fallen', 'frame-legend', 'signpost', 'flowers', 'birds', 'window'): save(P(n), f'{art}/{n}.webp', 400)
    for n in ('crystal-dice', 'story-book', 'cards'): save(P(n), f'{art}/{n}.webp', 520)
    for n in ('crystal-ball', 'guest-book', 'hourglass', 'clockwork', 'mug', 'jug', 'goblet', 'plate-meat', 'plate-bread', 'fruit-bowl', 'candle-holder', 'dog', 'cat', 'pot-clay', 'basket', 'sack'): save(P(n), f'{art}/{n}.webp', 240)
    for k in KEEPS:
        save(P(f'keeper-{k.lower()}'), f'{art}/keeper-{k.lower()}.webp', 620)
        for m in ('open', 'blink', 'talk'):
            # Behind the bar, only the upper part can be seen.
            f = Image.open(f'{EXTRA}/full-{k.lower()}-{m}.png' if os.path.exists(f'{EXTRA}/full-{k.lower()}-{m}.png') else f'{PACK}/keeper-{k.lower()}.png').convert('RGBA'); save(f.crop((0, 0, f.width, round(f.height * .56))), f'{art}/full-{k.lower()}-{m}.webp', 1000, 80, False)
            save(Image.open(f'{EXTRA}/bust-{k.lower()}-{m}.png'), f'{art}/bust-{k.lower()}-{m}.webp', 640, 80, False)
    for c in CLASSES: save(P(f'hero-{c}'), f'{art}/hero-{c}.webp', 640)
    for k in ('map', 'sealed-scroll', 'quill-and-ink', 'scroll', 'open-helm'): save(I(f'loose-{k}'), f'{art}/loose-{k}.webp', 300)
    for k in GEAR: save(I(f'gear-{k}'), f'{art}/gear-{k}.webp', 160)
    # four playing cards, each with one picture
    for n, pics, col in (('weapons', ['longsword'], (150, 42, 34)), ('magic', ['star'], (38, 62, 128)), ('both', ['longsword', 'star'], (40, 98, 62)), ('any', ['orb'], (150, 104, 30))):
        w, h = 300, 440; c = Image.new('RGBA', (w * 2, h * 2)); d = ImageDraw.Draw(c); d.rounded_rectangle((4, 4, w * 2 - 5, h * 2 - 5), 44, (240, 228, 196), (70, 46, 28), 6); d.rounded_rectangle((36, 36, w * 2 - 37, h * 2 - 37), 28, None, col, 14); d.rounded_rectangle((58, 58, w * 2 - 59, h * 2 - 59), 18, None, (196, 150, 62), 6)
        for x in (96, w * 2 - 96):
            for y in (96, h * 2 - 96): d.ellipse((x - 16, y - 16, x + 16, y + 16), (206, 160, 64), (96, 62, 24), 4)
        for i, q in enumerate(pics): a = I(f'loose-{q}'); s = 440 if len(pics) == 1 else 340; a.thumbnail((s, s)); a = a.resize((round(a.width * s / max(a.size)), round(a.height * s / max(a.size)))); c.alpha_composite(a, (w - a.width // 2, h - a.height // 2 + (0 if len(pics) == 1 else (-150, 160)[i])))
        save(c, f'{art}/card-{n}.webp', 420)
    # a small board for the signs, and the wood of the notice board
    b = P('notice-board'); b = b.crop(b.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); c = b.resize((240, 150), Image.LANCZOS); c.alpha_composite(Image.new('RGBA', (208, 118), (250, 226, 172, 130)), (16, 16)); 
    for d, t in dict(tavern=None, castle=(192, 190, 188), forest=(184, 186, 134), harbour=(156, 180, 192), crypt=(172, 164, 180)).items():
        e = c
        if t: g = c.convert('L'); e = Image.merge('RGBA', [g.point(lambda v, k=k: min(255, int(v * k / 172))) for k in t] + [c.getchannel('A')])
        save(e, f'{art}/board-{d}.webp', 240, 90)
    w = b.crop((round(b.width * .09), round(b.height * .08), round(b.width * .91), round(b.height * .93))).convert('RGB').resize((640, 480), Image.LANCZOS); o = Image.new('RGB', (1280, 960)); o.paste(w, (0, 0)); o.paste(w.transpose(0), (640, 0)); o.paste(w.transpose(1), (0, 480)); o.paste(w.transpose(0).transpose(1), (640, 480)); o.save(f'{art}/wood.webp', 'WEBP', quality=78, method=4)
    # the flags: the cloth in five colours, with a picture on it
    F = P('flag-blank')
    for n, pic, col in (('home', 'castle-far', (150, 44, 38)), ('tavern', 'mug', (160, 104, 30)), ('codex', 'crystal-ball', (38, 104, 70)), ('inspect', None, (44, 72, 138)), ('undo', 'hourglass', (96, 60, 122)), ('settings', 'clockwork', (92, 84, 96))):
        b = F.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); f = F.crop(b); w = 300; f = f.resize((w, round(f.height * w / f.width)), Image.LANCZOS); f = Image.merge('RGBA', f.split()); g = f.convert('RGB').load(); px = f.load(); top = int(f.height * .075)
        # The cloth is red. Everything red takes the new colour, and the gold stays.
        for y in range(f.height):
            for x in range(w):
                r, gg, bb, aa = px[x, y]
                if aa and r > gg * 1.9 and r > bb * 1.6: k = r / 168; px[x, y] = tuple(min(255, int(v * k)) for v in col) + (aa,)
        short = Image.new('RGBA', (w, 372)); short.alpha_composite(f.crop((0, 0, w, 300))); short.alpha_composite(f.crop((0, f.height - 72, w, f.height)), (0, 300)); a = I('loose-reading-lens') if pic is None else P(pic); a = a.crop(a.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); a.thumbnail((150, 150)); short.alpha_composite(a, ((w - a.width) // 2, 128 - a.height // 2 + 8)); save(short, f'{art}/flag-{n}.webp', 260)
    for c in [j[0] for j in jobs() if not j[0].startswith(('loose-', 'gear-'))]: save(I(c), f'{ic}/{c}.webp', 220, 84)
    # the races: a portrait in the roundel of the classes
    ground = I('fighter')
    for race, who in RACES.items():
        n = 440; o = Image.new('RGBA', (n, n)); face = Image.open(f'{EXTRA}/bust-{who.lower()}-open.png').convert('RGBA').resize((n, n), Image.LANCZOS); m = Image.new('L', (n, n)); ImageDraw.Draw(m).ellipse((34, 34, n - 34, n - 34), fill=255); disc = Image.new('RGBA', (n, n), (44, 70, 128, 255) if race in ('human', 'dwarf', 'halfling', 'half-orc') else (122, 46, 56, 255)); disc.alpha_composite(face); o.paste(disc, (0, 0), m); d = ImageDraw.Draw(o)
        for k, (r, col, w) in enumerate(((n / 2 - 14, (84, 52, 20), 6), (n / 2 - 18, (206, 160, 64), 18), (n / 2 - 34, (84, 52, 20), 4), (n / 2 - 22, (244, 214, 128), 5))): d.ellipse((n / 2 - r, n / 2 - r, n / 2 + r, n / 2 + r), outline=col, width=w)
        save(o, f'{ic}/{race}.webp', 220, 84)
if __name__ == '__main__':
    os.makedirs(EXTRA, exist_ok=True); os.makedirs(ICONS, exist_ok=True)
    with ProcessPoolExecutor(4) as ex:
        if 'portraits' in WHAT: list(ex.map(portrait, [(k, m) for k in KEEPS for m in ('open', 'blink', 'talk')]))
        if 'figures' in WHAT: list(ex.map(figure, [(k, m) for k in KEEPS for m in ('open', 'blink', 'talk')]))
        if 'icons' in WHAT: list(ex.map(icon, [j for j in jobs() if not os.path.exists(f'{ICONS}/{j[0]}.png')]))
    if 'web' in WHAT: web()
