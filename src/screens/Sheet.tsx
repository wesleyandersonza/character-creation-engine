import { useRoom } from '../app/room';
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { go } from '../app/route';
import { getEntry, save, undo, useStore } from '../app/store';
import { PRESET_TEXT, usesPreset, type Character } from '../rules/character';
import { getClass } from '../rules/classes';
import { getBackground } from '../rules/backgrounds';
import { companionsOf } from '../rules/companions';
import { kindOf } from '../rules/kinds';
import { BOOK } from '../rules/source';
import { derive, describeClasses, describeRace, signed, type AttackRow, type Derived, type FeatureRow, type ResourceRow, type Stat } from '../rules/engine';
import { damage, deathSave, giveTemp, heal, longRest, shortRest, type Outcome } from '../rules/play';
import { die, rollDice } from '../rules/dice';
import { finishFor, takePreset } from '../rules/quick';
import { CONDITIONS } from '../rules/glossary';
import { ABILITIES } from '../rules/types';
import { ABILITY_NAMES, ABILITY_TEXT, SKILLS } from '../rules/skills';
import { EMBLEMS } from '../theme/frames';
import { Frame } from '../ui/frame';
import { Btn, Deeds, Dialog, Fold, Glyph, Icon, KIND_NAMES, KindTag, NumberPad, Panel, Pick, rollCheck, rollDamage, say, showRoll, Stepper, Toggle, useRolling } from '../ui/kit';
import { turnSound } from '../sound/player';
import { openExplanation, Rich, x, xStat, type Explanation } from '../ui/explain';
import { editor, type Edit } from './Builder';
import { todo } from '../rules/todo';
import { hasMagic, override, Pencil, Spells } from './Spells';
import { Gear, PropTags } from './Gear';
import { Story } from './Story';
import { PdfDialog } from './Pdf';
import { Share } from './Share';

interface P { c: Character; d: Derived; edit: Edit }
/** Changes the character after the dice lie still. It uses the newest numbers, because the person can change the sheet while the dice roll. */
function later(id: string, change: (c: Character) => Outcome) {
  const now = getEntry(id);
  if (now?.kind !== 'hero') return;
  const o = change(now); save(o.c); say(o.say, () => undo(id));
}
const play = (p: P, o: Outcome, tag?: string) => { p.edit(() => o.c, tag); say(o.say, () => undo(p.c.id)); };
/** Marks a number so that it can be explained and changed. */
function own(p: P, term: string, s: Stat, more: Partial<Explanation> = {}) {
  return xStat(term, s, { ...more, edit: { value: s.value, worked: s.worked, changed: s.changed, set: (n) => p.edit(override(p.c, s.key, n), `set-${s.key}`) } });
}

// ---- The numbers at the top ----
export function Emblem({ cls, children, label, big }: { cls: string; children: ReactNode; label: string; big?: boolean }) {
  return <span className={`emblem ${big ? 'big-emblem' : ''}`}><svg viewBox="-3 -2 106 112" aria-hidden="true" preserveAspectRatio="none"><path d={EMBLEMS[cls] ?? EMBLEMS.warrior} /></svg><span className="emblem-text"><b>{children}</b> <span>{label}</span></span></span>;
}
function Num({ value, label, k, onClick, dice, changed }: { value: ReactNode; label: string; k: { 'data-x': string }; onClick?: () => void; dice?: boolean; changed?: boolean }) {
  return <button type="button" className="btn num" {...k} onClick={onClick ?? (() => openExplanation(k['data-x']))}><b>{value}{changed && <Pencil />}</b> <span>{dice && <Glyph name="dice" />}{label}</span></button>;
}
export function HitPointBox({ now, max, temp, open }: { now: number; max: number; temp: number; open: () => void }) {
  const part = Math.round((100 * now) / Math.max(1, max));
  return (
    <button type="button" className={`btn hp ${part <= 25 ? 'low' : ''}`} onClick={open} {...x('hp')}>
      <span className="hp-top"><Glyph name="heal" /><b>{now}</b> <span>of {max}</span>{temp > 0 && <> <span className="tag">+{temp} temporary</span></>}</span> 
      <span className="bar" aria-hidden="true"><i style={{ width: `${part}%` }} /></span><span>Hit points. Choose to change.</span>
    </button>
  );
}
/** A row of numbers. A narrow screen shows five of them as three and two. */
export function Nums({ children }: { children: ReactNode[] }) {
  const n = children.filter(Boolean).length;
  return <div className="nums-box"><div className="nums" data-n={n} style={{ '--n': n } as CSSProperties}>{children}</div></div>;
}
function Vitals(p: P & { change: () => void }) {
  const { c, d, edit, change } = p;
  return (
    <section className="vitals" aria-label="Main numbers">
      <button type="button" className="plain-btn" {...own(p, 'ac', d.ac)} onClick={() => openExplanation('ac')}><Emblem cls={c.classes[0].id} label="Armour Class" big>{d.ac.value}{d.ac.changed && <Pencil />}</Emblem></button>
      <HitPointBox now={d.hp} max={d.hpMax.value} temp={c.tempHp} open={change} />
      <Nums>
        <Num key="i" dice value={signed(d.init.value)} label="Initiative" changed={d.init.changed} k={own(p, 'initiative', d.init)} onClick={() => rollCheck('Initiative', d.init.value)} />
        <Num key="s" value={`${d.speed.value} ft`} label="Speed" changed={d.speed.changed} k={own(p, 'speed', d.speed)} />
        <Num key="p" value={signed(d.prof)} label="Proficiency bonus" k={x('prof')} />
        <Num key="w" value={d.passive.value} label="Passive Perception" changed={d.passive.changed} k={own(p, 'passive-perception', d.passive)} />
        <button key="h" type="button" className="btn num toggle" aria-pressed={c.inspired} onClick={() => edit({ inspired: !c.inspired })} {...x(c.useHeroPoints ? 'hero-point' : 'inspiration')}><b>{c.inspired ? '★' : '☆'}</b><span>{c.useHeroPoints ? 'Hero Point' : 'Inspiration'}: {c.inspired ? 'yes' : 'no'}</span></button>
      </Nums>
    </section>
  );
}
/** The window for damage and healing. The box with the hit points opens it, and so does the short line at the top of the other tabs. */
function HitPoints(p: P & { close: () => void }) {
  const { c, d, edit, close } = p;
  const act = (f: (c: Character, n: number) => Outcome, n: number) => { play(p, f(c, n)); close(); };
  return (
        <Dialog title="Change hit points" close={close}>
          <p>You have <b>{d.hp} of {d.hpMax.value}</b> hit points{c.tempHp ? ` and ${c.tempHp} temporary` : ''}. Enter the amount, then choose what happened.</p>
          <NumberPad>{(n) => <>
            <Btn look="bad" disabled={!n} onClick={() => act(damage, n)}>Damage{n ? ` ${n}` : ''}</Btn><Btn look="good" disabled={!n} onClick={() => act(heal, n)}>Heal{n ? ` ${n}` : ''}</Btn><Btn disabled={!n} onClick={() => act(giveTemp, n)}>Temporary{n ? ` ${n}` : ''}</Btn>
          </>}</NumberPad>
          <div className="row"><Btn onClick={() => act(heal, d.hpMax.value)}>Heal everything</Btn>{c.tempHp > 0 && <Btn onClick={() => { edit({ tempHp: 0 }); close(); }}>Remove temporary hit points</Btn>}</div>
          <Fold title="Change the maximum"><Stepper label="Hit point maximum" value={d.hpMax.value} set={(n) => edit(override(c, 'hpMax', n), 'hpmax')} min={1} by={[1, 5]} />{d.hpMax.changed && <Btn onClick={() => edit(override(c, 'hpMax', null))}>Use the worked-out number ({d.hpMax.worked})</Btn>}
            <table className="sum"><tbody>{d.hpMax.parts.map((q) => <tr key={q.label}><th scope="row">{q.label}</th><td>{q.value}</td></tr>)}</tbody></table></Fold>
        </Dialog>
  );
}
function DeathSaves(p: P) {
  const { c } = p, rolling = useRolling();
  const marks = (n: number) => <span className="pips" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i < n ? 'full' : ''} />)}</span>;
  const over = c.death.ok >= 3 || c.death.fail >= 3;
  return (
    <Panel title="Death saving throws" k="death-saves" className="alert" tip="You have 0 hit points. Roll at the start of each of your turns.">
      <div className="row"><span className="row tight" aria-label={`${c.death.ok} of 3 successes`}>Successes {marks(c.death.ok)}</span><span className="row tight" aria-label={`${c.death.fail} of 3 failures`}>Failures {marks(c.death.fail)}</span></div>
      {over ? <p><b>{c.death.ok >= 3 ? 'You are stable. You do not need to roll again.' : 'You have three failures. Talk to your GM about what happens next.'}</b></p>
        : <Btn look="main" glyph="dice" disabled={rolling} onClick={() => { const n = die(20); showRoll({ id: Date.now() + 0.5, label: 'Death saving throw', total: n, detail: `d20 (${n})`, d20: n, crit: n === 20 ? 'hit' : n === 1 ? 'miss' : undefined, set: [{ sides: 20, value: n }] }, () => later(c.id, (now) => deathSave(now, n))); }}>Roll death save</Btn>}
      <Fold title="I rolled my own die"><NumberPad>{(n) => <Btn look="main" disabled={n < 1 || n > 20} onClick={() => play(p, deathSave(c, n))}>Use {n >= 1 && n <= 20 ? n : 'a number from 1 to 20'}</Btn>}</NumberPad></Fold>
      <Btn onClick={() => play(p, { c: { ...c, death: { ok: 3, fail: 0 } }, say: 'You are stable.' })} {...x('stable')}>Someone made me stable</Btn>
    </Panel>
  );
}

// ---- Trackers ----
type Use = (key: string, n: number) => void;
function useSpend(p: P): Use {
  return (key, n) => {
    const r = p.d.resources.find((q) => q.key === key) ?? p.d.features.find((q) => q.key === key)?.uses;
    if (!r) return;
    p.edit({ used: { ...p.c.used, [key]: Math.min(r.max, Math.max(0, r.used + n)) } }, `use-${key}`);
  };
}
const back = (r: 'short' | 'long') => (r === 'short' ? 'Returns after a short or long rest.' : 'Returns after a long rest.');
function Tracker({ r, spend }: { r: ResourceRow; spend: Use }) {
  const left = r.max - r.used;
  return (
    <li><span className="slot-name" {...x(`res:${r.key}`, { title: r.name, what: r.text, how: `Choose minus when you use some, and plus when you gain some. ${back(r.reset)}`, source: r.source })}><b>{r.name}</b><span className="soft">{back(r.reset)}</span></span>
      <Stepper hide label={r.name} value={left} show={`${left} of ${r.max}`} set={(n) => spend(r.key, left - n)} min={0} max={r.max} by={r.max > 15 ? [1, 5] : [1]} /></li>
  );
}
function Trackers(p: P) {
  const spend = useSpend(p);
  const { d } = p;
  if (!d.resources.length && !d.columns.length) return null;
  return (
    <Panel title="Class powers" tip="These numbers belong to your class. The sheet lowers them when you choose “Use” on a feature.">
      <ul className="slots">{d.resources.map((r) => <Tracker key={r.key} r={r} spend={spend} />)}</ul>
      {d.columns.length > 0 && <div className="nums">{d.columns.map((q) => <Num key={q.source + q.name} value={q.value} label={q.name} k={x(`col:${q.source}:${q.name}`, { title: q.name, what: q.text, source: q.source })} />)}</div>}
    </Panel>
  );
}
export function FeatureCard({ f, d, spend, tag }: { f: FeatureRow; d: Derived; spend: Use; tag?: boolean }) {
  const u = f.uses, left = u ? u.max - u.used : 0;
  const pay = f.cost?.key ? (d.resources.find((r) => r.key === f.cost!.key) ?? d.features.find((q) => q.key === f.cost!.key)?.uses) : undefined;
  const canPay = pay ? pay.max - pay.used >= f.cost!.amount : true;
  const use = u && !u.pool ? <Btn look="act" disabled={left <= 0} onClick={() => { spend(f.key, 1); say(`You use ${f.name}. ${left - 1} of ${u.max} left.`); }} aria-label={`Use ${f.name}`}>Use</Btn>
    : pay ? <Btn look="act" disabled={!canPay} onClick={() => { spend(f.cost!.key!, f.cost!.amount); say(`You use ${f.name} for ${f.cost!.text}.`); }} aria-label={`Use ${f.name}`}>Use</Btn> : undefined;
  return (
    <Fold title={<span className="fold-title"><b>{f.name}</b>{tag && <KindTag kind={f.kind} />}{u && <span className="tag">{left} of {u.max} left</span>}{f.cost && <span className="tag">{f.cost.text}</span>}</span>} side={use}>
      <p><Rich text={f.text} /></p>
      {u && <><Stepper label="Left" value={left} show={`${left} of ${u.max}`} set={(n) => spend(f.key, left - n)} min={0} max={u.max} by={u.max > 9 ? [1, 5] : [1]} /><p className="soft">{back(u.reset)}</p></>}
      {f.cost?.open && pay && <p>You may spend more than the lowest cost. Change the number in “Class powers”.</p>}
      <p className="soft">{f.source}{f.level > 1 ? `, level ${f.level}` : ''}{f.page ? `. ${BOOK}, page ${f.page}` : ''}</p>
    </Fold>
  );
}

// ---- Attacks and turns ----
function Attack({ a }: { a: AttackRow }) {
  const dmg = a.dice ? [{ label: `${a.name}${a.two ? ', one hand' : ''}`, text: a.dice, type: a.type }, ...(a.two ? [{ label: `${a.name}, two hands`, text: a.two, type: a.type }] : [])] : [];
  const nice = (s: string) => s.replace(/([+-])(\d+)$/, (_, q, n) => ` ${q === '-' ? '−' : '+'} ${n}`);
  return (
    <li className="attack">
      <div className="attack-name" {...x(`attack:${a.key}`, { title: a.name, what: `${a.type} damage. Range: ${a.range}.${a.note ? ` ${a.note}` : ''}`, how: 'Choose “To hit” first and tell your GM the total. If the attack hits, choose the damage button.', parts: a.hitParts, total: a.hit, see: ['attack', 'damage', 'critical'] })}><b>{a.name}</b><span className="soft">{a.type}, {a.range}</span>{a.props.length > 0 && <span className="tags"><PropTags props={a.props} /></span>}</div>
      <div className="row tight attack-go">
        <Btn look="main" glyph="dice" onClick={() => rollCheck(`${a.name}: to hit`, a.hit, { damage: dmg })} aria-label={`${a.name}: to hit ${signed(a.hit)}`}>To hit {signed(a.hit)}</Btn>
        {dmg.map((q, i) => <Btn key={q.label} look="act" glyph="dice" onClick={() => rollDamage(`${q.label}, ${a.type.toLowerCase()} damage`, q.text, false, a.type)} {...x('damage')} aria-label={`${a.name}: ${i ? 'Two hands' : 'Damage'} ${nice(q.text)}`}>{i ? 'Two hands' : 'Damage'} {nice(q.text)}</Btn>)}
        {!a.dice && a.note && <span className="soft">No damage</span>}
      </div>
    </li>
  );
}
function Attacks({ d }: P) {
  return (
    <Panel title="Attacks" k="attack" tip="Choose “To hit” and tell your GM the total. If you hit, roll the damage.">
      {d.attacksPerAction > 1 && <p>You can attack <b>{d.attacksPerAction} times</b> with one action.</p>}
      <ul className="attacks">{d.attacks.map((a) => <Attack key={a.key} a={a} />)}</ul>
    </Panel>
  );
}
const BASIC = ['dash', 'disengage', 'dodge', 'help', 'hide', 'ready'];
function Turn(p: P) {
  const { d } = p, spend = useSpend(p);
  const groups = (['action', 'bonus', 'reaction', 'special'] as const).map((k) => ({ k, list: d.features.filter((f) => f.kind === k) }));
  return (
    <Panel title="On your turn" tip="On your turn you can move and take one action. You can also take one bonus action, if a feature gives you one. You have one reaction between your turns.">
      {groups.map(({ k, list }) => (
        <div key={k}><h3 {...x(KIND_NAMES[k][1])}>{k === 'action' ? 'Actions' : k === 'bonus' ? 'Bonus actions' : k === 'reaction' ? 'Reactions' : 'At a special moment'}</h3>
          {k === 'action' && <><p>You can attack, cast a spell, or do one of these things. Choose one to read what it does.</p><div className="row">{BASIC.map((b) => <Btn key={b} onClick={() => openExplanation(b)} {...x(b)}>{b[0].toUpperCase() + b.slice(1)}</Btn>)}</div></>}
          {k === 'reaction' && <div className="row"><Btn onClick={() => openExplanation('opportunity')} {...x('opportunity')}>Opportunity attack</Btn></div>}
          {list.map((f) => <FeatureCard key={f.key} f={f} d={d} spend={spend} />)}
          {!list.length && k !== 'action' && k !== 'reaction' && <p className="soft">You have none at this level.</p>}
        </div>
      ))}
    </Panel>
  );
}
/** The name of an animal or a helper, with the picture of its type in the colours of the hero. */
const CreatureName = ({ c, type, name }: { c: Character; type: string; name: string }) => <span className="fold-title"><Icon cls={c.classes[0].id} kind={kindOf(type).id} size={38} /><b>{name}</b></span>;
function Forms({ c, d }: P) {
  if (!d.forms.length) return null;
  return (
    <Panel title="Animal forms" tip="When you change shape, use these numbers. Your hit points stay the same.">
      {d.forms.map((f) => <Fold key={f.id} title={<CreatureName c={c} type="Beast" name={f.name} />}><p>{f.size}. Armour Class <b>{f.ac}</b>. Speed {f.speed}.{f.dc ? ` Save DC ${f.dc}.` : ''}</p><p><Rich text={f.text} /></p>
        <ul className="attacks">{f.attacks.map((a) => <Attack key={a.name} a={{ key: f.id + a.name, name: `${f.name}: ${a.name.toLowerCase()}`, hit: a.hit, hitParts: [], dice: a.dice, type: a.type, range: '5 ft', props: [], proficient: true, from: f.name }} />)}</ul></Fold>)}
      <p className="soft">{BOOK}, pages 207 and 208</p>
    </Panel>
  );
}

function Companions({ c, d }: P) {
  const list = companionsOf(c, d);
  if (!list.length) return null;
  return (
    <Panel title="Your companions" tip="These helpers fight beside you. Their numbers grow with your level. Write their hit points in your notes when they take damage.">
      {list.map((s) => <Fold key={s.name} title={<CreatureName c={c} type={s.type} name={s.name} />}>
        <p>{s.role}. Armour Class <b>{s.ac}</b>. Hit points <b>{s.hp}</b>. Speed {s.speed}.</p>
        <p>{ABILITIES.map((a) => `${ABILITY_NAMES[a]} ${signed(s.saves[a] ?? Math.floor((s.scores[a] - 10) / 2))}`).join(', ')} on saving throws.{s.resist && ` It takes half damage from: ${s.resist.toLowerCase()}.`}{s.immune && ` It takes no damage from: ${s.immune.replace(/\.$/, '').replace(/^./, (q) => q.toLowerCase())}.`}</p>
        <ul className="attacks">{s.actions.filter((a) => a.dice).map((a) => <Attack key={a.name} a={{ key: s.name + a.name, name: `${s.name}: ${a.name.toLowerCase()}`, hit: a.hit ?? 0, hitParts: [], dice: a.dice!, type: a.type ?? '', range: a.text.match(/(\d+) feet/)?.[1] + ' ft', props: [], proficient: true, from: s.name, note: a.text }} />)}</ul>
        {[...s.actions.filter((a) => !a.dice), ...s.traits].map((t) => <p key={t.name}><b>{t.name}.</b> <Rich text={t.text} /></p>)}
        <p className="soft">{BOOK}, page {s.page}</p>
      </Fold>)}
    </Panel>
  );
}

// ---- Conditions and rests ----
export function ConditionList({ value, set }: { value: string[]; set: (v: string[]) => void }) {
  return (
    <>
      <div className="row">{CONDITIONS.map((q) => <Toggle key={q.id} on={value.includes(q.id)} set={(on) => set(on ? [...value, q.id] : value.filter((v) => v !== q.id))} {...{ k: x(`cond:${q.id}`, { title: q.name, what: q.text, how: 'Turn it on when your GM tells you. Turn it off when it ends.' })['data-x'] }}>{q.name}</Toggle>)}</div>
      {CONDITIONS.filter((q) => value.includes(q.id)).map((q) => <p key={q.id}><b>{q.name}.</b> {q.text}</p>)}
    </>
  );
}
function State(p: P) {
  const { c, d, edit } = p;
  return (
    <Panel title="Conditions" tip="A condition is an effect that changes what you can do. Your GM tells you when you have one.">
      {c.concentration && <div className="note"><p>You concentrate on <b {...x('concentration')}>{c.concentration}</b>.</p><div className="row"><Btn glyph="dice" onClick={() => rollCheck('Constitution save to keep concentration', d.saves.con.value)}>Roll to keep it {signed(d.saves.con.value)}</Btn><Btn onClick={() => { edit({ concentration: '' }); say(`${c.concentration} ends.`, () => undo(c.id)); }}>Stop concentrating</Btn></div></div>}
      <Fold title={<b>{c.conditions.length ? `You have ${c.conditions.length}. Change them` : 'Mark a condition'}</b>} open={c.conditions.length > 0}><ConditionList value={c.conditions} set={(conditions) => edit({ conditions })} /></Fold>
      <Stepper label="Exhaustion" k="exhaustion" value={c.exhaustion} set={(exhaustion) => edit({ exhaustion })} min={0} max={6} />
    </Panel>
  );
}
function Rest(p: P) {
  const { c, d } = p;
  const [open, setOpen] = useState<'' | 'short' | 'long'>('');
  const [n, setN] = useState<Record<string, number>>({});
  const [mine, setMine] = useState<'app' | 'me'>('app');
  const count = Object.values(n).reduce((a, b) => a + b, 0);
  const done = (dice: { cls: string; rolls: number[] }[]) => { play(p, shortRest(c, dice)); setOpen(''); setN({}); };
  const roll = () => {
    const use = d.hitDice.filter((h) => n[h.cls]);
    if (!use.length) return done([]);
    const r = rollDice('Hit Dice', use.map((h) => `${n[h.cls]}d${h.die}`).join('+')), left = [...r.dice!], dice = use.map((h) => ({ cls: h.cls, rolls: left.splice(0, n[h.cls]) }));
    if (d.mod.con) r.note = `Your Constitution bonus (${signed(d.mod.con)}) is added for each die.`;
    setOpen(''); setN({}); showRoll(r, () => later(c.id, (now) => shortRest(now, dice)), 'healing');
  };
  const spread = (total: number) => { let left = total, k = count; return d.hitDice.map((h) => ({ cls: h.cls, rolls: Array.from({ length: n[h.cls] || 0 }, () => { const v = Math.floor(left / k); left -= v; k -= 1; return v; }) })); };
  return (
    <Panel title="Rest" k="short-rest" className="screen-only" tip="Your GM tells you when the group can rest.">
      <p {...x('hit-dice')}>Hit Dice left: {d.hitDice.map((h) => `${h.total - h.used} of ${h.total} (d${h.die})`).join(', ')}.</p>
      <div className="row"><Btn onClick={() => setOpen('short')} {...x('short-rest')}>Short rest</Btn><Btn onClick={() => setOpen('long')} {...x('long-rest')}>Long rest</Btn></div>
      {open === 'short' && (
        <Dialog title="Short rest" close={() => setOpen('')}>
          <p>You have {d.hp} of {d.hpMax.value} hit points. Choose how many Hit Dice you want to spend. Each die heals its result and your Constitution bonus ({signed(d.mod.con)}).</p>
          {d.hitDice.map((h) => <Stepper key={h.cls} label={`${getClass(h.cls).name} Hit Dice (d${h.die})`} value={n[h.cls] ?? 0} set={(v) => setN({ ...n, [h.cls]: v })} min={0} max={h.total - h.used} />)}
          {count > 0 && <Pick label="Who rolls the dice?" value={mine} set={setMine} options={[{ value: 'app', label: 'The app rolls' }, { value: 'me', label: 'I roll my own dice' }]} />}
          {count > 0 && mine === 'me' ? <><p>Add the dice together, without the Constitution bonus. Then enter the total.</p><NumberPad>{(t) => <Btn look="main" disabled={t < count} onClick={() => done(spread(t))}>Finish the short rest</Btn>}</NumberPad></>
            : <Btn look="main" glyph={count ? 'dice' : undefined} onClick={roll}>{count ? 'Roll and finish the short rest' : 'Finish without spending dice'}</Btn>}
        </Dialog>
      )}
      {open === 'long' && <Dialog title="Long rest" close={() => setOpen('')}><p>A long rest takes at least 8 hours. You regain all hit points, all spell slots, most features and up to half of your Hit Dice.</p><div className="stack"><Btn look="main" onClick={() => { play(p, longRest(c)); setOpen(''); }}>Finish the long rest</Btn><Btn onClick={() => setOpen('')}>Not now</Btn></div></Dialog>}
    </Panel>
  );
}

// ---- Abilities and skills ----
function Skills(p: P) {
  const { d } = p;
  const mark = ['○', '●', '◉'], words = ['not proficient', 'proficient', 'proficiency counted twice'];
  return (
    <Columns><>
      <Panel title="Abilities" k="check" tip="Choose an ability to roll a check. The small number is the full score.">
        <div className="abilities">{ABILITIES.map((a) => (
          <button key={a} type="button" className="btn abil" onClick={() => rollCheck(`${ABILITY_NAMES[a]} check`, d.mod[a])} {...own(p, 'modifier', d.scores[a], { title: ABILITY_NAMES[a], what: ABILITY_TEXT[a], how: 'Choose this button to roll an ability check. The large number is the bonus. The small number is the score.', see: ['modifier', 'check'] })}>
            <span>{ABILITY_NAMES[a]}</span> <b>{signed(d.mod[a])}</b> <small>{d.scores[a].value}{d.scores[a].changed && <Pencil />}</small>
          </button>))}</div>
      </Panel>
      <Panel title="Saving throws" k="save" tip="Roll one of these when your GM asks for a saving throw.">
        <div className="checks">{ABILITIES.map((a) => { const s = d.saves[a]; return <button key={a} type="button" className="btn check" onClick={() => rollCheck(`${ABILITY_NAMES[a]} saving throw`, s.value)} {...own(p, 'save', s, { title: `${ABILITY_NAMES[a]} saving throw` })}><i aria-hidden="true">{mark[s.proficient ? 1 : 0]}</i><span>{ABILITY_NAMES[a]}</span> <b>{signed(s.value)}{s.changed && <Pencil />}</b><span className="sr"> saving throw, {words[s.proficient ? 1 : 0]}</span></button>; })}</div>
        {d.adv.length > 0 && <ul className="plain-list">{d.adv.map((t) => <li key={t}>{t}</li>)}</ul>}
      </Panel></>
      <Panel title="Skills" k="proficient" tip="Choose a skill to roll. A filled circle means that you are proficient. A double circle means that the bonus counts twice.">
        <div className="checks">{SKILLS.map((k) => { const s = d.skills[k.id]; return <button key={k.id} type="button" className="btn check" onClick={() => rollCheck(k.name, s.value)} {...own(p, 'check', s, { title: k.name, what: k.text, how: `This skill uses ${ABILITY_NAMES[k.ability]}. Choose the button to roll.`, see: ['proficient', 'check'] })}><i aria-hidden="true">{mark[s.rank]}</i><span>{k.name}</span> <b>{signed(s.value)}{s.changed && <Pencil />}</b><span className="sr">, {words[s.rank]}</span></button>; })}</div>
      </Panel>
    </Columns>
  );
}
function Training({ c, d }: P) {
  const line = (t: string, l: string[], k?: string) => l.length > 0 && <div {...(k ? x(k) : {})}><dt>{t}</dt><dd>{l.join(', ')}</dd></div>;
  const own1 = c.extraProfs.split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
  return (
    <Panel title="Training and senses"><dl className="facts wide">
      {line('Armour', d.profs.armor)}{line('Weapons', d.profs.weapons)}{line('Tools', d.profs.tools)}{line('Extra', own1)}{line('Languages', d.languages)}{line('Senses', d.senses)}{line('Half damage from', d.resist, 'resistance')}
    </dl></Panel>
  );
}
type Filter = 'all' | 'action' | 'bonus' | 'reaction' | 'passive';
function Features(p: P) {
  const spend = useSpend(p), { c, d } = p;
  const [show, setShow] = useState<Filter>('all');
  const list = d.features.filter((f) => show === 'all' || f.kind === show || (show === 'passive' && f.kind === 'choice'));
  return (
    <Columns side="left"><>
      <Trackers {...p} />
      <Panel title="Features" tip="Features are the special things that your character can do. Choose a name to read about it.">
        <Pick label="Show" value={show} set={setShow} options={[{ value: 'all', label: 'All' }, { value: 'action', label: 'Actions' }, { value: 'bonus', label: 'Bonus actions' }, { value: 'reaction', label: 'Reactions' }, { value: 'passive', label: 'Always on' }]} />
        {[...new Set(list.map((f) => f.source))].map((s) => <div key={s}><h3>{s}</h3>{list.filter((f) => f.source === s).map((f) => <FeatureCard key={f.key} f={f} d={d} spend={spend} tag />)}</div>)}
        {!list.length && <p>You have no features of this kind yet.</p>}
        {c.extraFeatures && <><h3>Added by you</h3><p className="pre">{c.extraFeatures}</p></>}
      </Panel></><>
      <Forms {...p} /><Companions {...p} />
      <Training {...p} />
    </></Columns>
  );
}
function LevelDialog(p: P & { close: () => void }) {
  const { c, d, edit, close } = p;
  const [start] = useState(() => ({ level: d.level, keys: new Set(derive(c).features.map((f) => f.key)) }));
  const fresh = d.level > start.level ? d.features.filter((f) => !start.keys.has(f.key)) : [];
  const left = todo(c, d).filter((t) => ['class', 'options', 'spells'].includes(t.step));
  return (
    <Dialog title="Change level" close={close}>
      <p>Your GM tells you when your level changes. The sheet works out your new hit points, bonuses and spell slots.</p>
      {c.classes.map((e, i) => <Stepper key={e.id} label={`${getClass(e.id).name} level`} value={e.level} set={(level) => edit({ classes: c.classes.map((q, j) => (j === i ? { ...q, level } : q)) }, 'level')} min={1} max={Math.min(getClass(e.id).maxLevel, e.level + Math.max(0, 20 - d.level))} />)}
      <p>Hit points: <b>{d.hpMax.value}</b>. Proficiency bonus: <b>{signed(d.prof)}</b>.</p>
      {fresh.length > 0 && <><h3>New for you</h3><ul className="plain-list">{fresh.map((f) => <li key={f.key}><b>{f.name}.</b> {f.text}</li>)}</ul></>}
      {left.length > 0 && <div className="note"><p><b>You have new choices to make.</b></p><ul>{left.map((t) => <li key={t.text}>{t.text}</li>)}</ul><div className="row"><Btn look="main" onClick={() => { edit((v) => finishFor({ ...v, classes: v.classes.map((e) => ({ ...e, sub: e.sub ?? (e.level >= getClass(e.id).subclassLevel ? getClass(e.id).subclasses[0].id : undefined) })) })); say('The app made the new choices for you.', () => undo(c.id)); }}>Choose for me</Btn><Btn onClick={() => go(`edit/${c.id}/${left[0].step}`)}>Choose myself</Btn></div></div>}
      <Btn look={left.length ? undefined : 'main'} onClick={close}>Done</Btn>
    </Dialog>
  );
}

// ---- The whole sheet ----
/** Two columns when there is enough room, for example on a tablet. "side" says which column is wider. */
export const Columns = ({ children, side = '' }: { children: [ReactNode, ReactNode]; side?: '' | 'left' | 'right' }) => <div className="columns-box"><div className={`columns ${side}`}><div>{children[0]}</div><div>{children[1]}</div></div></div>;
/** "kind" is the type of a creature, and "about" lets the "?" button explain the last line. */
export function Banner({ cls, sub, kind, name, lines, about, portrait, children }: { cls: string; sub?: string; kind?: string; name: string; lines: string[]; about?: { 'data-x': string }; portrait?: string; children?: ReactNode }) {
  const text = lines.filter(Boolean);
  return (
    <header className="banner">
      <Frame kind="main" />
      {portrait ? <img src={portrait} alt={`Picture of ${name}`} className="banner-pic" /> : <Icon cls={cls} sub={sub} kind={kind} size={96} />}
      <div className="banner-text"><h1>{name}</h1>{text.map((l, i) => <p key={l} {...(i === text.length - 1 ? about : undefined)}>{l}</p>)}</div>
      <div className="row banner-act">{children}</div>
    </header>
  );
}
export function Sheet({ c, tab = 'play' }: { c: Character; tab?: string }) {
  const d = useMemo(() => derive(c), [c]);
  const wide = useRoom(67.5);
  const edit = editor(c);
  const p: P = { c, d, edit };
  const tips = useStore((s) => s.settings.tips);
  const [open, setOpen] = useState<'' | 'level' | 'share' | 'pdf' | 'hp'>(''), area = useRef<HTMLDivElement>(null);
  const magic = hasMagic(c, d), missing = todo(c, d);
  const tabs = [{ id: 'play', name: 'Play', glyph: 'fight' }, ...(wide ? [] : [{ id: 'skills', name: 'Skills', glyph: 'skills' }]), { id: 'features', name: 'Features', glyph: 'powers' }, ...(magic ? [{ id: 'spells', name: 'Spells', glyph: 'spells' }] : []), { id: 'gear', name: 'Gear', glyph: 'gear' }, { id: 'story', name: 'Story', glyph: 'story' }];
  const all = tab === 'all', now = tabs.some((t) => t.id === tab) ? tab : 'play';
  const main = c.classes[0];
  const good = d.warnings.length > 0 && <Panel title="Good to know"><ul className="plain-list">{d.warnings.map((w) => <li key={w}>{w}</li>)}</ul></Panel>;
  const parts: Record<string, ReactNode> = {
    play: <Columns><>{d.hp === 0 && <DeathSaves {...p} />}<Attacks {...p} /><Trackers {...p} /><State {...p} /><Rest {...p} />{good}</><><Turn {...p} /><Forms {...p} /><Companions {...p} /></></Columns>,
    skills: <Skills {...p} />, features: <Features {...p} />, spells: <Spells {...p} />, gear: <Gear {...p} />, story: <Story {...p} />,
  };
  // Only the Play tab shows every number, unless the screen is wide. The other tabs start with one short line.
  const short = !wide && !all && now !== 'play';
  // On a wide screen, a new tab starts at its top line, but the page does not move if that line is already in view.
  const turn = (id: string) => { if (id !== now) turnSound(); go(`hero/${c.id}/${id}`, true); const y = area.current?.getBoundingClientRect().top ?? 0; if (!wide) window.scrollTo(0, 0); else if (y < 0) window.scrollBy(0, y - 6); };
  return (
    <div className="sheet">
      {short ? (
        <div className="mini"><Icon cls={main.id} sub={main.sub} size={48} /><h1>{c.name || 'No name yet'}</h1>
          <div className="row tight"><Btn glyph="shield" onClick={() => openExplanation('ac')} {...own(p, 'ac', d.ac)}>Armour Class {d.ac.value}</Btn><Btn glyph="heal" className={d.hp * 4 <= d.hpMax.value ? 'low' : ''} onClick={() => setOpen('hp')} {...x('hp')}>Hit points {d.hp} of {d.hpMax.value}</Btn></div></div>
      ) : (
        <Banner cls={main.id} sub={main.sub} portrait={c.portrait} name={c.name || 'No name yet'} lines={[describeClasses(c), `${describeRace(c)}. ${getBackground(c.background).name}.${c.alignment ? ` ${c.alignment}.` : ''}${c.player ? ` Player: ${c.player}.` : ''}`]}>
          <Deeds list={[
            { label: 'Edit', glyph: 'edit', run: () => go(`edit/${c.id}`), first: true }, { label: 'Export PDF', glyph: 'print', run: () => setOpen('pdf'), first: true },
            { label: 'Change level', glyph: 'level', run: () => setOpen('level'), k: 'level' }, { label: 'Share', glyph: 'share', run: () => setOpen('share') },
            all ? { label: 'Show tabs', glyph: 'long', run: () => go(`hero/${c.id}/play`) } : { label: 'One long page', glyph: 'long', run: () => go(`hero/${c.id}/all`) },
          ]} />
        </Banner>
      )}
      {!short && c.method === 'array' && !usesPreset(c.base) && (
        <div className="note"><p {...x('starting-scores')}><b>This one-shot has its own starting scores.</b> Every player places the numbers {PRESET_TEXT}. This character still has other numbers.</p>
          <div className="row"><Btn look="main" onClick={() => { edit(takePreset); say('The scores have changed. Your abilities keep their order, so the best one is still the best.', () => undo(c.id)); }}>Use the new numbers</Btn><Btn onClick={() => edit({ method: 'manual' })}>Keep the old numbers</Btn></div></div>
      )}
      {missing.length > 0 && !short && <div className="note"><p><b>This character is not finished.</b> {missing[0].text}{missing.length > 1 ? ` There ${missing.length === 2 ? 'is one more thing' : `are ${missing.length - 1} more things`} to choose.` : ''}</p><Btn look="main" onClick={() => go(`edit/${c.id}/check`)}>See what is missing</Btn></div>}
      {!short && <Vitals {...p} change={() => setOpen('hp')} />}
      {tips && !all && now === 'play' && <p className="tip">To read what something means, choose the <b>?</b> button at the bottom of the screen. Then choose any part of the sheet.</p>}
      {all ? <div className="all"><Skills {...p} />{['play', 'features', ...(magic ? ['spells'] : []), 'gear', 'story'].map((t) => <div key={t}>{parts[t]}</div>)}</div> : (
        <div className="body">
          {wide && <aside className="side" aria-label="Abilities and skills"><Skills {...p} /></aside>}
          <div className="tab-area" ref={area}>
            <nav className="tabs" aria-label="Parts of the sheet" data-tool>{tabs.map((t) => <button key={t.id} type="button" className="tab" aria-current={t.id === now ? 'page' : undefined} onClick={() => turn(t.id)}><Glyph name={t.glyph} /><span>{t.name}</span></button>)}</nav>
            {parts[now]}
          </div>
        </div>
      )}
      {open === 'hp' && <HitPoints {...p} close={() => setOpen('')} />}
      {open === 'level' && <LevelDialog {...p} close={() => setOpen('')} />}
      {open === 'pdf' && <PdfDialog e={c} close={() => setOpen('')} />}
      {open === 'share' && <Share e={c} close={() => setOpen('')} />}
    </div>
  );
}
