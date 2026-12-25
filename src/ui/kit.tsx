import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { themeFor } from '../theme';
import { crestUrl } from '../theme/icons';
import { x } from './explain';
import { Frame } from './frame';
import { rollD20, rollDice, die, type Roll } from '../rules/dice';
import { getSubclass } from '../rules/classes';
import { useRoom } from '../app/room';
import { getSettings, useStore } from '../app/store';
import { DiceTray } from '../dice/DiceTray';
import { looksOf } from '../dice/looks';
import { nameOf, TOTAL, type Thrown } from '../dice/plan';
import type { Cast } from '../dice/scene';
import { hush as quiet, play, rollDone, rollSound, switchSound } from '../sound/player';

// ---- Small shared state: messages and dice ----
function cell<T>(value: T) {
  const ls = new Set<() => void>();
  return { get: () => value, set: (v: T) => { value = v; ls.forEach((l) => l()); }, use: () => useSyncExternalStore((l) => { ls.add(l); return () => void ls.delete(l); }, () => value) };
}
interface Act { label: string; run: () => void }
const message = cell<{ text: string; n: number; seen?: boolean; undo?: () => void; acts?: Act[]; stay?: boolean } | null>(null);
let count = 0;
/** "stay" keeps the message open. Use it when the Undo button of the message exists nowhere else. */
export const say = (text: string, undo?: () => void, acts?: Act[], stay = false) => message.set({ text, n: ++count, undo, acts, stay });
export const hush = () => message.set(null);
/** A message stays on the page that it opens. It closes when the person goes on to another page. */
export const turnPage = () => { const m = message.get(); if (m?.seen) message.set(null); else if (m) message.set({ ...m, seen: true }); };

export interface RollNote { roll: Roll; bonus: number; damage?: { text: string; label: string; type?: string }[]; next?: { label: string; run: () => void }; cast?: Cast; rolling?: boolean; /** What happens when the dice lie still. */ after?: () => void; /** The person said that the attack misses. */ missed?: boolean }
const rolled = cell<RollNote[]>([]);
const still = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
let timer = 0;
/** Shows the result, also when the dice still roll. */
export function finishRoll() {
  clearTimeout(timer);
  const [top, ...rest] = rolled.get();
  if (!top?.rolling) return;
  const cast = top.cast && { ...top.cast, start: Math.min(top.cast.start, performance.now() - TOTAL * 1000) };
  rolled.set([{ ...top, cast, rolling: false, after: undefined }, ...rest]); rollDone();
  top.after?.();
}
export const useRolling = () => !!rolled.use()[0]?.rolling;
export const clearRolls = () => { quiet(); finishRoll(); rolled.set([]); };
/** Throws the dice of a roll. The result appears when they lie still, or at once if the person wants no movement. */
function put(note: RollNote, type = '', big = false, replace = false) {
  quiet(); finishRoll();
  const m = message.get(); if (m && !m.undo && !m.acts) hush();
  const { roll } = note, show = getSettings().dice && roll.set.length > 0, calm = still(), looks = looksOf(type), attack = !!note.damage;
  const dice = roll.set.map((d, i): Thrown => ({ ...d, look: looks[i % looks.length], still: replace && i === 0 }));
  const how = { dice, total: roll.total, crit: big || (attack && roll.crit === 'hit'), lucky: roll.crit === 'hit' }, rolling = show && !calm;
  if (dice.length) rollSound(how, { attack, one: roll.crit === 'miss' }, rolling);
  const cast: Cast | undefined = show ? { ...how, calm, start: performance.now() } : undefined, old = replace ? rolled.get().slice(1) : rolled.get();
  rolled.set([{ ...note, cast, rolling, after: rolling ? note.after : undefined }, ...old.map((r) => (r.cast ? { ...r, cast: undefined } : r))].slice(0, 12));
  if (rolling) timer = window.setTimeout(finishRoll, TOTAL * 1000); else note.after?.();
}
export function rollCheck(label: string, bonus: number, more: Partial<RollNote> = {}): Roll {
  const roll = rollD20(label, bonus);
  put({ roll, bonus, ...more });
  return roll;
}
/** "type" is the damage type, such as fire. It decides how the dice look. */
export function rollDamage(label: string, dice: string, critical = false, type = ''): Roll {
  const roll = rollDice(label, dice, critical);
  put({ roll, bonus: 0 }, type, critical);
  return roll;
}
export const showRoll = (roll: Roll, after?: () => void, type = '') => put({ roll, bonus: 0, after }, type);

// ---- Pictures ----
/** The woodcut of a class or subclass. With "kind" it shows that type of creature in the colours of the class. */
export function Icon({ cls, sub, kind, size = 48, label }: { cls: string; sub?: string; kind?: string; size?: number | string; label?: string }) {
  const look = useStore((s) => s.settings), id = getSubclass(cls, sub)?.id;
  return <img className="icon" data-kind={kind} src={crestUrl(kind ? 'creature' : cls, kind ?? id, themeFor(cls, id, look).pal, typeof size === 'number' && size >= 84 ? 'fine' : 'small')} width={size} height={size} alt={label ?? ''} draggable={false} decoding="async" />;
}
const UI: Record<string, string> = {
  dice: 'M12 1.8L21 7V17L12 22.2L3 17V7ZM12 6.6L7 14.8H17ZM12 6.6V2.4M7 14.8L3.4 16.8M17 14.8L20.6 16.8',
  fight: 'M4 4L16 16M20 4L8 16M13 19L19 13M11 19L5 13M16 16L20 20M8 16L4 20', skills: 'M4 6H14M4 12H20M4 18H11M17 4V8M14 16V20',
  powers: 'M12 2.5L14.8 9.2L21.5 12L14.8 14.8L12 21.5L9.2 14.8L2.5 12L9.2 9.2Z', spells: 'M4 4.5C7 3 10 3.4 12 5.4C14 3.4 17 3 20 4.5V19C17 17.6 14 18 12 20C10 18 7 17.6 4 19ZM12 5.4V20',
  gear: 'M8 7V5A4 4 0 0 1 16 5V7M5.5 7H18.5L20 21H4ZM4.6 14H19.4M10 14V16.5H14V14', story: 'M5 21C10 20 16 16 20 3C11 5 6 11 5 21ZM5 21L13 11',
  undo: 'M8 4L3 9L8 14M3 9H14A6.5 6.5 0 0 1 14 22H9', home: 'M3 11L12 3L21 11M6 9V21H18V9M10 21V14H14V21', up: 'M4 15L12 7L20 15', down: 'M4 9L12 17L20 9', edit: 'M4 20L5 15L16 4L20 8L9 19Z', share: 'M12 15V3M7 8L12 3L17 8M5 13V21H19V13',
  settings: 'M4 7H11M17 7H20M4 17H7M13 17H20M14 4V10M10 14V20', help: 'M8.5 8.5A3.6 3.6 0 1 1 12 12.6V14.6M12 18.4V19', check: 'M4 13L9.5 18.5L20 6', add: 'M12 4V20M4 12H20', heal: 'M12 4V20M4 12H20', book: 'M5 4H18V20H7A2 2 0 0 1 5 18ZM5 18A2 2 0 0 1 7 16H18M9 8H14', page: 'M6 3H14L19 8V21H6ZM14 3V8H19M9 13H16M9 17H16', shield: 'M12 3L20 6C20 13 17 18 12 21C7 18 4 13 4 6Z', star: 'M12 3L14.6 9L21 9.6L16.2 14L17.6 20.4L12 17L6.4 20.4L7.8 14L3 9.6L9.4 9Z', search: 'M10.5 4A6.5 6.5 0 1 1 10.4 4ZM15.4 15.4L21 21',
  tent: 'M12 5L3 20H21ZM12 5L13.4 2.6M12 5L10.6 2.6M12 11L8 20M12 11L16 20', more: 'M5 12H5.1M12 12H12.1M19 12H19.1', print: 'M7 9V3H17V9M7 17H3V9H21V17H17M7 14H17V21H7Z', level: 'M5 21H19M12 17V4M6.5 9.5L12 4L17.5 9.5', copy: 'M9 9H20V20H9ZM15 9V4H4V15H9', long: 'M4 5H20M4 10H20M4 15H20M4 20H13',
  sound: 'M4 9.5V14.5H7.5L12.5 18.5V5.5L7.5 9.5ZM15.5 9A4.4 4.4 0 0 1 15.5 15M18 6.2A8.4 8.4 0 0 1 18 17.8', mute: 'M4 9.5V14.5H7.5L12.5 18.5V5.5L7.5 9.5ZM16 9.5L21 14.5M21 9.5L16 14.5',
  person: 'M12 3A4.5 4.5 0 1 1 11.9 3ZM3.5 21C4 15 8 13.4 12 13.4C16 13.4 20 15 20.5 21',
};
export const Glyph = ({ name }: { name: string }) => <svg className="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d={UI[name]} /></svg>;

// ---- Controls ----
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { look?: 'main' | 'act' | 'good' | 'bad' | 'quiet'; glyph?: string };
export function Btn({ look, glyph, className = '', children, ...rest }: BtnProps) {
  return <button type="button" className={`btn ${look ?? ''} ${className}`} {...rest}>{glyph && <Glyph name={glyph} />}{children && <span>{children}</span>}</button>;
}
/**
 * Plus and minus buttons. When the number can be large, the number is also a button that opens number keys, so that nobody has to press plus many times.
 * With "purse", the keys add an amount or take it away, for example for coins.
 */
export function Stepper({ label, value, set, min = -99, max = 9999, by = [1], hide, show, k, keys = min >= 0 && max >= 30, purse }: { label: string; value: number; set: (n: number) => void; min?: number; max?: number; by?: number[]; hide?: boolean; show?: string; k?: string; keys?: boolean; purse?: boolean }) {
  const id = useId(), [pad, setPad] = useState(false);
  const go = (n: number) => set(Math.min(max, Math.max(min, n)));
  return (
    <div className="stepper" role="group" aria-labelledby={id} {...(k ? x(k) : {})}>
      <span id={id} className={hide ? 'sr' : 'stepper-label'}>{label}</span>
      {[...by].reverse().map((n) => <button key={-n} type="button" className="btn step" disabled={value <= min} onClick={() => go(value - n)} aria-label={`${label}: ${n} less`}>−{n > 1 ? n : ''}</button>)}
      {keys && <button type="button" className="btn value" onClick={() => setPad(true)} aria-label={`${label}: ${show ?? value}. Enter a number`}>{show ?? value}</button>}
      <output aria-live="polite" className={keys ? 'sr' : undefined}>{show ?? value}</output>
      {by.map((n) => <button key={n} type="button" className="btn step" disabled={value >= max} onClick={() => go(value + n)} aria-label={`${label}: ${n} more`}>+{n > 1 ? n : ''}</button>)}
      {pad && purse && <Dialog title={label} close={() => setPad(false)}><p>You have <b>{value}</b>. Enter the amount, then choose what happened.</p><NumberPad>{(n) => <><Btn look="main" disabled={!n || value + n > max} onClick={() => { set(value + n); setPad(false); }}>Add</Btn><Btn disabled={!n || value - n < min} onClick={() => { set(value - n); setPad(false); }}>Take away</Btn></>}</NumberPad></Dialog>}
      {pad && !purse && <Dialog title={label} close={() => setPad(false)}><NumberPad>{(n) => <Btn look="main" disabled={n < min || n > max} onClick={() => { set(n); setPad(false); }}>{n < min || n > max ? `Use a number from ${min} to ${max}` : `Use ${n}`}</Btn>}</NumberPad></Dialog>}
    </div>
  );
}
export function Field({ label, value, set, area, hint, type = 'text', k, placeholder }: { label: string; value: string; set: (s: string) => void; area?: boolean; hint?: string; type?: string; k?: string; placeholder?: string }) {
  const id = useId();
  const common = { id, value, placeholder, 'aria-describedby': hint ? `${id}h` : undefined };
  return (
    <div className="field" {...(k ? x(k) : {})}>
      <label htmlFor={id}>{label}</label>
      {hint && <p id={`${id}h`} className="hint">{hint}</p>}
      {area ? <textarea {...common} rows={4} onChange={(e) => set(e.target.value)} /> : <input {...common} type={type} autoComplete="off" onChange={(e) => set(e.target.value)} />}
    </div>
  );
}
export function Select({ label, value, set, options, hint, k, hide }: { label: string; value: string; set: (s: string) => void; options: { value: string; label: string; group?: string }[]; hint?: string; k?: string; hide?: boolean }) {
  const id = useId();
  const groups = [...new Set(options.map((o) => o.group ?? ''))];
  const item = (o: { value: string; label: string }) => <option key={o.value} value={o.value}>{o.label}</option>;
  return (
    <div className="field" {...(k ? x(k) : {})}>
      <label htmlFor={id} className={hide ? 'sr' : undefined}>{label}</label>
      {hint && <p id={`${id}h`} className="hint">{hint}</p>}
      <select id={id} value={value} aria-describedby={hint ? `${id}h` : undefined} onChange={(e) => set(e.target.value)}>
        {groups.length > 1 ? groups.map((g) => (g ? <optgroup key={g} label={g}>{options.filter((o) => o.group === g).map(item)}</optgroup> : options.filter((o) => !o.group).map(item))) : options.map(item)}
      </select>
    </div>
  );
}
/** A row of large buttons of which one is chosen. */
export function Pick<T extends string>({ label, value, set, options, k }: { label: string; value: T; set: (v: T) => void; options: { value: T; label: string; pic?: ReactNode }[]; k?: string }) {
  const id = useId();
  return (
    <div className="field" role="group" aria-labelledby={id} {...(k ? x(k) : {})}>
      <span id={id} className="label">{label}</span>
      <div className="row">{options.map((o) => <button key={o.value} type="button" className="btn toggle" aria-pressed={o.value === value} onClick={() => set(o.value)}>{o.pic}{o.label}</button>)}</div>
    </div>
  );
}
export function Toggle({ on, set, children, k, disabled }: { on: boolean; set: (v: boolean) => void; children: ReactNode; k?: string; disabled?: boolean }) {
  return <button type="button" className="btn toggle" aria-pressed={on} disabled={disabled} onClick={() => set(!on)} {...(k ? x(k) : {})}><span className="tick" aria-hidden="true">{on ? '✓' : ''}</span><span>{children}</span></button>;
}

export function Panel({ title, k, children, className = '', tip, action, id }: { title: string; k?: string; children: ReactNode; className?: string; tip?: string; action?: ReactNode; id?: string }) {
  const hid = useId();
  return (
    <section className={`panel ${className}`} aria-labelledby={hid} id={id}>
      <Frame kind="panel" />
      <div className="panel-head"><h2 id={hid} {...(k ? x(k) : {})}>{title}</h2>{action}</div>
      {tip && <p className="tip">{tip}</p>}
      {children}
    </section>
  );
}
/** A box that opens and closes, with a large handle. */
export function Fold({ title, children, open = false, side, k }: { title: ReactNode; children: ReactNode; open?: boolean; side?: ReactNode; k?: string }) {
  const [is, set] = useState(open);
  const id = useId();
  return (
    <div className="fold">
      <div className="fold-head"><button type="button" className="fold-btn" aria-expanded={is} aria-controls={id} onClick={() => set(!is)} {...(k ? x(k) : {})}><Glyph name={is ? 'up' : 'down'} /><span>{title}</span></button>{side}</div>
      <div id={id} hidden={!is} className="fold-body">{is && children}</div>
    </div>
  );
}

/** A window on top of the page. The page behind it cannot be used until it closes. */
export function Dialog({ title, close, children, wide }: { title: string; close: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { const d = ref.current!; const back = document.activeElement as HTMLElement | null; if (!d.open) d.showModal(); return () => { d.close(); back?.focus?.(); }; }, []);
  return (
    <dialog ref={ref} className={`dialog ${wide ? 'wide' : ''}`} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); close(); }}>
      <div className="head"><h2 id={id} tabIndex={-1}>{title}</h2><button type="button" className="btn" onClick={close}>Close</button></div>
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}

/** The bar with the next step. It stays at the bottom of the screen, and the "?" button moves above it. */
export function Foot({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const e = ref.current!, app = e.closest<HTMLElement>('.app'), read = () => app?.style.setProperty('--foot', `${e.offsetHeight}px`), watch = new ResizeObserver(read);
    read(); watch.observe(e);
    return () => { watch.disconnect(); app?.style.removeProperty('--foot'); };
  }, []);
  return <div className="stick" ref={ref}>{children}</div>;
}
/** The buttons at the top of a sheet. A phone shows the most useful ones, and "More" opens the others. */
export interface Deed { label: string; glyph: string; run: () => void; first?: boolean; k?: string }
export function Deeds({ list }: { list: Deed[] }) {
  const room = useRoom(46), [open, setOpen] = useState(false);
  const button = (a: Deed) => <Btn key={a.label} glyph={a.glyph} onClick={() => { setOpen(false); a.run(); }} {...(a.k ? x(a.k) : {})}>{a.label}</Btn>;
  if (room) return <>{list.map(button)}</>;
  return <>{list.filter((a) => a.first).map(button)}<Btn glyph="more" onClick={() => setOpen(true)}>More</Btn>{open && <Dialog title="More choices" close={() => setOpen(false)}><div className="stack">{list.filter((a) => !a.first).map(button)}</div></Dialog>}</>;
}

/** Large number buttons, so that nobody needs to type. */
export function NumberPad({ start = 0, children }: { start?: number; children: (n: number) => ReactNode }) {
  const [n, setN] = useState(start);
  const cap = (v: number) => Math.min(9999, Math.max(0, v));
  return (
    <div className="pad">
      <output className="pad-show" aria-live="polite" aria-label="Amount">{n}</output>
      <div className="pad-keys" role="group" aria-label="Numbers">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <Btn key={d} onClick={() => setN(cap(n * 10 + d))}>{d}</Btn>)}
        <Btn onClick={() => setN(0)}>Clear</Btn><Btn onClick={() => setN(cap(n * 10))}>0</Btn><Btn onClick={() => setN(Math.floor(n / 10))} aria-label="Remove the last number">⌫</Btn>
      </div>
      <div className="row even">{[-5, -1, 1, 5].map((d) => <Btn key={d} onClick={() => setN(cap(n + d))} aria-label={d < 0 ? `${-d} less` : `${d} more`}>{d < 0 ? `−${-d}` : `+${d}`}</Btn>)}</div>
      <div className="pad-act">{children(n)}</div>
    </div>
  );
}

// ---- The result box and the message line ----
/** Turns the sound off quickly, for example when other people talk. */
const SoundBtn = () => { const on = useStore((s) => s.settings.sound); return <Btn className="mute" glyph={on ? 'sound' : 'mute'} aria-label={on ? 'Turn the sound off' : 'Turn the sound on'} title={on ? 'Turn the sound off' : 'Turn the sound on'} onClick={() => switchSound(!on)} />; };
export function RollBox() {
  const list = rolled.use();
  const [all, setAll] = useState(false);
  const top = list[0], box = useRef<HTMLElement>(null), id = top?.roll.id;
  // When a message is also open, the newest roll stays in view.
  useEffect(() => { const e = box.current, d = e?.parentElement; if (e && d) d.scrollTop = e.offsetTop - 4; }, [id]);
  // The tray is a button only while the dice roll. A person who uses the keyboard goes on to the result after that.
  useLayoutEffect(() => { if (!top?.rolling && document.activeElement?.classList.contains('tray')) box.current?.focus({ preventScroll: true }); }, [top?.rolling]);
  if (!top) return null;
  const { roll, bonus, damage, next, cast, rolling } = top;
  const again = (mode: 'adv' | 'dis') => {
    const second = die(20), first = roll.d20!, use = mode === 'adv' ? Math.max(first, second) : Math.min(first, second);
    const r: Roll = { ...roll, id: roll.id + 0.5, d20: use, total: use + bonus, detail: `${mode === 'adv' ? 'higher' : 'lower'} of ${first} and ${second}${bonus ? ` ${bonus > 0 ? '+' : '−'} ${Math.abs(bonus)}` : ''}`, crit: use === 20 ? 'hit' : use === 1 ? 'miss' : undefined, set: [{ sides: 20, value: first, out: use !== first }, { sides: 20, value: second, out: use === first }] };
    put({ ...top, roll: r }, '', false, true);
  };
  const plain = roll.d20 !== undefined && Number.isInteger(roll.id), open = damage && !roll.crit && !top.missed;
  const missed = () => { play('miss'); if (!next) { clearRolls(); say('The attack misses.'); } else rolled.set([{ ...top, missed: true }, ...list.slice(1)]); };
  return (
    <section className={`rollbox ${cast?.crit && !rolling ? 'great' : ''}`} ref={box} tabIndex={-1} data-tool aria-label="Dice result">
      {cast && <div className="tray-area"><DiceTray cast={cast} rolling={!!rolling} skip={finishRoll} /><SoundBtn /></div>}
      <div className="roll-main">
        <output key={rolling ? 'wait' : `total${roll.id}`} className={`roll-total ${rolling ? '' : `shown ${roll.crit ?? ''}`}`} aria-hidden="true">{rolling ? '…' : roll.total}</output>
        <div className="roll-text" role="status"><strong>{roll.label}</strong>{rolling ? <span>Rolling {nameOf(roll.set)}.</span> : <><span className="sr"> total {roll.total}, </span><span>{roll.detail}</span>
          {roll.crit === 'hit' && <b>You rolled a 20{damage ? '. This is a critical hit' : ''}.</b>}{roll.crit === 'miss' && <b>You rolled a 1{damage ? '. The attack misses' : ''}.</b>}{top.missed && <b>The attack misses.</b>}{roll.note && <span>{roll.note}</span>}</>}</div>
        <Btn onClick={clearRolls}>Close</Btn>
      </div>
      <div className="row">
        {!top.missed && damage?.map((d) => <Btn key={d.label} look={!rolling && roll.crit === 'miss' ? undefined : 'main'} glyph="dice" disabled={rolling} onClick={() => { play('hit'); rollDamage(`${d.label}${roll.crit === 'hit' ? ', critical' : ''}`, d.text, roll.crit === 'hit', d.type); }}>{!rolling && roll.crit === 'hit' ? `Critical damage: ${d.label}` : `Damage: ${d.label}`}</Btn>)}
        {open && <Btn disabled={rolling} onClick={missed}>Miss</Btn>}
        {next && <Btn look="main" disabled={rolling} onClick={next.run}>{next.label}</Btn>}
        {plain && <><Btn disabled={rolling} onClick={() => again('adv')}>Advantage</Btn><Btn disabled={rolling} onClick={() => again('dis')}>Disadvantage</Btn></>}
        {!cast && <SoundBtn />}
        {list.length > 1 && <Btn look="quiet" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Hide' : 'Show'} earlier rolls</Btn>}
      </div>
      {all && <ol className="roll-old">{list.slice(1).map((r) => <li key={r.roll.id}><b>{r.roll.total}</b> {r.roll.label} <span className="soft">{r.roll.detail}</span></li>)}</ol>}
    </section>
  );
}
/** A plain message closes by itself after enough time to read it, but never while a person points at it. A message with choices stays open. */
export function MessageLine() {
  const m = message.use(), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!m || m.acts?.length || m.stay) return;
    let left = 5000 + m.text.length * 90;
    const timer = window.setInterval(() => { const e = box.current; if (!e?.matches(':hover') && !e?.contains(document.activeElement)) left -= 250; if (left <= 0) hush(); }, 250);
    return () => window.clearInterval(timer);
  }, [m]);
  return (
    <div className="message-wrap" data-tool role="status">{m && (
      <div className="message" key={m.n} ref={box}><p>{m.text}</p><div className="row">{m.acts?.map((a) => <Btn key={a.label} look="main" glyph="dice" onClick={() => { hush(); a.run(); }}>{a.label}</Btn>)}{m.undo && <Btn glyph="undo" onClick={() => { const u = m.undo!; hush(); u(); }}>Undo</Btn>}<Btn onClick={hush}>OK</Btn></div></div>
    )}</div>
  );
}
export const KIND_NAMES: Record<string, [string, string]> = {
  action: ['Action', 'action'], bonus: ['Bonus action', 'bonus-action'], reaction: ['Reaction', 'reaction'], passive: ['Always on', 'passive'], special: ['Special timing', 'special'], choice: ['Choice', 'special'],
};
export const KindTag = ({ kind }: { kind: string }) => <span className={`tag kind-${kind}`} {...x(KIND_NAMES[kind][1])}>{KIND_NAMES[kind][0]}</span>;
