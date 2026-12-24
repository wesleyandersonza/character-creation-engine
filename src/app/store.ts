import { useSyncExternalStore } from 'react';
import { readEntry, uid, type Entry } from '../rules/character';

export interface Settings {
  size: 'normal' | 'large' | 'huge';
  text: number;
  tone: 'light' | 'dark';
  contrast: boolean; calm: boolean; hand: 'right' | 'left'; scroll: boolean; tips: boolean; font: 'plain' | 'style'; dice: boolean; sound: boolean; loud: 'soft' | 'normal';
}
export const DEFAULTS: Settings = { size: 'normal', text: 100, tone: 'light', contrast: false, calm: false, hand: 'right', scroll: false, tips: true, font: 'style', dice: true, sound: true, loud: 'normal' };

const ENTRY = 'csm5e:entry:', SETTINGS = 'csm5e:settings', PROFILE = 'csm5e:profile';
/** The name of the person who uses this device, and what they do at the table. */
export interface Profile { name: string; role: 'gm' | 'pc' }
interface State { entries: Entry[]; settings: Settings; profile: Profile | null; problem: string }

const safe = <T>(fn: () => T, d: T): T => { try { return fn(); } catch { return d; } };
const parse = (s: string | null): unknown => safe(() => JSON.parse(s ?? 'null'), null);

function readSettings(): Settings {
  const r = parse(safe(() => localStorage.getItem(SETTINGS), null));
  const s = { ...DEFAULTS };
  if (r && typeof r === 'object') for (const k of Object.keys(DEFAULTS) as (keyof Settings)[]) {
    const v = (r as Record<string, unknown>)[k];
    if (typeof v === typeof DEFAULTS[k]) (s as Record<string, unknown>)[k] = v;
  }
  if (s.tone !== 'dark') s.tone = 'light';
  if (s.loud !== 'soft') s.loud = 'normal';
  s.text = Math.min(200, Math.max(90, s.text));
  return s;
}
function readProfile(): Profile | null {
  const r = parse(safe(() => localStorage.getItem(PROFILE), null)) as Partial<Profile> | null;
  return r && typeof r === 'object' && typeof r.name === 'string' && r.name.trim() && (r.role === 'gm' || r.role === 'pc') ? { name: r.name.slice(0, 60), role: r.role } : null;
}
function readAll(): Entry[] {
  return safe(() => {
    const out: Entry[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (!k.startsWith(ENTRY)) continue;
      const e = readEntry(parse(localStorage.getItem(k)));
      if (e) out.push(e);
    }
    return out;
  }, []);
}

let state: State = { entries: readAll(), settings: readSettings(), profile: readProfile(), problem: '' };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); };
export const useStore = <T>(pick: (s: State) => T): T => useSyncExternalStore(subscribe, () => pick(state));
export const getEntry = (id: string) => state.entries.find((e) => e.id === id);
export const allEntries = () => state.entries;

// ---- Saving. Changes reach the device a moment after the last edit, and always before the page closes. ----
const waiting = new Set<string>();
let timer = 0;
const FULL = 'This device could not save your last change. Its storage may be full or switched off. Save a backup file now, then remove a picture or an old character.';
function flush() {
  clearTimeout(timer);
  let failed = false;
  for (const id of waiting) {
    const e = getEntry(id);
    try {
      if (e) localStorage.setItem(ENTRY + id, JSON.stringify(e)); else localStorage.removeItem(ENTRY + id);
      waiting.delete(id);
    } catch { failed = true; }
  }
  if (failed && !state.problem) set({ problem: FULL });
  else if (!failed && state.problem === FULL) set({ problem: '' });
}
const queue = (id: string) => { waiting.add(id); clearTimeout(timer); timer = window.setTimeout(flush, 250); };
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  // Another tab changed something: show the new version here.
  window.addEventListener('storage', (ev) => {
    if (ev.key === SETTINGS) return set({ settings: readSettings() });
    if (ev.key === PROFILE) return set({ profile: readProfile() });
    if (!ev.key?.startsWith(ENTRY)) return;
    const id = ev.key.slice(ENTRY.length), e = readEntry(parse(ev.newValue));
    waiting.delete(id);
    set({ entries: e ? [...state.entries.filter((x) => x.id !== id), e] : state.entries.filter((x) => x.id !== id) });
  });
}
export const flushNow = flush;

// ---- Undo ----
const history = new Map<string, { entry: Entry; tag: string; at: number }[]>();
export const canUndo = (id: string) => (history.get(id)?.length ?? 0) > 0;
export function undo(id: string): boolean {
  const last = history.get(id)?.pop();
  if (!last) return false;
  put({ ...last.entry, updated: Date.now() });
  return true;
}
const put = (e: Entry) => { set({ entries: getEntry(e.id) ? state.entries.map((x) => (x.id === e.id ? e : x)) : [...state.entries, e] }); queue(e.id); };

/** Saves a new version. Edits with the same tag that follow quickly become one undo step. */
export function save(e: Entry, tag = '') {
  const old = getEntry(e.id);
  if (old) {
    const h = history.get(e.id) ?? [];
    const last = h.at(-1);
    if (tag && last?.tag === tag && Date.now() - last.at < 2500) last.at = Date.now();
    else { h.push({ entry: old, tag, at: Date.now() }); if (h.length > 60) h.shift(); }
    history.set(e.id, h);
  } else void navigator.storage?.persist?.().catch(() => false);
  put({ ...e, updated: Date.now() });
}
export function remove(id: string): Entry | undefined {
  const e = getEntry(id);
  set({ entries: state.entries.filter((x) => x.id !== id) });
  queue(id);
  return e;
}
export const putBack = (e: Entry) => put(e);
export function copyOf(e: Entry): Entry { return { ...structuredClone(e), id: uid(), name: `${e.name} (copy)`, updated: Date.now(), backedUp: 0 }; }
export function setSettings(s: Partial<Settings>) {
  const settings = { ...state.settings, ...s };
  safe(() => localStorage.setItem(SETTINGS, JSON.stringify(settings)), undefined);
  set({ settings });
}
export const getProfile = () => state.profile;
export const getSettings = () => state.settings;
export function setProfile(profile: Profile) {
  safe(() => localStorage.setItem(PROFILE, JSON.stringify(profile)), undefined);
  set({ profile });
}
export const clearProblem = () => set({ problem: '' });

// ---- Files and links ----
const APP = 'character-sheet-manager-5e';
export const toFile = (entries: Entry[]) => JSON.stringify({ app: APP, version: 1, saved: new Date().toISOString(), entries }, null, 1);
export function fromFile(text: string): Entry[] {
  const x = parse(text) as { entries?: unknown } | null;
  const list = Array.isArray(x) ? x : Array.isArray(x?.entries) ? x.entries : [x];
  return list.map(readEntry).filter((e): e is Entry => !!e);
}
export function markBackedUp(ids: string[]) {
  const now = Date.now();
  set({ entries: state.entries.map((e) => (ids.includes(e.id) ? { ...e, backedUp: now } : e)) });
  ids.forEach(queue);
}
export const needsBackup = (e: Entry) => e.updated > e.backedUp + 60_000 || !e.backedUp;
/** Adds characters from a file or link. One that is already here is added as a copy. */
export function bringIn(entries: Entry[]): Entry[] {
  return entries.map((e) => {
    const old = getEntry(e.id);
    const x = old ? { ...e, id: uid(), name: old.name === e.name ? `${e.name} (imported)` : e.name } : e;
    put(x);
    return x;
  });
}

const pipe = async (data: Uint8Array, t: CompressionStream | DecompressionStream) => {
  const w = t.writable.getWriter();
  const done = Promise.all([w.write(data as BufferSource), w.close()]);
  done.catch(() => undefined); // A damaged link fails in the reader below.
  const chunks: Uint8Array[] = [];
  let size = 0;
  const r = t.readable.getReader();
  for (;;) {
    const { done: end, value } = await r.read();
    if (end) break;
    size += value.length;
    if (size > 4_000_000) throw new Error('too large');
    chunks.push(value);
  }
  await done;
  const out = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
};
const b64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
/** Packs a character into text for a link. Pictures are left out because they are too large. */
export async function toLink(e: Entry): Promise<string> {
  const { portrait: _p, ...rest } = e;
  return b64(await pipe(new TextEncoder().encode(JSON.stringify(rest)), new CompressionStream('deflate-raw')));
}
export async function fromLink(code: string): Promise<Entry | null> {
  try { return readEntry(JSON.parse(new TextDecoder().decode(await pipe(unb64(code), new DecompressionStream('deflate-raw'))))); } catch { return null; }
}
