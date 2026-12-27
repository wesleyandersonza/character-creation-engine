/** The steps that build a character. A new character and a saved one use the same steps. */
import { useState, type ReactNode } from 'react';
import { ABILITIES, ABILITY_NAMES, ABILITY_TEXT, ALIGNMENTS, nameOf, type Build, type Feature, type Item } from './rules/model';
import { CLASSES, EASE, getClass, getRace, RACE_LIST, WAYS } from './basics';
import { Box, MoreClasses, SubCards } from './bits';
import { Cut } from './Cut';
import { MagicFacts, SpellChoice } from './SpellBook';
import { BACKGROUNDS, getBackground, IDEAS } from './rules/backgrounds';
import { CLASS_RULES } from './rules/classes';
import { getThing, itemKey, itemName, KIND_NAMES, money, pile, THINGS, type Thing } from './rules/gear';
import { abilityRolls } from './rules/dice';
import { getSpell } from './rules/magic';
import { Rolls } from './Rolls';
import { raceRules } from './rules/races';
import { totalOf } from './rules/multi';
import { able, ARRAY, COST, gains, kitChoices, kitOf, modOf, place, POINTS, raises, spent, startScores, swap, work, type Choice } from './rules/work';
import { Btn, Field, Pick, Select, Stepper } from '../ui/controls';
import { x } from '../ui/explain';

export const STEPS = [{ id: 'race', name: 'Race' }, { id: 'class', name: 'Class' }, { id: 'scores', name: 'Ability scores' }, { id: 'background', name: 'Background' }, { id: 'equipment', name: 'Equipment' }, { id: 'spells', name: 'Spells' }] as const;
export type StepId = (typeof STEPS)[number]['id'];
/** Only characters who can choose spells have a step for them. */
export const stepsFor = (b: Build) => STEPS.filter((s) => s.id !== 'spells' || !b.cls || work(b).choices.some((c) => c.step === 'spells'));
type Set = (part: Partial<Build>) => void;
interface Props { b: Build; set: Set }
export const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);

/** One small choice, for example two skills. A second press takes an answer back. */
export function ChoiceBox({ c, b, set }: Props & { c: Choice }): ReactNode {
  const has = ['skill', 'tool', 'lang', 'expert', 'both'].includes(c.kind), reason = (t: string) => (has ? `You already have this (${t}).` : `Not possible: ${t}.`);
  if (c.kind === 'spell') return <SpellChoice c={c} b={b} set={set} />;
  const put = (id: string) => { const on = c.picked.includes(id), next = on ? c.picked.filter((p) => p !== id) : c.count === 1 ? [id] : [...c.picked, id]; set({ picks: { ...b.picks, [c.id]: next } }); }, full = c.open <= 0 && c.count > 1, long = c.rows.some((r) => r.text);
  return (
    <div className="choice-box" role="group" aria-label={c.name}>
      <h3>{c.name}{c.page ? <span className="soft"> (page {c.page})</span> : null}</h3>
      <p className={c.open > 0 ? 'open' : 'soft'}>{c.open > 0 ? `Choose ${c.count === 1 ? 'one' : c.picked.length ? `${c.open} more` : c.count}.` : c.count > 1 ? 'Complete. To change it, choose one of your answers again to take it back.' : 'Complete.'} {c.help}</p>
      <div className={long ? 'picks' : 'row tight'}>{c.rows.map((r) => { const on = c.picked.includes(r.id), off = !!r.taken && !on; return long
        ? <button key={r.id} type="button" className="pick" aria-pressed={on} disabled={off || (full && !on)} onClick={() => put(r.id)}><b>{r.name}</b><span>{off ? `${reason(r.taken!)} ${has ? '' : r.text ?? ''}` : r.text}</span>{r.text && !has && <Rolls list={abilityRolls(r.name)} />}</button>
        : <button key={r.id} type="button" className="btn toggle" aria-pressed={on} disabled={off || (full && !on)} title={off ? reason(r.taken!) : undefined} onClick={() => put(r.id)}>{on && <span aria-hidden="true">✓</span>}<span>{r.name}{off && <span className="sr"> (you already have this)</span>}</span></button>; })}</div>
    </div>
  );
}
const Choices = ({ b, set, list }: Props & { list: Choice[] }) => <>{list.map((c) => <ChoiceBox key={c.id} c={c} b={b} set={set} />)}</>;
/** "own" fills in the numbers of a character. */
export const Features = ({ list, own }: { list: (Feature & { level?: number })[]; own?: Parameters<typeof abilityRolls>[1] }) => <ul className="plain-list features">{list.map((f) => <li key={f.name + f.level}><b>{f.name}</b> <span className="soft">({f.level && f.level > 1 ? `level ${f.level}, ` : ''}page {f.page})</span><br />{f.text}<Rolls list={abilityRolls(f.name, own)} /></li>)}</ul>;
const Facts = ({ list }: { list: [string, string][] }) => <dl className="facts">{list.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;

function RaceStep({ b, set }: Props) {
  const r = raceRules(b.race), name = getRace(b.race)?.name, w = work(b);
  return <><Box title="Which people do you come from?" k="race"><div className="picks">{RACE_LIST.map((q) => <button key={q.id} type="button" className="pick" aria-pressed={b.race === q.id} onClick={() => set({ race: q.id })}><Cut name={q.id} /><b>{q.name}</b><span>{q.line}</span></button>)}</div></Box>
    {r && <Box title={name!}><Facts list={[['Higher scores', ABILITIES.filter((a) => r.ability[a]).map((a) => `${ABILITY_NAMES[a]} +${r.ability[a]}`).join(', ')], ['Speed', `${r.speed} feet`], ['Size', r.size], ['Languages', r.langs.join(', ')]]} /><Choices b={b} set={set} list={w.choices.filter((c) => c.step === 'race')} /><Features list={r.features} /></Box>}</>;
}
export const ClassCard = ({ id, on, pick }: { id: string; on: boolean; pick: () => void }) => { const c = getClass(id)!; return <button type="button" className="pick" aria-pressed={on} onClick={pick}><Cut name={id} /><b>{c.name}</b><span>{c.line}</span><span className="tag">{WAYS[c.way]}</span><span className="tag">{EASE[c.ease]}</span></button>; };
const ARMOR = { Light: 'light armour', Medium: 'medium armour', Heavy: 'heavy armour', Shield: 'shields' } as Record<string, string>, GROUPS = { Simple: 'simple weapons', Martial: 'martial weapons' } as Record<string, string>;
export const armorText = (s: Iterable<string>) => [...s].map((a) => ARMOR[a]).join(', ') || 'none';
export const weaponText = (s: Iterable<string>) => { const l = [...s]; return l.filter((a) => GROUPS[a]).map((a) => GROUPS[a]).concat(l.filter((a) => !GROUPS[a] && !(l.includes('Martial') && getThing(a)?.weapon?.group === 'Martial') && !(l.includes('Simple') && getThing(a)?.weapon?.group === 'Simple')).map((a) => getThing(a)!.name.toLowerCase())).join(', ') || 'none'; };
function ClassStep({ b, set }: Props) {
  const c = CLASS_RULES[b.cls], info = getClass(b.cls), w = work(b), mine = w.sources.filter((q) => q.step === 'class');
  return <><Box title="What do you do best?" k="class"><div className="picks">{CLASSES.map((q) => <ClassCard key={q.id} id={q.id} on={b.cls === q.id} pick={() => set({ cls: q.id })} />)}</div></Box>
    <Box title="Level and subclass" k="level"><Stepper label="Level" k="level" value={b.level} set={(level) => set({ level })} min={1} max={20 - totalOf({ ...b, level: 0 })} by={[1, 5]} /><SubCards cls={b.cls} level={b.level} value={b.sub} wish={'wish' in b ? String(b.wish) : ''} set={(s) => set({ sub: s })} /></Box>{b.cls && <MoreClasses b={b} set={set} />}
    {c && info && <Box title={info.name}><Facts list={[['Hit Die', `d${info.die}`], ['Good saving throws', c.saves.map((a) => ABILITY_NAMES[a]).join(', ')], ['Armour', armorText(c.armor)], ['Weapons', weaponText(c.weapons)], ['Most useful scores', c.best.slice(0, 2).map((a) => ABILITY_NAMES[a]).join(', ')]]} /><Choices b={b} set={set} list={w.choices.filter((q) => q.step === 'class')} />{w.table.length > 0 && <Facts list={w.table} />}{mine.map((q) => <section key={q.name}><h3>{q.name}</h3><Features list={q.features} /></section>)}</Box>}</>;
}

function ScoresStep({ b, set }: Props) {
  const s = b.base, up = raises(b), pool = s ? [...new Set(ABILITIES.map((a) => s[a]))].sort((p, q) => q - p) : [], left = s ? POINTS - spent(s) : 0, start = (method: Build['method']) => set({ method, base: startScores(method, b.cls) }), best = CLASS_RULES[b.cls]?.best;
  return <>
    <Box title="How do you want to get your numbers?" k="scores">
      <p>Ask your Game Master which way your group uses.</p>
      <div className="picks">{([['array', 'Standard numbers', `You place ${ARRAY.join(', ')} on the six abilities.`], ['points', 'Points', `You buy your numbers with ${POINTS} points. Each number is from 8 to 15.`], ['dice', 'Dice', 'The app rolls four dice for each number and leaves out the lowest one. You place the results.'], ['own', 'My own numbers', 'Enter numbers that you rolled yourself, or numbers from your Game Master.']] as const).map(([id, name, text]) => <button key={id} type="button" className="pick" aria-pressed={!!s && b.method === id} onClick={() => start(id)}><b>{name}</b><span>{text}</span></button>)}</div>
    </Box>
    {s && <Box title="Your ability scores" action={<div className="row tight">{b.method === 'dice' && <Btn glyph="dice" onClick={() => start('dice')}>Roll again</Btn>}{(b.method === 'array' || b.method === 'dice') && best && <Btn onClick={() => set({ base: place(ABILITIES.map((a) => s[a]), b.cls) })}>Best places for a {getClass(b.cls)!.name.toLowerCase()}</Btn>}</div>}>
      {b.method === 'points' && <p role="status" className={left ? 'open' : 'soft'}><b>{left} of {POINTS} points</b> are left. Higher numbers cost more: a 14 costs 7 points, and a 15 costs 9.</p>}
      {(b.method === 'array' || b.method === 'dice') && <p className="soft">When you give a number to an ability, the two abilities change places.</p>}
      <ul className="scores">{ABILITIES.map((a) => { const total = work(b).score[a].value, put = (n: number) => set({ base: { ...s, [a]: n } }); return (
        <li key={a}><div {...x(`score.${a}`, { title: ABILITY_NAMES[a], what: ABILITY_TEXT[a] })}><b>{ABILITY_NAMES[a]}</b>{best && best.indexOf(a) < 2 && <span className="tag">Useful for you</span>}</div>
          {b.method === 'array' || b.method === 'dice' ? <Select label={`Number for ${ABILITY_NAMES[a]}`} hide value={String(s[a])} set={(v) => set({ base: swap(s, a, Number(v)) })} options={pool.map((n) => ({ value: String(n), label: String(n) }))} />
            : <Stepper label={ABILITY_NAMES[a]} hide value={s[a]} set={put} min={b.method === 'points' ? 8 : 3} max={b.method === 'points' ? [15, 14, 13, 12, 11, 10, 9, 8].find((n) => n === s[a] || COST[n] - COST[s[a]] <= left)! : 18} keys={false} />}
          <span className="sum">{up[a] ? `+${up[a]} (${[...new Set(gains(b).filter((g) => g.a === a).map((g) => g.label))].join(', ')})` : ''}</span><output aria-label={`${ABILITY_NAMES[a]} in total`}><b>{total}</b> <span className="tag">{signed(modOf(total))}</span></output></li>); })}</ul>
      <p className="soft">The number in the small box is the modifier. You add it to your dice when you use this ability.</p>
    </Box>}
  </>;
}

function BackgroundStep({ b, set }: Props) {
  const g = getBackground(b.background), w = work(b), idea = (k: keyof typeof IDEAS) => { const l = IDEAS[k].filter((t) => t !== b[k]); set({ [k]: l[Math.floor(Math.random() * l.length)] }); };
  return <><Box title="What did you do before the adventures?" k="background"><div className="picks">{BACKGROUNDS.map((q) => <button key={q.id} type="button" className="pick" aria-pressed={b.background === q.id} onClick={() => set({ background: q.id })}><Cut name={`bg-${q.id}`} /><b>{q.name}</b><span>{q.line}</span></button>)}</div></Box>
    {g && <Box title={g.name}>{g.id !== 'custom' && <Facts list={[['Skills', g.skills.map(namesOfSkill).join(', ')], ['Tools', g.tools.map(toolName).join(', ')]]} />}<Choices b={b} set={set} list={w.choices.filter((c) => c.step === 'background')} /><h3>Feature</h3><Features list={[g.feature]} />{g.variants && <p className="soft">{g.variants}</p>}</Box>}
    <Box title="Personality" k="personality"><p>You can write a sentence for each part, take an idea, or leave it empty.</p>{([['traits', 'Personality trait', 'Something small that other people notice about you.'], ['ideal', 'Ideal', 'What do you believe in?'], ['bond', 'Bond', 'Which person, place or thing is important to you?'], ['flaw', 'Flaw', 'What is your weak point?']] as const).map(([k, name, hint]) => <div key={k} className="idea"><Field label={name} hint={hint} value={b[k]} set={(v) => set({ [k]: v })} /><Btn glyph="dice" onClick={() => idea(k)} aria-label={`Give me an idea: ${name}`}>Give me an idea</Btn></div>)}</Box>
    <Box title="Alignment" k="alignment"><div className="picks">{ALIGNMENTS.map((a) => <button key={a.id} type="button" className="pick" aria-pressed={b.align === a.id} onClick={() => set({ align: b.align === a.id ? '' : a.id })}><b>{a.name}</b><span>{a.text}</span></button>)}</div></Box></>;
}
const namesOfSkill = (s: string) => nameOf('skill', s), toolName = (t: string) => nameOf('tool', t);

/** "1d8 piercing", "Armour Class 14 + Dexterity (at most 2)" */
export function thingText(t: Thing): string {
  if (t.weapon) return [`${t.weapon.dice === '0' ? 'No damage' : `${t.weapon.dice} ${t.weapon.type.toLowerCase()}`}`, ...t.weapon.props].join(', ');
  if (t.armor) return t.armor.type === 'Shield' ? 'Armour Class +2' : `${t.armor.type} armour. Armour Class ${t.armor.base}${t.armor.maxDex === 0 ? '' : t.armor.maxDex < 9 ? ` + Dexterity (at most ${t.armor.maxDex})` : ' + Dexterity'}${t.armor.str ? `. Needs Strength ${t.armor.str}` : ''}`;
  return t.contains ? t.contains.join(', ') : t.text ?? '';
}
function Shop({ b, set }: Props) {
  const c = CLASS_RULES[b.cls], [kind, setKind] = useState<Thing['kind']>('weapon'), w = work(b), rich = b.purse > 0 || b.gear.length > 0; if (!c) return <p>Choose a class first. The class decides how much gold you have.</p>;
  const [n, k] = c.gold, mean = n * 2.5 * k * 100, roll = () => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 4)).reduce((p, q) => p + q, 0) * k * 100, dice = `${n}d4${k > 1 ? ` × ${k}` : ''}`;
  if (!rich) return <><p>A {getClass(b.cls)!.name.toLowerCase()} starts with {dice} gold pieces. You buy everything yourself, and you do not get the equipment of your class and background.</p><div className="row"><Btn look="main" onClick={() => set({ purse: mean })}>Take the average: {money(mean)}</Btn><Btn glyph="dice" onClick={() => set({ purse: roll() })}>Roll {dice}</Btn></div></>;
  const buy = (t: Thing) => set({ gear: pile([...b.gear, { id: t.id, n: 1 }]), purse: b.purse - t.cp }), back = (i: Item) => { const t = getThing(i.id)!; set({ gear: b.gear.flatMap((q) => (q.id !== i.id ? [q] : q.n > 1 ? [{ ...q, n: q.n - 1 }] : [])), purse: b.purse + t.cp }); };
  return <><p role="status"><b>You have {money(b.purse)} left.</b></p>
    {b.gear.length > 0 && <><h3>Your basket</h3><ul className="goods">{b.gear.map((i) => <li key={i.id}><span><b>{i.n > 1 ? `${i.n} × ` : ''}{itemName(i)}</b></span><Btn onClick={() => back(i)} aria-label={`Give back one: ${itemName(i)}`}>Give back</Btn></li>)}</ul></>}
    <h3>The shop</h3><Pick label="Show" value={kind} set={setKind} options={(Object.keys(KIND_NAMES) as Thing['kind'][]).map((q) => ({ value: q, label: KIND_NAMES[q] }))} />
    <ul className="goods">{THINGS.filter((t) => t.kind === kind).map((t) => <li key={t.id}><span><b>{t.name}</b> <span className="tag">{money(t.cp)}</span>{!able(t, w) && <span className="tag">Not proficient</span>}<br /><span className="soft">{thingText(t)}</span></span><Btn disabled={t.cp > b.purse} aria-label={`Buy: ${t.name}`} onClick={() => buy(t)}>Buy</Btn></li>)}</ul>
    <Btn onClick={() => set({ gear: [], purse: 0 })}>Start again with new gold</Btn></>;
}
export const GearList = ({ list }: { list: Item[] }) => <ul className="plain-list">{list.map((i) => <li key={itemKey(i)}><b>{i.n > 1 ? `${i.n} × ` : ''}{itemName(i)}</b>{i.worn && <> <span className="tag">In use</span></>}</li>)}</ul>;
function EquipmentStep({ b, set }: Props) {
  if (!b.cls) return <Box title="Equipment" k="equipment"><p>Choose a class first. The class decides what you can start with.</p></Box>;
  const w = work(b), list = kitChoices(b, w), kit = kitOf(b);
  return <><Box title="How do you want to get your equipment?" k="equipment"><div className="picks">{([['kit', 'Take the usual equipment', 'Your class gives you a few choices, and your background adds some objects. This is the fast way.'], ['gold', 'Buy everything with gold', 'You get gold and go shopping. This takes longer.']] as const).map(([id, name, text]) => <button key={id} type="button" className="pick" aria-pressed={b.funds === id} onClick={() => { if (b.funds !== id) set({ funds: id, gear: [], purse: 0 }); }}><b>{name}</b><span>{text}</span></button>)}</div></Box>
    {b.funds === 'gold' ? <Box title="Shopping"><Shop b={b} set={set} /></Box> : <><Box title="Your choices">{list.map((c) => <ChoiceBox key={c.id} c={c} b={b} set={set} />)}</Box><Box title="Your equipment"><GearList list={kit.gear} /><p>You also have {money(kit.purse)}.</p></Box></>}</>;
}
function SpellsStep({ b, set }: Props) {
  const w = work(b), given = [...w.spells].filter(([, from]) => /^Your |Domain$/.test(from));
  return <><Box title="Your magic" k="spells">{w.magics.length ? <MagicFacts w={w} /> : <p>{b.cls ? 'Your class has no spells at this level.' : 'Choose a class first.'}</p>}{given.length > 0 && <p><b>You always have:</b> {given.map(([id]) => getSpell(id)!.name).join(', ')}.</p>}</Box>
    {w.choices.some((c) => c.step === 'spells') && <Box title="Choose your spells"><Choices b={b} set={set} list={w.choices.filter((c) => c.step === 'spells')} /></Box>}</>;
}

export function StepBody({ id, b, set }: Props & { id: StepId }): ReactNode {
  const open = work(b).todo.filter((t) => t.step === id && b.cls + b.race);
  return <>{id === 'race' ? <RaceStep b={b} set={set} /> : id === 'class' ? <ClassStep b={b} set={set} /> : id === 'scores' ? <ScoresStep b={b} set={set} /> : id === 'background' ? <BackgroundStep b={b} set={set} /> : id === 'equipment' ? <EquipmentStep b={b} set={set} /> : <SpellsStep b={b} set={set} />}
    {open.length > 0 && <div className="note" role="status"><p><b>Still open on this page:</b> {open.map((t) => t.text).join('. ')}.</p></div>}</>;
}
/** The most important numbers, for the last page and for the close view. */
export function Glance({ b }: { b: Build }) {
  const w = work(b);
  return <div className="glance">{ABILITIES.map((a) => <span key={a} className="num" {...x(`score.${a}`, { title: ABILITY_NAMES[a], what: ABILITY_TEXT[a] })}><span>{ABILITY_NAMES[a]}</span><b>{w.score[a].value}</b><small>{signed(w.mod[a])}</small></span>)}<span className="num" {...x('ac')}><span>Armour Class</span><b>{w.ac.value}</b></span><span className="num" {...x('hp')}><span>Hit points</span><b>{w.hp.value}</b></span></div>;
}
