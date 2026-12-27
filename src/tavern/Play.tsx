/** The character sheet as in a role-playing game, and the page for a fight. On the left is a window with the character, and on the right are the tabs. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { go } from '../app/route';
import { Btn, Fold, say, Stepper, Toggle } from '../ui/controls';
import { x, xStat } from '../ui/explain';
import { iconFor } from './art/icons';
import { usePages } from './art/pages';
import { drawWindow, icon, WINDOW_H as WH, WINDOW_W as WW } from '#stage';
import { getClass } from './basics';
import { Cut, cutOf } from './Cut';
import { lineOf } from './names';
import { getThing, itemKey, itemName } from './rules/gear';
import { attack, attacksOf, calm, cast, costOf, damage, heal, hpNow, left, longRest, nextTurn, shortRest, slotsOf, spend, takeSlot, type Fight, type Slot } from './rules/fight';
import { casterOf, spellRolls, spellShort, useRolls, type Line } from './rules/dice';
import { RULES } from './rules/howto';
import { getSpell, type Spell } from './rules/magic';
import { ABILITIES, ABILITY_NAMES, ABILITY_TEXT, SKILLS, type Item } from './rules/model';
import { slicesOf, totalOf } from './rules/multi';
import { able, work, type Work } from './rules/work';
import { FREE, usesOf, type Cost, type Use } from './rules/uses';
import { Rolls } from './Rolls';
import { fit, sheet, useLoop } from './Scene';
import { preparedOf, spellFacts } from './SpellBook';
import { Features, signed, thingText } from './steps';
import { changeHero, floorOf, lookOf, undo, useTavern, type Hero } from './store';

export const Icon = ({ name }: { name: string }) => { const ref = useRef<HTMLCanvasElement>(null), here = usePages(); useEffect(() => { const c = ref.current!, s = icon(name); c.width = s.width; c.height = s.height; c.getContext('2d')!.drawImage(s, 0, 0); }, [name, here]); return <canvas ref={ref} className="icon" aria-hidden="true" />; };
/** The state of the fight. Every change is saved, and Undo takes it back. */
function useFight(h: Hero, w: Work) { const f = h.fight ?? calm(), put = (n: Fight, text?: string) => { changeHero(h.id, { fight: n }); if (text) say(text, undo); }; return { f, put, max: w.hp.value, now: hpNow(f, w.hp.value) }; }

function Window({ h, w }: { h: Hero; w: Work }) {
  const all = useTavern((s) => s), { f, max, now } = useFight(h, w), decor = lookOf(all, floorOf(all, h)).decor, state = now === 0 ? 'down' : now <= max / 2 ? 'hurt' : 'well', ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null);
  useLoop(ref, (t) => { const { g, w: a, h: b } = fit(ref.current!), p = paper.current ??= sheet(WW, WH); drawWindow(p.g, t, h, decor, state); g.drawImage(p.c, 0, 0, a, b); return false; }, [h.race, h.cls, decor, state]);
  return <aside className="hero-window" aria-label="The character">
    <canvas ref={ref} className="scene" role="img" aria-label={`${h.name} ${state === 'down' ? 'lies on the ground' : state === 'hurt' ? 'is hurt' : 'stands ready'}.`} />
    <p className="window-line">{lineOf(h)}</p>
    <div className="hp" {...xStat('hp', w.hp)}><span className="hp-bar" aria-hidden="true"><i style={{ width: `${(now / max) * 100}%` }} className={state} /></span><b>{now} / {max}</b> hit points{f.temp > 0 && <>, and {f.temp} temporary</>}</div>
    <div className="nums"><span className="num" {...xStat('ac', w.ac)}><span>Armour Class</span><b>{w.ac.value}</b></span><span className="num" {...xStat('initiative', w.init)}><span>Initiative</span><b>{signed(w.init.value)}</b></span><span className="num" {...xStat('speed', w.speed)}><span>Speed</span><b>{w.speed.value}</b></span><span className="num" {...x('prof')}><span>Proficiency</span><b>{signed(w.prof)}</b></span></div>
  </aside>;
}
const Pips = ({ now, max, name }: { now: number; max: number; name: string }) => <span className="pips" role="img" aria-label={`${name}: ${now} of ${max} left`}>{Array.from({ length: max }, (_, i) => <i key={i} className={i < now ? 'on' : ''} />)}</span>;
const Tabs = ({ list, at, to }: { list: { id: string; name: string }[]; at: string; to: (id: string) => void }) => <nav className="rpg-tabs" aria-label="Parts of the sheet">{list.map((p) => <button key={p.id} type="button" aria-current={p.id === at ? 'page' : undefined} onClick={() => to(p.id)}>{p.name}</button>)}</nav>;

// ---- The sheet as in a role-playing game ----
const RPG = [{ id: 'numbers', name: 'Stats' }, { id: 'equipment', name: 'Equipment' }, { id: 'features', name: 'Abilities' }, { id: 'spells', name: 'Spells' }, { id: 'story', name: 'Story' }];
export function RpgSheet({ h, part, story, goods }: { h: Hero; part: string; /** The same boxes as in the traditional sheet. */ story: ReactNode; goods: ReactNode }) {
  const w = work(h), at = RPG.find((p) => p.id === part)?.id ?? 'numbers';
  return <div className="rpg"><Window h={h} w={w} /><section className="rpg-main"><Tabs list={RPG} at={at} to={(id) => go(`sheet/${h.id}/${id}`, true)} />
    <div className="rpg-page">{at === 'numbers' ? <Stats w={w} /> : at === 'equipment' ? <Bag h={h} w={w} goods={goods} /> : at === 'features' ? <Powers h={h} w={w} /> : at === 'spells' ? <Magic h={h} w={w} /> : <><h2>Story</h2>{story}</>}</div></section></div>;
}
function Stats({ w }: { w: Work }) {
  const bar = (n: number, max: number) => <span className="bar" aria-hidden="true"><i style={{ width: `${Math.max(4, Math.min(100, (n / max) * 100))}%` }} /></span>;
  return <><h2>Abilities</h2><ul className="stat-bars">{ABILITIES.map((a) => <li key={a} {...xStat('scores', w.score[a], { title: ABILITY_NAMES[a], what: ABILITY_TEXT[a] })}><span>{ABILITY_NAMES[a]}</span>{bar(w.score[a].value, 20)}<b>{w.score[a].value}</b><b className="plus">{signed(w.mod[a])}</b></li>)}</ul>
    <div className="grid two"><div><h2 {...x('save')}>Saving throws</h2><ul className="stat-bars slim">{ABILITIES.map((a) => <li key={a} className={w.saveProf.includes(a) ? 'good' : ''} {...xStat('save', w.saves[a], { title: `${ABILITY_NAMES[a]} saving throw` })}><span>{ABILITY_NAMES[a]}{w.saveProf.includes(a) && <span className="sr"> (proficient)</span>}</span><b className="plus">{signed(w.saves[a].value)}</b></li>)}</ul></div>
      <div><h2 {...x('skill')}>Skills</h2><ul className="stat-bars slim">{[...SKILLS].sort((p, q) => w.skill[q.id].value - w.skill[p.id].value).map((s) => <li key={s.id} className={w.skills.has(s.id) ? 'good' : ''} {...xStat('skill', w.skill[s.id], { title: s.name, what: s.text })}><span>{s.name}{w.skills.has(s.id) && <span className="sr"> (proficient)</span>}</span>{bar(w.skill[s.id].value + 2, 19)}<b className="plus">{signed(w.skill[s.id].value)}</b></li>)}</ul></div></div></>;
}
function Bag({ h, w, goods }: { h: Hero; w: Work; goods: ReactNode }) {
  const [open, setOpen] = useState(''), key = (i: Item) => itemKey(i), now = h.gear.find((i) => key(i) === open), t = now && getThing(now.id), worn = h.gear.filter((i) => i.worn), arms = h.gear.filter((i) => getThing(i.id)?.weapon).slice(0, 3), gp = Math.floor(h.purse / 100);
  const wearIt = (i: Item) => { const kind = getThing(i.id)!.armor!.type === 'Shield'; changeHero(h.id, { gear: h.gear.map((q) => { const a = getThing(q.id)?.armor; return !a || (a.type === 'Shield') !== kind ? q : { ...q, worn: q === i ? !i.worn : false }; }) }); };
  const tile = (i: Item) => <button key={key(i)} type="button" className={`slot ${i.worn ? 'worn' : ''}`} aria-pressed={open === key(i)} aria-label={`${itemName(i)}${i.n > 1 ? `, ${i.n}` : ''}${i.worn ? ', in use' : ''}`} onClick={() => setOpen(open === key(i) ? '' : key(i))}><Icon name={iconFor(getThing(i.id))} />{i.n > 1 && <b>{i.n}</b>}</button>;
  const empty = (name: string) => <span className="slot empty"><span>{name}</span></span>, armor = worn.find((i) => getThing(i.id)?.armor?.type !== 'Shield'), shield = worn.find((i) => getThing(i.id)?.armor?.type === 'Shield');
  return <><h2>In use</h2><div className="slots">{armor ? tile(armor) : empty('No armour')}{shield ? tile(shield) : empty('No shield')}{arms.map(tile)}</div>
    <h2>Bag</h2><div className="slots">{h.gear.filter((i) => i !== armor && i !== shield && !arms.includes(i)).map(tile)}<span className="slot money" role="img" aria-label={`${gp} gold pieces`}><Icon name="coins" /><b>{gp}</b></span></div>
    <div role="status" className="item-card">{now ? <><h3>{itemName(now)}</h3><p>{t ? thingText(t).replace(/([^.])$/, '$1.') : 'Something that you wrote yourself.'} {t?.lb ? `${t.lb} ${t.lb === 1 ? 'pound' : 'pounds'}.` : ''}</p>{t && (t.weapon || t.armor) && !able(t, w) && <p><span className="tag">Not proficient</span></p>}<div className="row">{t?.armor && <Toggle on={!!now.worn} set={() => wearIt(now)}>In use</Toggle>}<Stepper label={`Number: ${itemName(now)}`} hide value={now.n} min={0} max={999} keys={false} set={(n) => changeHero(h.id, { gear: n ? h.gear.map((q) => (q === now ? { ...q, n } : q)) : h.gear.filter((q) => q !== now) }, 'gear')} /></div></> : <p className="soft">Choose an object to read about it.</p>}</div>
    <Fold title={<b>Coins and new objects</b>}>{goods}</Fold></>;
}
const COST: Record<Cost, string> = { action: 'Action', bonus: 'Bonus action', reaction: 'Reaction', free: 'No action' };
const restText = (u: Use) => (u.max >= FREE ? 'No limit.' : `Comes back after a ${u.rest === 'short' ? 'short or long' : 'long'} rest.`);
/** One power with its uses. A pool of points has its own buttons. */
function UseCard({ u, f, put, rolls }: { rolls: Line[]; u: Use; f: Fight; put: (f: Fight, text?: string) => void }) {
  const [n, setN] = useState(1), rest = left(f, u), many = Math.min(n, Math.max(1, rest)), blocked = u.cost !== 'free' && f[u.cost], name = u.name === 'Spell of your race' ? getSpell(u.id.slice(5))!.name : u.name;
  return <section className="use"><h3>{name} <span className="tag">{COST[u.cost]}</span></h3>{u.max >= FREE ? <p><b>No limit</b></p> : u.max > 8 || u.pool ? <p><b>{rest} of {u.max}</b> left</p> : <Pips now={rest} max={u.max} name={name} />}
    <p className="soft">{u.text || getSpell(u.id.slice(5))?.text} {restText(u)}</p><Rolls list={rolls} />
    <div className="row">{u.pool && <Stepper label={`Points: ${name}`} hide value={many} min={1} max={Math.max(1, rest)} by={u.max > 20 ? [1, 5] : [1]} keys={false} set={setN} />}<Btn look="main" disabled={rest < 1 || blocked} aria-label={`Use: ${name}`} onClick={() => put(spend(f, u, u.pool ? many : 1), `${name}: ${u.max >= FREE ? 'used' : `${rest - (u.pool ? many : 1)} left`}.`)}>{rest < 1 ? 'Nothing left' : blocked ? `${COST[u.cost]} is used` : u.pool ? `Use ${many}` : 'Use'}</Btn>{rest < u.max && u.max < FREE && <Btn aria-label={`Give back one: ${name}`} onClick={() => put(spend(f, u, -1))}>Give one back</Btn>}</div></section>;
}
/** The dice of a power, with the numbers of the character. */
const rollsOf = (u: Use, h: Hero, w: Work): Line[] => { const s = u.id.startsWith('race.') ? getSpell(u.id.slice(5)) : undefined; return s ? spellRolls(s, casterOf(w, h.race, totalOf(h), s, 'Your race')) : useRolls(u.name, { w, race: h.race, total: totalOf(h) }); };
function Powers({ h, w }: { h: Hero; w: Work }) {
  const { f, put } = useFight(h, w), uses = usesOf(h, w);
  return <>{uses.length > 0 && <><h2>Powers with a limit</h2><div className="uses">{uses.map((u) => <UseCard key={u.id} u={u} f={f} put={put} rolls={rollsOf(u, h, w)} />)}</div></>}<h2>Everything that {h.name} can do</h2>{w.sources.map((s) => <Fold key={s.step + s.name} title={<span className="cut-head">{cutOf(s.name) && <Cut name={cutOf(s.name)!} size="small" />}<b>{s.name}</b></span>}><Features list={s.features} own={{ w, race: h.race, total: totalOf(h), at: s.at }} /></Fold>)}</>;
}

// ---- Spells ----
interface Ready { s: Spell; from: string; /** Why no slot can cast this spell now. */ note?: string; use?: Use }
/** The spells that the character can cast now, with the powers that pay for some of them. */
function readyOf(w: Work, uses: Use[]): Ready[] {
  const picked = preparedOf(w), book = new Set(w.choices.filter((c) => c.id.endsWith('spell.b')).flatMap((c) => c.picked));
  return [...w.spells].flatMap(([id, from]): Ready[] => { const s = getSpell(id); if (!s) return []; const race = uses.find((u) => u.id === `race.${id}`), arcanum = uses.find((u) => u.id === `arcanum.${s.level}` && from.includes('Mystic Arcanum')); if (race || arcanum) return [{ s, from, use: race ?? arcanum }]; const only = book.has(id) && !picked.has(id) && !/\. |Your |Domain/.test(from); return [{ s, from, note: only ? 'Not prepared today' : undefined }]; }).sort((a, b) => a.s.level - b.s.level || a.s.name.localeCompare(b.s.name));
}
function Slots({ slots, f, put }: { slots: Slot[]; f: Fight; put: (f: Fight) => void }) {
  return slots.length ? <ul className="slot-row" aria-label="Spell slots">{slots.map((s) => <li key={s.id}><span>{s.pact ? `Pact, level ${s.level}` : `Level ${s.level}`}</span><Pips now={s.left} max={s.max} name={s.pact ? 'Pact slots' : `Slots of level ${s.level}`} /><span className="row tight"><Btn disabled={!s.left} aria-label={`Use a slot: ${s.pact ? 'pact' : `level ${s.level}`}`} onClick={() => put(takeSlot(f, s))}>−</Btn><Btn disabled={s.left >= s.max} aria-label={`Give back a slot: ${s.pact ? 'pact' : `level ${s.level}`}`} onClick={() => put(takeSlot(f, s, -1))}>+</Btn></span></li>)}</ul> : null;
}
function Magic({ h, w }: { h: Hero; w: Work }) {
  const { f, put } = useFight(h, w), slots = slotsOf(f, w), list = readyOf(w, usesOf(h, w)); if (!list.length) return <p>{h.name} has no spells.</p>;
  const by = (r: Ready) => casterOf(w, h.race, totalOf(h), r.s, r.from), act = (r: Ready, slot?: Slot, ritual = false) => { const s = r.s, n = r.use ? cast(spend(f, r.use), s) : cast(f, s, slot, ritual), rest = slot ? slot.left - 1 : 0; put(n, `${s.name}${ritual ? ' as a ritual' : ''}. ${spellShort(s) ? `Dice: ${spellShort(s, by(r), slot?.level)}. ` : ''}${slot ? `Slots of level ${slot.level} left: ${rest}.` : 'No slot is used.'}${s.conc ? ' You concentrate on it.' : ''}`); };
  return <>{w.casts.length > 0 && <div className="nums">{w.casts.flatMap((c) => [<span key={c.cls} className="num" {...xStat('dc', c.dc)}><span>{w.casts.length > 1 ? `${c.name}: ` : ''}Spell save DC</span><b>{c.dc.value}</b></span>, <span key={`${c.cls}h`} className="num" {...xStat('spell-attack', c.hit)}><span>{w.casts.length > 1 ? `${c.name}: ` : ''}Spell attack</span><b>{signed(c.hit.value)}</b></span>])}</div>}
    <Slots slots={slots} f={f} put={put} />
    {[...new Set(list.map((r) => r.s.level))].map((l) => <section key={l}><h2>{l ? `Level ${l}` : 'Cantrips'}</h2><ul className="casts">{list.filter((r) => r.s.level === l).map((r) => { const s = r.s, cost = costOf(s), blocked = cost !== 'free' && f[cost], fit2 = slots.filter((q) => q.level >= s.level); return <li key={s.id}>
      <Fold title={<span className="fold-title"><b>{s.name}</b> <span className="tag">{COST[cost] === 'No action' ? s.time : COST[cost]}</span>{spellShort(s) && <span className="tag dice">{spellShort(s, by(r))}</span>}{s.conc && <span className="tag">Concentration</span>}{r.note && <span className="tag">{r.note}</span>}</span>}><p>{s.text}</p><Rolls list={spellRolls(s, by(r))} /><p className="soft">{spellFacts(s)}. {s.comps}. Page {s.page}.</p></Fold>
      <div className="row tight" role="group" aria-label={`Cast ${s.name}`}>{l === 0 ? <Btn look="main" disabled={blocked} aria-label={`Cast ${s.name}`} onClick={() => act(r)}>Cast</Btn> : r.use ? <Btn look="main" disabled={!left(f, r.use) || blocked} aria-label={`Cast ${s.name}`} onClick={() => act(r)}>{left(f, r.use) ? 'Cast once' : 'Used'}</Btn> : r.note ? null : fit2.length ? <><span className="soft" aria-hidden="true">Slot level:</span>{fit2.map((q, i) => <Btn key={q.id} look={i === fit2.findIndex((k) => k.left > 0) ? 'main' : undefined} disabled={!q.left || blocked} aria-label={`Cast ${s.name} with a ${q.pact ? 'pact slot' : 'slot'} of level ${q.level}`} onClick={() => act(r, q)}>{q.pact ? `Pact ${q.level}` : q.level}</Btn>)}</> : <span className="soft">No slot is high enough.</span>}
        {s.ritual && l > 0 && !r.use && <Btn aria-label={`Cast ${s.name} as a ritual`} onClick={() => act(r, undefined, true)}>Ritual</Btn>}</div>{blocked && <p className="soft">Your {COST[cost].toLowerCase()} is used.</p>}</li>; })}</ul></section>)}</>;
}

// ---- The fight ----
const FIGHT = [{ id: 'act', name: 'Actions' }, { id: 'magic', name: 'Spells' }, { id: 'powers', name: 'Powers' }, { id: 'state', name: 'State and rest' }];
const BASIC = ['Dash', 'Disengage', 'Dodge', 'Help', 'Hide', 'Ready', 'Search', 'Use an object', 'Grapple', 'Shove'], STATES = RULES.filter((r) => r.group === 'conditions');
const rule = (name: string) => RULES.find((r) => r.name === name)?.text[0] ?? '';
export function Combat({ h, tab }: { h: Hero; tab?: string }) {
  const w = work(h), { f, put, max, now } = useFight(h, w), at = FIGHT.find((p) => p.id === tab)?.id ?? 'act', uses = usesOf(h, w), [n, setN] = useState(5), tied = f.states.some((s) => s === 'Grappled' || s === 'Restrained'), way = tied ? 0 : Math.max(0, w.speed.value + f.dash - f.moved), conc = getSpell(f.conc), per = attacksOf(w), quick = w.sources.some((s) => s.features.some((q) => q.name === 'Cunning Action'));
  const token = (k: 'action' | 'bonus' | 'reaction', name: string) => <button type="button" className="token-btn" aria-pressed={!f[k]} onClick={() => put({ ...f, [k]: !f[k], ...(k === 'action' ? { hits: 0 } : {}) })}><b>{name}</b><span>{f[k] ? 'Used' : 'Ready'}</span></button>;
  const basic = (name: string, bonus = false) => { const g: Fight = { ...f, ...(bonus ? { bonus: true } : { action: true, hits: 0 }), ...(name === 'Dash' ? { dash: f.dash + w.speed.value } : {}) }; put(g, `${name}. ${rule(name)}`); };
  return <div className="rpg fight"><div className="fight-left"><Window h={h} w={w} />
      <section className="wound" aria-label="Hit points"><Stepper label="Number" value={n} min={1} max={500} by={[1, 5]} keys={false} set={setN} /><div className="row tight"><Btn look="bad" onClick={() => put(damage(f, n, max), now === 0 ? 'One death save failed.' : `${n} damage. ${hpNow(damage(f, n, max), max)} hit points are left.`)}>Damage</Btn><Btn look="good" disabled={!f.hurt} onClick={() => put(heal(f, n, max), `${Math.min(n, Math.min(f.hurt, max))} hit points come back.`)}>Heal</Btn><Btn onClick={() => put({ ...f, temp: Math.max(f.temp, n) }, `${Math.max(f.temp, n)} temporary hit points.`)}>Temporary</Btn></div></section></div>
    <section className="rpg-main">
      <section className="turn" aria-label="Your turn"><div className="turn-head"><h2>Round {f.round}</h2><Btn look="main" onClick={() => put(nextTurn(f), `Round ${f.round + 1}. Your action, bonus action, reaction and movement are back.`)}>My next turn</Btn></div>
        <div className="tokens">{token('action', 'Action')}{token('bonus', 'Bonus action')}{token('reaction', 'Reaction')}</div>
        <div className="move"><span><b>Movement: {way} feet left</b>{tied && ' (you are held)'}</span><span className="hp-bar" aria-hidden="true"><i style={{ width: `${(way / Math.max(1, w.speed.value + f.dash)) * 100}%` }} className="walk" /></span><div className="row tight">{[5, 10, 30].map((k) => <Btn key={k} disabled={way < k} aria-label={`Move ${k} feet`} onClick={() => put({ ...f, moved: f.moved + k })}>{k} feet</Btn>)}<Btn disabled={!f.moved} aria-label="Take back 5 feet" onClick={() => put({ ...f, moved: Math.max(0, f.moved - 5) })}>Back 5</Btn></div></div>
        {conc && <div className="note"><p>You concentrate on <b>{conc.name}</b>. When you take damage, make a Constitution save ({signed(w.saves.con.value)}). The DC is 10 or half of the damage, whichever is higher.</p><Btn onClick={() => put({ ...f, conc: '' }, `${conc.name} ends.`)}>End it</Btn></div>}
        {now === 0 && <div className="note" role="alert"><div><p><b>{f.bad >= 3 ? `${h.name} is dead.` : f.good >= 3 ? `${h.name} is stable.` : 'Make a death save on each of your turns.'}</b></p><p>Good: {f.good} of 3. Bad: {f.bad} of 3.</p></div><div className="row tight"><Btn disabled={f.good >= 3 || f.bad >= 3} onClick={() => put({ ...f, good: f.good + 1 })}>Good save</Btn><Btn disabled={f.bad >= 3 || f.good >= 3} onClick={() => put({ ...f, bad: f.bad + 1 })}>Bad save</Btn></div></div>}
        {f.states.length > 0 && <p>You are: <b>{f.states.join(', ').toLowerCase()}</b>.</p>}</section>
      <Tabs list={FIGHT} at={at} to={(id) => go(`sheet/${h.id}/combat/${id}`, true)} />
      <div className="rpg-page">
        {at === 'act' && <><h2>Attacks</h2>{per > 1 && <p>{f.hits > 0 ? `${f.hits} ${f.hits === 1 ? 'attack is' : 'attacks are'} left in this action.` : `One action has ${per} attacks.`}</p>}<ul className="casts">{w.attacks.map((a) => <li key={a.id} className="hit"><Icon name={a.id === 'fist' ? 'mace' : iconFor(getThing(a.id))} /><span {...xStat('attack', a.hit, { title: `Attack: ${a.name}` })}><b>{a.name}</b><br />{signed(a.hit.value)} to hit. {a.damage} {a.type}.{a.notes.length > 0 && <><br /><span className="soft">{a.notes.join('. ')}.</span></>}</span><Btn look="main" disabled={f.action && f.hits < 1} aria-label={`Attack with: ${a.name}`} onClick={() => put(attack(f, per), `${a.name}: roll a d20 ${signed(a.hit.value)}. A hit deals ${a.damage} ${a.type}.`)}>Attack</Btn></li>)}</ul>
          <h2>Other actions</h2><ul className="casts basics">{BASIC.map((name) => <li key={name}><Fold title={<b>{name}</b>}><p>{rule(name)}</p></Fold><div className="row tight"><Btn disabled={f.action} aria-label={`Use your action: ${name}`} onClick={() => basic(name)}>{f.action ? 'Action used' : 'Do it'}</Btn>{quick && ['Dash', 'Disengage', 'Hide'].includes(name) && <Btn disabled={f.bonus} aria-label={`Use your bonus action: ${name}`} onClick={() => basic(name, true)}>As a bonus action</Btn>}</div></li>)}</ul></>}
        {at === 'magic' && <Magic h={h} w={w} />}
        {at === 'powers' && (uses.length ? <div className="uses">{uses.map((u) => <UseCard key={u.id} u={u} f={f} put={put} rolls={rollsOf(u, h, w)} />)}</div> : <p>{h.name} has no powers with a limit at this level.</p>)}
        {at === 'state' && <Rest h={h} w={w} f={f} put={put} uses={uses} />}
      </div></section></div>;
}
function Rest({ h, w, f, put, uses }: { h: Hero; w: Work; f: Fight; put: (f: Fight, text?: string) => void; uses: Use[] }) {
  const total = totalOf(h), dice = total - f.dice, kinds = [...new Set(slicesOf(h).map((q) => `d${getClass(q.cls)!.die}`))].join(' or ');
  return <><h2>Conditions</h2><p>Choose what is wrong with you now.</p><div className="row tight">{STATES.map((r) => { const on = f.states.includes(r.name); return <button key={r.name} type="button" className="btn toggle" aria-pressed={on} onClick={() => put({ ...f, states: on ? f.states.filter((s) => s !== r.name) : [...f.states, r.name] })}>{on && <span aria-hidden="true">✓</span>}{r.name}</button>; })}</div>
    {STATES.filter((r) => f.states.includes(r.name)).map((r) => <section key={r.name}><h3>{r.name}</h3>{r.text.map((t) => <p key={t}>{t.replace(/^\* /, '')}</p>)}</section>)}
    <h2>Short rest</h2><p>One hour. You can use Hit Dice to heal: {dice} of {total} are left ({kinds}). Roll the die, add {signed(w.mod.con)}, and press “Heal” with the result.</p><div className="row"><Btn disabled={dice < 1} onClick={() => put({ ...f, dice: f.dice + 1 }, `One Hit Die is used. ${dice - 1} left.`)}>Use a Hit Die</Btn><Btn look="main" onClick={() => put(shortRest(f, uses), 'The short rest is over. Some powers are back.')}>Finish a short rest</Btn></div>
    <h2>Long rest</h2><p>Eight hours. All hit points, spell slots and powers come back, and half of your Hit Dice.</p><Btn look="main" onClick={() => put(longRest(f, total), 'Good morning! Everything is back.')}>Finish a long rest</Btn></>;
}
