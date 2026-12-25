/** Makes the PDF in the browser. The app loads this part only when somebody asks for a PDF. */
import bodyUrl from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff?url';
import boldUrl from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff?url';
import almendra from '@fontsource/almendra/files/almendra-latin-700-normal.woff?url';
import rokkitt from '@fontsource/rokkitt/files/rokkitt-latin-700-normal.woff?url';
import philosopher from '@fontsource/philosopher/files/philosopher-latin-700-normal.woff?url';
import messiri from '@fontsource/el-messiri/files/el-messiri-latin-700-normal.woff?url';
import cinzel from '@fontsource/cinzel/files/cinzel-latin-700-normal.woff?url';
import cormorant from '@fontsource/cormorant-sc/files/cormorant-sc-latin-700-normal.woff?url';
import grenze from '@fontsource/grenze/files/grenze-latin-700-normal.woff?url';
import skranji from '@fontsource/skranji/files/skranji-latin-400-normal.woff?url';
import metamorphous from '@fontsource/metamorphous/files/metamorphous-latin-400-normal.woff?url';
import germania from '@fontsource/germania-one/files/germania-one-latin-400-normal.woff?url';
import gotisch from '@fontsource/grenze-gotisch/files/grenze-gotisch-latin-700-normal.woff?url';
import trade from '@fontsource/trade-winds/files/trade-winds-latin-400-normal.woff?url';
import type { Entry } from '../rules/character';
import { cornerIcon, crest } from '../theme/icons';
import { styleOf, themeFor } from '../theme';
import type { Assets } from './kit';
import { heroPdf, npcPdf } from './sheets';

const HEADS: Record<string, string> = { druid: almendra, hunter: rokkitt, mage: philosopher, monk: messiri, paladin: cinzel, priest: cormorant, rogue: grenze, shaman: skranji, warlock: metamorphous, warrior: germania, deathknight: gotisch, demonhunter: trade };
const bytes = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error(`The font ${url} did not load.`); return new Uint8Array(await r.arrayBuffer()); };
/** Turns a picture into a file that a PDF can hold. */
async function paint(src: string, max: number, type: 'image/png' | 'image/jpeg'): Promise<Uint8Array | undefined> {
  try {
    const img = new Image(); img.src = src; await img.decode();
    const k = max / Math.max(img.width, img.height), canvas = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.9));
    return blob ? new Uint8Array(await blob.arrayBuffer()) : undefined;
  } catch { return undefined; }
}
export async function makePdf(e: Entry, long: boolean, plainHeads: boolean): Promise<Blob> {
  const { cls, sub, kind } = styleOf(e), { pal } = themeFor(cls, sub, { tone: 'light', contrast: false, font: 'plain' }, kind), pic = kind ? ['creature', kind] as const : [cls, sub] as const;
  const url = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`, corner = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="-8 -8 80 80">${cornerIcon(...pic, pal)}</svg>`;
  const [body, bold, head, icon, mark, portrait] = await Promise.all([bytes(bodyUrl), bytes(boldUrl), bytes(plainHeads ? boldUrl : HEADS[cls] ?? germania), paint(url(crest(...pic, pal, 'fine')), 720, 'image/png'), paint(url(corner), 220, 'image/png'), e.portrait ? paint(e.portrait, 420, 'image/jpeg') : undefined]);
  const assets: Assets = { body, bold, head, icon, mark, portrait };
  return new Blob([(e.kind === 'hero' ? await heroPdf(e, assets, long) : await npcPdf(e, assets, pal)) as BlobPart], { type: 'application/pdf' });
}
