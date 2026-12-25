import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import type { Part, Stat } from '../rules/engine';

/** What the "?" panel shows for one thing on the page. */
export interface Explanation {
  title: string; what?: string; how?: string; parts?: Part[]; total?: number; stat?: Stat; page?: number; source?: string; see?: string[];
  /** Lets the player replace the number. Given only where that makes sense. */
  edit?: { value: number; worked: number; changed: boolean; set: (n: number | null) => void };
}
/** The game words that this panel can explain, and the name of the book for the page numbers. The app sets them when it starts. */
export type Words = Record<string, { title: string; what?: string; how?: string; page?: number; see?: string[] }>;
let GLOSSARY: Words = {}, BOOK = '';
export const setWords = (words: Words, book: string) => { GLOSSARY = words; BOOK = book; };
const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);

const registry = new Map<string, Explanation>();
let mode = false, open: string | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); };
export const useInspect = () => useSyncExternalStore(subscribe, () => mode);
export const useOpen = () => useSyncExternalStore(subscribe, () => open);
export const setInspect = (on: boolean) => { mode = on; if (!on) open = null; tell(); };
export const openExplanation = (key: string | null) => { open = key; tell(); };
export const getExplanation = (key: string): Explanation | undefined => registry.get(key) ?? (GLOSSARY[key] ? { ...GLOSSARY[key] } : undefined);

/**
 * Marks an element so that the "?" tool can explain it: <div {...x('ac')}>.
 * Pass more details to explain something that is not a general game term.
 */
export function x(key: string, more?: Partial<Explanation>): { 'data-x': string } {
  if (more) registry.set(key, { ...(GLOSSARY[more.source === undefined ? key : ''] ?? {}), ...more, title: more.title ?? GLOSSARY[key]?.title ?? key });
  return { 'data-x': key };
}
/** The same for a number that the sheet works out. "term" is the general explanation to use. */
export function xStat(term: string, stat: Stat, more: Partial<Explanation> = {}) {
  const g = GLOSSARY[term];
  registry.set(stat.key, { ...g, title: g?.title ?? term, ...more, stat, parts: stat.parts, total: stat.worked });
  return { 'data-x': stat.key };
}

// ---- Text in which game terms can be explained ----
const TERMS: [RegExp, string][] = [
  [/\b(short rest)\b/i, 'short-rest'], [/\b(long rest)\b/i, 'long-rest'], [/\b(saving throws?)\b/i, 'save'], [/\b(disadvantage)\b/i, 'advantage'], [/\b(advantage)\b/i, 'advantage'],
  [/\b(proficiency bonus)\b/i, 'prof'], [/\b(Armour Class|AC)\b/, 'ac'], [/\b(temporary hit points)\b/i, 'temp-hp'], [/\b(hit points)\b/i, 'hp'], [/\b(spell slots?)\b/i, 'slot'],
  [/\b(concentrat\w+)\b/i, 'concentration'], [/\b(critical hits?)\b/i, 'critical'], [/\b(bonus action)\b/i, 'bonus-action'], [/\b(reaction)\b/i, 'reaction'], [/\b(opportunity attacks?)\b/i, 'opportunity'],
  [/\b(ability checks?)\b/i, 'check'], [/\b(initiative)\b/i, 'initiative'], [/\b(cantrips?)\b/i, 'cantrip'], [/\b(exhaustion)\b/i, 'exhaustion'], [/\b(hit di(?:ce|e))\b/i, 'hit-dice'], [/\b(proficient)\b/i, 'proficient'],
  [/\b(Dash)\b/, 'dash'], [/\b(Disengage)\b/, 'disengage'], [/\b(Dodge)\b/, 'dodge'], [/\b(ritual)\b/i, 'ritual'], [/\b(\d*d\d+)\b/, 'dice'], [/\b(challenge rating)\b/i, 'cr'], [/\b(modifier)\b/i, 'modifier'],
];
export function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const used = new Set<string>();
  let rest = text, n = 0;
  while (rest) {
    let best: { i: number; word: string; key: string } | null = null;
    for (const [re, key] of TERMS) { if (used.has(key)) continue; const m = re.exec(rest); if (m && (!best || m.index < best.i || (m.index === best.i && m[1].length > best.word.length))) best = { i: m.index, word: m[1], key }; }
    if (!best) break;
    used.add(best.key);
    out.push(rest.slice(0, best.i), <span key={n++} className="term" {...x(best.key)}>{best.word}</span>);
    rest = rest.slice(best.i + best.word.length);
  }
  return <>{out}{rest}</>;
}

/** Listens for a choice while the "?" tool is on, and explains the thing instead of using it. */
export function InspectLayer() {
  const on = useInspect();
  useEffect(() => {
    document.documentElement.classList.toggle('inspecting', on);
    if (!on) return;
    const added = new Set<Element>();
    const reach = () => document.querySelectorAll('[data-x]').forEach((e) => {
      if (!e.matches('button,a,input,select,textarea,[tabindex]')) { e.setAttribute('tabindex', '0'); added.add(e); }
    });
    reach();
    const watch = new MutationObserver(reach);
    watch.observe(document.body, { childList: true, subtree: true });
    const stop = (ev: Event) => { ev.preventDefault(); ev.stopPropagation(); };
    const target = (ev: Event) => { const t = ev.target as Element; return t.closest('[data-tool]') ? undefined : (t.closest('[data-x]')?.getAttribute('data-x') ?? null); };
    const click = (ev: MouseEvent) => { const k = target(ev); if (k === undefined) return; stop(ev); openExplanation(k ?? 'nothing'); };
    const quiet = (ev: Event) => { if (target(ev) !== undefined && (ev.target as Element).closest('select,input,summary,label')) ev.preventDefault(); };
    const key = (ev: KeyboardEvent) => { if (ev.key !== 'Enter' && ev.key !== ' ') return; const k = target(ev); if (k === undefined) return; stop(ev); openExplanation(k ?? 'nothing'); };
    document.addEventListener('click', click, true);
    document.addEventListener('mousedown', quiet, true);
    document.addEventListener('keydown', key, true);
    return () => {
      watch.disconnect(); added.forEach((e) => e.removeAttribute('tabindex'));
      document.removeEventListener('click', click, true); document.removeEventListener('mousedown', quiet, true); document.removeEventListener('keydown', key, true);
    };
  }, [on]);
  return null;
}

export function ExplainPanel() {
  const key = useOpen();
  const box = useRef<HTMLElement>(null);
  const from = useRef<Element | null>(null);
  useEffect(() => {
    if (!key) return;
    if (!box.current?.contains(document.activeElement)) from.current = document.activeElement;
    box.current?.focus();
  }, [key]);
  if (!key) return null;
  const e = key === 'nothing' ? { title: 'Nothing to explain here', what: 'Choose something that has a dotted outline. To stop asking for explanations, choose the “?” button again.' } as Explanation : getExplanation(key);
  if (!e) return null;
  const close = () => { openExplanation(null); (from.current as HTMLElement | null)?.focus?.(); };
  const live = registry.get(key);
  const edit = live?.edit;
  return (
    <section className="explain" data-tool ref={box} tabIndex={-1} role="dialog" aria-labelledby="explain-title" onKeyDown={(ev) => { if (ev.key === 'Escape') close(); }}>
      <div className="head"><h2 id="explain-title">{e.title}</h2><button type="button" className="btn" onClick={close}>Close</button></div>
      <div className="explain-body">
        {e.what && <p>{e.what}</p>}
        {e.how && <><h3>How to use it here</h3><p>{e.how}</p></>}
        {e.parts && e.parts.length > 0 && (
          <><h3>How this number was worked out</h3>
            <table className="sum"><tbody>
              {e.parts.map((p, i) => <tr key={i}><th scope="row">{p.label}</th><td>{i === 0 && p.value >= 0 ? p.value : signed(p.value)}</td></tr>)}
              <tr className="total"><th scope="row">Total</th><td>{e.total}</td></tr>
            </tbody></table>
            {e.stat?.note && <p className="soft">{e.stat.note}</p>}
          </>
        )}
        {edit && <EditNumber {...edit} />}
        {e.see && e.see.filter((k) => GLOSSARY[k]).length > 0 && <><h3>Read more</h3><div className="row">{e.see.filter((k) => GLOSSARY[k]).map((k) => <button key={k} className="btn" onClick={() => openExplanation(k)}>{GLOSSARY[k].title}</button>)}</div></>}
        {(e.page || e.source) && <p className="soft">{[e.source, e.page ? `${BOOK}, page ${e.page}` : ''].filter(Boolean).join('. ')}</p>}
      </div>
    </section>
  );
}
function EditNumber({ value, worked, changed, set }: NonNullable<Explanation['edit']>) {
  return (
    <><h3>Change this number</h3>
      <div className="stepper" role="group" aria-label="Your own value">
        <button className="btn step" onClick={() => set(value - 1)} aria-label="1 lower">−</button>
        <output>{value}</output>
        <button className="btn step" onClick={() => set(value + 1)} aria-label="1 higher">+</button>
        {changed && <button className="btn" onClick={() => set(null)}>Use the worked-out number ({worked})</button>}
      </div></>
  );
}
