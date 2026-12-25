/** Files that come in and go out: campaign files from a Game Master, character files, and PDF files that carry a character. */
import { DECORS, decorFor, type DecorId } from './art/decor';
import { safeName, saveUrl } from '../app/save';
import { say } from '../ui/controls';
import { floorOf, fromFile, getState, takeNews, toFile, undo, type Campaign, type Context, type Hero } from './store';

const KEYS: [RegExp, 'name' | 'gm' | 'level' | 'decor' | 'story'][] = [[/^(campaign name|campaign|name|title)$/, 'name'], [/^(game master|dungeon master|gm|dm)$/, 'gm'], [/^(starting level|start level|level)$/, 'level'], [/^(decor|décor|place|style)$/, 'decor'], [/^(story|background|context|setting)$/, 'story']];
const decorIn = (s: string): DecorId | undefined => { const w = s.toLowerCase(); return DECORS.find((d) => w.includes(d.id))?.id ?? (w.trim() && decorFor(w) !== 'tavern' ? decorFor(w) : undefined); };
type News = Partial<Context> & { name: string };
const finish = (r: Record<string, string>, spare: string): News | null => {
  const name = (r.name || spare).trim().slice(0, 80), story = (r.story ?? '').trim().slice(0, 20_000), level = parseInt(r.level ?? '', 10); if (!name || (!r.name && !story)) return null;
  // The decor comes from its own line. Without one, the words of the story decide.
  return { name, ...(r.gm?.trim() ? { gm: r.gm.trim().slice(0, 80) } : {}), ...(level >= 1 && level <= 20 ? { level } : {}), ...(story ? { story } : {}), decor: decorIn(r.decor ?? '') ?? decorFor(`${name} ${story}`) };
};
/** Reads a campaign file. It is plain text with a few names and colons, or JSON with the same names. Other text becomes the story. */
export function readContext(text: string, file = ''): News | null {
  const spare = file.replace(/\.[^.]*$/, '').replace(/[-_]+/g, ' ');
  if (/^\s*[{[]/.test(text)) { try { const x = JSON.parse(text) as Record<string, unknown>, c = (x.campaign && typeof x.campaign === 'object' ? x.campaign : x) as Record<string, unknown>; return finish(Object.fromEntries(['name', 'gm', 'level', 'decor', 'story'].map((k) => [k, typeof c[k] === 'string' || typeof c[k] === 'number' ? String(c[k]) : ''])), ''); } catch { return null; } }
  const out: Record<string, string> = {}, rest: string[] = []; let story = false;
  for (const line of text.replace(/^\ufeff/, '').split(/\r\n?|\n/)) {
    if (story) { out.story += `\n${line}`; continue; } if (line.startsWith('#')) continue;
    const m = /^\s*([^:]{2,20}?)\s*:\s*(.*)$/.exec(line), key = m && KEYS.find(([k]) => k.test(m[1].toLowerCase()))?.[1];
    if (m && key) { out[key] = m[2]; story = key === 'story'; } else rest.push(line);
  }
  if (!out.story?.trim() && rest.join('').trim()) out.story = rest.join('\n'); return finish(out, spare);
}
export const writeContext = (c?: Context) => `# Campaign file for the Character Creation Engine
# Game Master: write after each colon, save the file, and send it to your players.
# Decor can be: ${DECORS.map((d) => d.id).join(', ')}. If you leave it empty, the app chooses it from your story.
Name: ${c?.name ?? ''}
Game Master: ${c?.gm ?? ''}
Starting level: ${c?.level ?? 1}
Decor: ${c?.decor ?? ''}
Story: ${c?.story ?? ''}
`;
export function saveBlob(blob: Blob, file: string) { const url = URL.createObjectURL(blob); saveUrl(url, file); setTimeout(() => URL.revokeObjectURL(url), 10_000); }
const day = () => new Date().toISOString().slice(0, 10);
export function saveFile(heroes: Hero[], name: string) { const file = `${safeName(name)}-${day()}.json`; saveBlob(new Blob([toFile(heroes)], { type: 'application/json' }), file); say(`Your file is saved as ${file}. Keep it in a safe place.`); }
export function saveContext(c?: Campaign) { const file = `${c ? safeName(c.name) : 'empty'}-campaign.txt`; saveBlob(new Blob([writeContext(c)], { type: 'text/plain' }), file); say(`The campaign file is saved as ${file}.`); }

/** Opens any file that the app knows. It returns the floor with the news, if there is one. */
export async function openFile(f: File, floor?: string): Promise<string | undefined> {
  const bad = (t: string) => { say(t); return undefined; };
  if (f.size > 30_000_000) return bad('This file is too large.');
  if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') {
    const text = await import('./pdf').then(async (m) => m.readSheet(new Uint8Array(await f.arrayBuffer()))).catch(() => null), r = text ? fromFile(text) : 'unknown';
    return typeof r === 'string' ? bad('This PDF has no character that the app can read. It must be a character sheet from this app, and other programs may remove the hidden part.') : (say(`${r.added[0]?.name ?? 'The character'} is here now.`, undo), r.added[0] && !r.added[0].fate ? floorOf(getState(), r.added[0]) : undefined);
  }
  const text = await f.text().catch(() => ''), r = fromFile(text);
  if (r === 'old') return bad('This file comes from the Azeroth character sheet app. Its rules are different, so this app cannot open it.');
  if (r !== 'unknown') { say(`The file is open. New characters: ${r.added.length}. New campaigns: ${r.rooms.length}.`, undo); return r.rooms.length === 1 ? r.rooms[0].id : r.added.length && !r.added[0].fate ? floorOf(getState(), r.added[0]) : undefined; }
  const news = readContext(text, f.name); if (!news || text.includes('\u0000')) return bad('The app cannot read this file. Choose a campaign file, or a file that this app saved.');
  const { campaign, fresh } = takeNews(news, floor); say(fresh ? `${campaign.name} has its own floor now.` : `The news for ${campaign.name} is on the board.`, undo); return campaign.id;
}
