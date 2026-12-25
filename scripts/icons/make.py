"""Draws all icons again: python3 scripts/icons/make.py (needs Pillow and numpy). Add names to draw only those."""
import sys, os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
import classes, lives, races, subs, subs2, wizard
PARTS = [classes, races, subs, subs2, lives]
OUT = os.path.join(os.path.dirname(__file__), '../../src/tavern/icons')
def one(n):
    if n == 'wizard': wizard.draw(f'{OUT}/wizard.png')
    else: {k: f for m in PARTS for k, f in m.ALL.items()}[n]().save(f'{OUT}/{n}.png')
    # Sixteen steps between empty and ink keep the file small.
    a = Image.open(f'{OUT}/{n}.png').resize((256, 256), Image.LANCZOS).getchannel('A').point(lambda v: round(v / 17)); p = Image.new('P', a.size); p.frombytes(a.tobytes()); p.putpalette([58, 40, 22] * 16)
    p.save(f'{OUT}/{n}.png', transparency=bytes(i * 17 for i in range(16)), bits=4, optimize=True)
    return n
def app_icons():
    """The icon of the app: the mug on parchment."""
    import base64, io
    from classes import mug
    big = io.BytesIO(); mug().save(big, 1000); big = Image.open(big)
    for name, size, room in (('icon-180', 180, .8), ('icon-192', 192, .86), ('icon-512', 512, .86), ('icon-maskable', 512, .6)):
        page = Image.new('RGB', (size, size), (246, 239, 224)); m = big.resize((int(size * room),) * 2, Image.LANCZOS); page.paste(m, ((size - m.width) // 2,) * 2, m); page.quantize(32).save(f'{OUT}/../../../public/{name}.png', optimize=True)
    data = base64.b64encode(open(f'{OUT}/../../../public/icon-192.png', 'rb').read()).decode()
    open(f'{OUT}/../../../public/icon.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><image href="data:image/png;base64,{data}" width="192" height="192"/></svg>\n')
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); names = sys.argv[1:] or ['wizard', *(k for m in PARTS for k in m.ALL)]
    with ProcessPoolExecutor() as ex: print(*ex.map(one, names))
    if len(sys.argv) == 1: app_icons()
