/** The manuscript edition: the pages and functions of the pixel edition, with paintings in the manner of old books. */
import '../pixel/main';
import './manuscript.css';
import { fetchPages, look, urlOf } from '../../tavern/art/pages';
import { edition } from '../../tavern/edition';
import * as painted from './stage';

/** Both editions must offer the same drawings. */
export const STAGE: typeof import('../pixel/stage') = painted;
for (const [name, file] of [['--border-art', 'page-border'], ['--border-dusk', 'page-border-dusk']]) document.documentElement.style.setProperty(name, `url("${urlOf(`art-${file}`)}")`);
/** The picture of a character for the PDF. */
edition.picture = async (h) => { const n = `art-hero-${h.cls || 'fighter'}`; fetchPages([n]); for (let i = 0; i < 60 && !look(n); i++) await new Promise((f) => setTimeout(f, 50)); const i = look(n) as HTMLImageElement | undefined; if (!i) return; const c = Object.assign(document.createElement('canvas'), { width: i.naturalWidth, height: i.naturalHeight }); c.getContext('2d')!.drawImage(i, 0, 0); return c; };
