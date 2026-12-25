import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Btn, cell, hush, message, say } from './controls';
import { themeFor } from '../theme';
import { crestUrl } from '../theme/icons';
import { x } from './explain';
import { Frame } from './frame';
import { rollD20, rollDice, die, type Roll } from '../rules/dice';
import { getSubclass } from '../rules/classes';
import { getSettings, useStore } from '../app/store';
import { DiceTray } from '../dice/DiceTray';
import { looksOf } from '../dice/looks';
import { nameOf, TOTAL, type Thrown } from '../dice/plan';
import type { Cast } from '../dice/scene';
export * from './controls';
import { hush as quiet, play, rollDone, rollSound, switchSound } from '../sound/player';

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
export const KIND_NAMES: Record<string, [string, string]> = {
  action: ['Action', 'action'], bonus: ['Bonus action', 'bonus-action'], reaction: ['Reaction', 'reaction'], passive: ['Always on', 'passive'], special: ['Special timing', 'special'], choice: ['Choice', 'special'],
};
export const KindTag = ({ kind }: { kind: string }) => <span className={`tag kind-${kind}`} {...x(KIND_NAMES[kind][1])}>{KIND_NAMES[kind][0]}</span>;
