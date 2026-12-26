/** The main page: three frames, one for each version of the app. */
import headUrl from '@fontsource/eb-garamond/files/eb-garamond-latin-600-normal.woff2?url';
import { stayFresh } from '../../app/update';
import { drawStreet, SH, SW } from '../../tavern/art/street';
import placeUrl from '../../tavern/art/pages/place-heartwood.webp?url';
import dragonUrl from '../../tavern/art/pages/foe-dragon.webp?url';
import travellerUrl from '../../tavern/art/pages/you.webp?url';
import hatUrl from '../simple/icons/wizard.svg?url';
import './home.css';

// The tavern was at this address before. A bookmark of a character still finds its page.
if (/^#\/?[a-z]/.test(location.hash)) location.replace(`./pixel/${location.hash}`);

void new FontFace('EB Garamond', `url("${headUrl}")`, { weight: '600' }).load().then((f) => document.fonts.add(f)).catch(() => undefined);
const frame = (id: string, name: string, text: string, picture: string, href?: string) => `<${href ? `a href="${href}"` : 'div'} class="frame ${id}"><span class="picture" aria-hidden="true">${picture}</span><span class="words"><b>${name}</b><span>${text}</span>${href ? '' : '<em>Coming soon</em>'}</span></${href ? 'a' : 'div'}>`;
document.getElementById('root')!.innerHTML = `<main class="choice"><h1>Choose your version</h1>${[
  frame('plain', 'Plain', 'A character sheet in a few minutes.', `<img src="${hatUrl}" alt="">`, './simple/'),
  frame('pixel', 'Pixel', 'A tavern full of characters and stories.', '<canvas></canvas>', './pixel/'),
  frame('medieval', 'Medieval', 'The same tavern, painted like an old manuscript.', `<img class="land" src="${placeUrl}" alt=""><img class="man" src="${travellerUrl}" alt=""><img class="dragon" src="${dragonUrl}" alt="">`),
].join('')}</main>`;

/** The front of the tavern. It moves, unless the person does not want movement. Every pixel of the art has the same size on the screen. */
const c = document.querySelector('canvas')!, g = c.getContext('2d')!, art = Object.assign(document.createElement('canvas'), { width: SW, height: SH }), ag = art.getContext('2d')!, calm = matchMedia('(prefers-reduced-motion: reduce)');
let last = 0; const paint = (now: number) => {
  if (!document.hidden && now - last > 60) {
    last = now; const d = Math.min(2, devicePixelRatio), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const k = Math.max(1, Math.ceil(Math.max(w / 210, h / SH))); ag.imageSmoothingEnabled = false; drawStreet(ag, calm.matches ? 2 : now / 1000, 0, false); g.imageSmoothingEnabled = false; g.drawImage(art, Math.round(Math.min(0, Math.max(w - SW * k, w / 2 - 193 * k))), h - SH * k + Math.round(Math.min(0, (SH * k - h)) / 2), SW * k, SH * k);
  }
  if (!calm.matches || last < 1) requestAnimationFrame(paint); else setTimeout(() => requestAnimationFrame(paint), 400);
};
requestAnimationFrame(paint);
if (import.meta.env.PROD) stayFresh();
