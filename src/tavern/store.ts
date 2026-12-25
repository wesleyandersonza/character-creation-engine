/** Everything that the app remembers: characters, campaigns and settings. It stays in the browser on this device. */
import { useSyncExternalStore } from 'react';
import { getClass, getRace, subFor } from './basics';
import { getBackground } from './rules/backgrounds';
import { getThing } from './rules/gear';
import { ABILITIES, ALIGNMENTS, EMPTY, type Build, type Item, type Scores } from './rules/model';
import { kitOf } from './rules/work';

export type Role = 'main' | 'backup';
export type Way = 'game' | 'story' | 'guess';
export interface Hero extends Build {
  id: string; name: string;
  /** The campaign of this character. Without one, the character sits on the ground floor. */
  campaign: string | null; role: Role; notes: string; made: number; updated: number;
}
/** Each campaign is one floor of the tavern. */
export interface Campaign { id: string; name: string; made: number }
export type Draft = Omit<Hero, 'made' | 'updated' | 'notes'> & { way: Way; answers: number[] };
export interface Settings { size: 'normal' | 'large' | 'huge'; text: number; tone: 'light' | 'dark'; contrast: boolean; calm: boolean; hand: 'right' | 'left' }
export const DEFAULTS: Settings = { size: 'normal', text: 100, tone: 'light', contrast: false, calm: false, hand: 'right' };

// These names are different from the names of the first version of this app ("cce:entry:"), so its characters stay where they are.
const HERO = 'cce:5e:hero:', CAMPAIGN = 'cce:5e:campaign:', SETTINGS = 'cce:5e:settings', DRAFT = 'cce:5e:draft';
interface Data { heroes: Hero[]; campaigns: Campaign[] }
interface State extends Data { settings: Settings; draft: Draft | null; problem: boolean; past: Data[] }

const safe = <T>(fn: () => T, d: T): T => { try { return fn(); } catch { return d; } };
const parse = (s: string | null): unknown => safe(() => JSON.parse(s ?? 'null'), null);
const obj = (x: unknown) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}) as Record<string, unknown>;
const str = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '');
const num = (x: unknown, d: number) => (typeof x === 'number' && Number.isFinite(x) ? x : d);
const level = (x: unknown) => Math.min(20, Math.max(1, Math.round(num(x, 1))));
export const uid = () => crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;

/** The parts that a character and a draft have in common. Anything that the app does not know becomes empty. */
function core(r: Record<string, unknown>) {
  const cls = getClass(str(r.cls, 40))?.id ?? '', lvl = level(r.level);
  const base = obj(r.base), whole = (x: unknown, min: number, max: number, d: number) => Math.min(max, Math.max(min, Math.round(num(x, d)))), one = <T extends string>(x: unknown, l: readonly T[]) => l.find((v) => v === x) ?? l[0];
  const picks = Object.fromEntries(Object.entries(obj(r.picks)).slice(0, 80).map(([k, v]) => [k.slice(0, 40), Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 20).map((x: string) => x.slice(0, 60)) : []]));
  const gear = (Array.isArray(r.gear) ? r.gear : []).slice(0, 400).map(obj).flatMap((i): Item[] => { const id = str(i.id, 60), name = str(i.name, 120).trim(), n = whole(i.n, 1, 9999, 1); return id === 'own' ? (name ? [{ id, n, name }] : []) : getThing(id) ? [{ id, n, ...(i.worn === true && getThing(id)!.armor ? { worn: true } : {}) }] : []; });
  return { name: str(r.name, 80), race: getRace(str(r.race, 40))?.id ?? '', cls, sub: subFor(cls, str(r.sub, 40), lvl), level: lvl,
    base: ABILITIES.every((a) => typeof base[a] === 'number') ? Object.fromEntries(ABILITIES.map((a) => [a, whole(base[a], 1, 30, 10)])) as Scores : null, method: one(r.method, ['array', 'points', 'dice', 'own'] as const),
    background: getBackground(str(r.background, 40))?.id ?? '', picks, align: ALIGNMENTS.find((a) => a.id === r.align)?.id ?? '', traits: str(r.traits, 5000), ideal: str(r.ideal, 5000), bond: str(r.bond, 5000), flaw: str(r.flaw, 5000), funds: one(r.funds, ['kit', 'gold'] as const), gear, purse: whole(r.purse, 0, 1e9, 0), campaign: str(r.campaign, 80) || null, role: r.role === 'backup' ? 'backup' as const : 'main' as const };
}
/** Turns any object into a safe character, or returns null when it is not one. */
export function readHero(x: unknown): Hero | null {
  const r = obj(x), c = core(r), id = str(r.id, 80);
  return id && c.cls && c.race ? { ...c, id, notes: str(r.notes, 50_000), made: num(r.made, 0), updated: num(r.updated, 0) } : null;
}
export function readCampaign(x: unknown): Campaign | null {
  const r = obj(x), id = str(r.id, 80), name = str(r.name, 80).trim();
  return id && name ? { id, name, made: num(r.made, 0) } : null;
}
function readDraft(): Draft | null {
  const r = obj(parse(localStorage.getItem(DRAFT)));
  return r.way === 'game' || r.way === 'story' || r.way === 'guess' ? { ...core(r), id: str(r.id, 80) || uid(), way: r.way, answers: Array.isArray(r.answers) ? r.answers.filter((a) => typeof a === 'number').slice(0, 50) : [] } : null;
}
function readSettings(): Settings {
  const r = obj(parse(localStorage.getItem(SETTINGS))), yes = (k: string) => r[k] === true;
  return { size: r.size === 'large' || r.size === 'huge' ? r.size : 'normal', text: Math.min(200, Math.max(90, num(r.text, 100))), tone: r.tone === 'dark' ? 'dark' : 'light', contrast: yes('contrast'), calm: yes('calm'), hand: r.hand === 'left' ? 'left' : 'right' };
}
function readAll(): Data {
  const heroes: Hero[] = [], campaigns: Campaign[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith(HERO)) { const h = readHero(parse(localStorage.getItem(k))); if (h) heroes.push(h); }
    if (k.startsWith(CAMPAIGN)) { const c = readCampaign(parse(localStorage.getItem(k))); if (c) campaigns.push(c); }
  }
  return { heroes, campaigns };
}

const NONE: Data = { heroes: [], campaigns: [] };
let state: State = { ...safe(readAll, NONE), settings: safe(readSettings, DEFAULTS), draft: safe(readDraft, null), problem: false, past: [] };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); };
export const useTavern = <T>(pick: (s: State) => T): T => useSyncExternalStore(subscribe, () => pick(state));
export const getState = () => state;

// ---- Saving. Every item has its own place, so two open pages do not overwrite each other. ----
/** The items that this device could not save. The next change tries them again. */
const unsaved = new Set<string>();
function store<T extends { id: string }>(prefix: string, old: T[], now: T[]) {
  for (const x of old) if (!now.some((y) => y.id === x.id)) { unsaved.delete(prefix + x.id); safe(() => localStorage.removeItem(prefix + x.id), undefined); }
  for (const x of now) if (!old.includes(x) || unsaved.has(prefix + x.id)) try { localStorage.setItem(prefix + x.id, JSON.stringify(x)); unsaved.delete(prefix + x.id); } catch { unsaved.add(prefix + x.id); }
}
function write(next: Data, past: Data[]) {
  store(HERO, state.heroes, next.heroes); store(CAMPAIGN, state.campaigns, next.campaigns);
  set({ heroes: next.heroes, campaigns: next.campaigns, past, problem: unsaved.size > 0 });
}
let lastTag = '', lastAt = 0;
/** Saves a change. Changes with the same tag that follow quickly, such as letters in a name, become one step for Undo. */
function commit(next: Partial<Data>, tag = '') {
  const join = !!tag && tag === lastTag && Date.now() - lastAt < 2500 && state.past.length > 0;
  lastTag = tag; lastAt = Date.now();
  write({ heroes: next.heroes ?? state.heroes, campaigns: next.campaigns ?? state.campaigns }, join ? state.past : [...state.past, { heroes: state.heroes, campaigns: state.campaigns }].slice(-60));
}
export function undo(): boolean {
  const last = state.past.at(-1);
  if (!last) return false;
  lastTag = ''; write(last, state.past.slice(0, -1));
  return true;
}
if (typeof window !== 'undefined') window.addEventListener('storage', (ev) => {
  // Another page of the app changed something. Undo starts again, because its older steps do not know about that change.
  if (ev.key === SETTINGS) return set({ settings: safe(readSettings, DEFAULTS) });
  if (ev.key === null || ev.key.startsWith(HERO) || ev.key.startsWith(CAMPAIGN)) set({ ...safe(readAll, { heroes: state.heroes, campaigns: state.campaigns }), past: [] });
});
export function setSettings(s: Partial<Settings>) {
  const settings = { ...state.settings, ...s };
  safe(() => localStorage.setItem(SETTINGS, JSON.stringify(settings)), undefined);
  set({ settings });
}

// ---- Campaigns ----
export const GROUND = 'ground';
/** The floors above the ground floor, from the oldest campaign to the newest. */
export const floors = (list: Campaign[]) => [...list].sort((a, b) => a.made - b.made || a.id.localeCompare(b.id));
export function addCampaign(name: string): Campaign {
  const c = { id: uid(), name: name.trim().slice(0, 80), made: Math.max(Date.now(), ...state.campaigns.map((x) => x.made + 1)) };
  commit({ campaigns: [...state.campaigns, c] });
  return c;
}
export const renameCampaign = (id: string, name: string) => { if (name.trim()) commit({ campaigns: state.campaigns.map((c) => (c.id === id ? { ...c, name: name.trim().slice(0, 80) } : c)) }, `name:${id}`); };
/** Closes a floor. Its characters move to the ground floor, so nobody is lost. */
export const removeCampaign = (id: string) => commit({ campaigns: state.campaigns.filter((c) => c.id !== id), heroes: state.heroes.map((h) => (h.campaign === id ? { ...h, campaign: null, role: 'main' as const, updated: Date.now() } : h)) });

// ---- Characters ----
/** The characters of one floor. Someone whose campaign is not on this device sits on the ground floor. */
export const heroesOn = (s: Data, floor: string) => s.heroes.filter((h) => floorOf(s, h) === floor).sort((a, b) => a.made - b.made);
export const floorOf = (s: Data, h: Hero) => (s.campaigns.some((c) => c.id === h.campaign) ? h.campaign! : GROUND);
/** The draft gives its id to the character, because the look of a character in the pictures comes from the id. */
export function addHero(x: Partial<Draft> & Pick<Draft, 'name' | 'race' | 'cls'>): Hero {
  const d = { ...EMPTY, campaign: null, role: 'main' as const, ...x };
  const now = Date.now(), h: Hero = { id: d.id && !state.heroes.some((x) => x.id === d.id) ? d.id : uid(), ...build(d), ...kitOf(d), name: d.name.trim(), sub: subFor(d.cls, d.sub, d.level), campaign: d.campaign, role: d.campaign ? d.role : 'main', notes: '', made: now, updated: now };
  commit({ heroes: [...state.heroes, h] });
  void navigator.storage?.persist?.().catch(() => false);
  return h;
}
export const changeHero = (id: string, part: Partial<Hero>, tag = '') => commit({ heroes: state.heroes.map((h) => (h.id === id ? { ...h, ...part, updated: Date.now() } : h)) }, tag && `${tag}:${id}`);
export const copyHero = (h: Hero): Hero => { const c = { ...h, id: uid(), name: `${h.name} (copy)`, made: Date.now(), updated: Date.now() }; commit({ heroes: [...state.heroes, c] }); return c; };
export const removeHero = (id: string) => commit({ heroes: state.heroes.filter((h) => h.id !== id) });
export const titleOf = (h: Pick<Hero, 'name' | 'cls'>) => `${h.name} the ${getClass(h.cls)?.name ?? 'adventurer'}`;

// ---- The character that is being made ----
export function setDraft(draft: Draft | null) {
  safe(() => (draft ? localStorage.setItem(DRAFT, JSON.stringify(draft)) : localStorage.removeItem(DRAFT)), undefined);
  set({ draft });
}
/** Only the choices of a character, without its name and place. */
export const build = (d: Build): Build => Object.fromEntries((['sub', ...Object.keys(EMPTY)] as (keyof Build)[]).map((k) => [k, d[k]])) as unknown as Build;
export const newDraft = (way: Way, campaign: string | null): Draft => ({ ...EMPTY, id: uid(), way, answers: [], name: '', campaign, role: 'main' });

// ---- Files ----
export const toFile = (heroes: Hero[]) => JSON.stringify({ app: 'character-creation-engine', version: 2, saved: new Date().toISOString(), campaigns: state.campaigns.filter((c) => heroes.length === state.heroes.length || heroes.some((h) => h.campaign === c.id)), heroes }, null, 1);
export type FileResult = { added: Hero[]; rooms: number } | 'old' | 'unknown';
/** Adds the characters and campaigns of a file. Nothing that is already here changes: a character that exists is added as a second one. */
export function fromFile(text: string): FileResult {
  const r = obj(parse(text));
  if (Array.isArray(r.entries)) return 'old';
  const list = <T>(x: unknown, read: (y: unknown) => T | null) => (Array.isArray(x) ? x : []).map(read).filter((y): y is T => !!y);
  const rooms = list(r.campaigns, readCampaign).filter((c, i, all) => !state.campaigns.some((o) => o.id === c.id) && all.findIndex((o) => o.id === c.id) === i);
  const used = new Set(state.heroes.map((h) => h.id));
  const added = list(r.heroes, readHero).map((h) => { const x = used.has(h.id) ? { ...h, id: uid(), name: `${h.name} (from a file)` } : h; used.add(x.id); return x; });
  if (!added.length && !rooms.length) return 'unknown';
  commit({ campaigns: [...state.campaigns, ...rooms], heroes: [...state.heroes, ...added] });
  return { added, rooms: rooms.length };
}
