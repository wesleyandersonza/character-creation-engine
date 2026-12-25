import { useState } from 'react';
import { go } from '../app/route';
import { save, useStore } from '../app/store';
import { blankNpc, type Npc } from '../rules/character';
import { companions } from '../rules/companions';
import { MONSTER_BOOK } from '../rules/source';
import type { NpcAction, Statblock } from '../rules/creatures';
import { modOf, signed } from '../rules/engine';
import { MONSTERS, PEOPLE, XP_BY_CR } from '../rules/creatures';
import { CLASSES } from '../rules/classes';
import { damageTypes } from '../rules/equipment';
import { ABILITIES } from '../rules/types';
import { ABILITY_NAMES, SKILLS, skillName } from '../rules/skills';
import { Btn, Field, Fold, Foot, Icon, Panel, Pick, say, Select, Stepper, Toggle } from '../ui/kit';
import { x } from '../ui/explain';
import { splitStyle, themeFor } from '../theme';
import { detailOf, joinKind, kindOf, KINDS, knownKind, type Kind } from '../rules/kinds';
import { Portrait } from './Story';

/** The border and colours of a new NPC. The type decides them. Townspeople are all humanoids, so their work decides for them. */
const WORK: Record<string, string> = { People: 'priest', 'Magic users': 'mage' };
const lookOf = (t: Statblock) => WORK[t.group] ?? kindOf(t.type).look;
/** The picture of a type in the colours that an NPC of this type gets. */
const KindIcon = ({ id, look = KINDS.find((k) => k.id === id)!.look, size }: { id: string; look?: string; size: number }) => { const [cls, sub] = splitStyle(look); return <Icon cls={cls} sub={sub} kind={id} size={size} />; };
/** The filter uses plain names. Each one shows the type that it has most of. */
const GROUPS: [string, string][] = [['Beasts', 'beast'], ['People and tribes', 'humanoid'], ['Monsters', 'monstrosity'], ['Undead', 'undead'], ['Elementals', 'elemental'], ['Plants', 'plant'], ['Machines and golems', 'construct']];
/** Ranges of challenge ratings, so that a GM needs one choice and no typing. */
const RANGES = [{ value: 'all', label: 'Any', from: 0, to: 99 }, { value: 'low', label: '0 to 1/2', from: 0, to: 0.5 }, { value: 'one', label: '1 and 2', from: 1, to: 2 }, { value: 'three', label: '3 and 4', from: 3, to: 4 }, { value: 'five', label: '5 to 7', from: 5, to: 7 }, { value: 'eight', label: '8 or more', from: 8, to: 99 }];
const rating = (cr: string) => { const [a, b] = cr.split('/').map(Number); return b ? a / b : a; };
const SETS = { fight: 'Creatures', story: 'Townspeople and guards', help: 'Companions and demons' };
type SetId = keyof typeof SETS;
const MORE = 20;
export function NewNpc() {
  const [set, setSet] = useState<SetId>('fight'), [group, setGroup] = useState('all'), [range, setRange] = useState('all'), [find, setFind] = useState(''), [level, setLevel] = useState(1), [show, setShow] = useState(MORE);
  const fresh = <T,>(put: (v: T) => void) => (v: T) => { put(v); setShow(MORE); };
  const start = (t?: Statblock) => { const n = blankNpc(t); n.style = lookOf(n); if (!t) n.name = 'New NPC'; save(n); go(t ? `npc/${n.id}` : `npc/${n.id}/edit`, true); if (t) say(`${t.name} is saved. Choose Edit to give it a name of its own.`); };
  const r = RANGES.find((q) => q.value === range)!;
  const from = set === 'fight' ? MONSTERS : set === 'story' ? PEOPLE : companions(level);
  const list = from.filter((t) => (set !== 'fight' || ((group === 'all' || t.group === group) && rating(t.cr) >= r.from && rating(t.cr) <= r.to)) && `${t.name} ${t.role} ${t.type}`.toLowerCase().includes(find.trim().toLowerCase()));
  if (set === 'fight') list.sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <h1>New NPC</h1>
      <p className="lead">An NPC (non-player character) is any person or creature that the Game Master controls. Choose a ready-made one and change it, or start with an empty page.</p>
      <Panel title="Start with an empty page" action={<Btn look="main" onClick={() => start()}>Make an empty NPC</Btn>}><p>The app fills in average numbers. You can change every one of them.</p></Panel>
      <Panel title="Choose a ready-made NPC" k="npc">
        <Pick label="What do you need?" value={set} set={fresh(setSet)} options={(Object.keys(SETS) as SetId[]).map((k) => ({ value: k, label: SETS[k] }))} />
        {set === 'fight' && <>
          <p>These {MONSTERS.length} creatures come from the {MONSTER_BOOK}. They are balanced for fights.</p>
          <Pick label="Kind" value={group} set={fresh(setGroup)} options={[{ value: 'all', label: 'All' }, ...GROUPS.map(([g, id]) => ({ value: g, label: g, pic: <KindIcon id={id} size={34} /> }))]} />
          <Pick label="Challenge rating" k="cr" value={range} set={fresh(setRange)} options={RANGES.map(({ value, label }) => ({ value, label }))} />
          <p className="soft">A group of four characters can usually fight one creature with a challenge rating equal to their level.</p>
        </>}
        {set === 'story' && <p>Use these people for the story, or for a fight in a town. They come from the open rules.</p>}
        {set === 'help' && <><p>Some heroes call an animal, a demon, an elemental or an undead servant. Choose the level of that hero, and the app works out the numbers.</p><Stepper label="Level of the hero" k="level" value={level} set={setLevel} min={1} max={20} by={[1, 5]} /></>}
        <Field label="Find by name" value={find} set={fresh(setFind)} />
        <p className="soft" role="status">{list.length === 1 ? '1 result' : `${list.length} results`}</p>
        <ul className="add-list">{list.slice(0, show).map((t) => <li key={t.name}><KindIcon id={kindOf(t.type).id} look={lookOf(t)} size={56} /><div><b>{t.name}</b><span>{t.role}</span><span className="soft">{t.type}. {t.cr ? `Challenge ${t.cr}. ` : ''}Armour Class {t.ac}. Hit points {t.hp}.{t.page ? ` Page ${t.page}.` : ''}</span></div><Btn look="act" onClick={() => start(t)} aria-label={`Use ${t.name}`}>Use</Btn></li>)}</ul>
        {list.length > show && <Btn onClick={() => setShow(show + MORE)}>Show {Math.min(MORE, list.length - show)} more</Btn>}
        {!list.length && <p>Nothing matches. Try a shorter name, or choose “All” and “Any”.</p>}
      </Panel>
    </>
  );
}

const CRS = Object.keys(XP_BY_CR);
export function NpcEdit({ n }: { n: Npc }) {
  const look = useStore((s) => s.settings);
  const put = (p: Partial<Npc>, tag?: string) => save({ ...n, ...p }, tag);
  const text = (label: string, k: 'name' | 'role' | 'type' | 'faction' | 'speed' | 'senses' | 'languages' | 'resist' | 'immune' | 'vulnerable', hint?: string) => <Field label={label} value={n[k]} set={(v) => put({ [k]: v }, k)} hint={hint} />;
  const setAct = (i: number, p: Partial<NpcAction>) => put({ actions: n.actions.map((a, j) => (j === i ? { ...a, ...p } : a)) }, `act-${i}`);
  const setTrait = (i: number, p: Partial<Npc['traits'][number]>) => put({ traits: n.traits.map((a, j) => (j === i ? { ...a, ...p } : a)) }, `trait-${i}`);
  const [cls, sub] = splitStyle(n.style), known = knownKind(n.type);
  // A new type brings its own border and colours, unless the GM has chosen other ones.
  const setKind = (k: Kind) => put({ type: joinKind(k.name, detailOf(n.type)), ...(!n.style || n.style === kindOf(n.type).look ? { style: k.look } : {}) });
  return (
    <>
      <h1>Edit {n.name || 'NPC'}</h1>
      <p className="lead">Your changes are saved as you go. You need only a name, Armour Class and hit points. Everything else can wait.</p>
      <Panel title="Who is it?">
        <div className="grid two">{text('Name', 'name')}{text('Role', 'role', 'For example: A nervous innkeeper')}{text('Faction', 'faction', 'The group that it belongs to')}</div>
        <Pick label="Size" k="size" value={n.size} set={(size) => put({ size })} options={['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'].map((s) => ({ value: s, label: s }))} />
        <Portrait value={n.portrait} set={(portrait) => put({ portrait })} name={n.name} />
      </Panel>
      <Panel title="Kind of creature" k="creature" tip="Choose the kind. The picture on the sheet follows your choice.">
        <div className="picks kinds" role="group" aria-label="Kind of creature">{KINDS.map((k) => <button key={k.id} type="button" className="pick" aria-pressed={k === known} onClick={() => setKind(k)}><Icon cls={cls} sub={sub} kind={k.id} size={60} /><b>{k.name}</b></button>)}</div>
        <p role="status">{known ? `${known.name}: ${known.text}` : 'No kind is chosen yet. The sheet shows the picture of a humanoid.'}</p>
        <Field label="People, tribe or family" value={detailOf(n.type)} set={(v) => put({ type: joinKind(known?.name ?? '', v) }, 'type')} hint="For example: gnoll, troll or human. You can leave this empty." />
      </Panel>
      <Panel title="Basic numbers" tip="Use the plus and minus buttons. You do not need to type.">
        <Stepper label="Armour Class" k="ac" value={n.ac} set={(ac) => put({ ac }, 'ac')} min={1} max={30} />
        <Stepper label="Hit points" k="hp" value={n.hp} set={(hp) => put({ hp, hpNow: n.hpNow === n.hp ? hp : Math.min(n.hpNow, hp), hpDice: '' }, 'hp')} min={1} max={999} by={[1, 10]} />
        <div className="grid two">{text('Speed', 'speed', 'For example: 30 ft, fly 60 ft')}<Select label="Challenge rating" k="cr" value={n.cr} set={(cr) => put({ cr })} options={[{ value: '', label: 'None' }, ...CRS.map((c) => ({ value: c, label: `${c} (${XP_BY_CR[c]} XP)` }))]} /></div>
      </Panel>
      <Panel title="Abilities and saving throws" k="check" tip="A score of 10 is average. Turn on “Good save” if the NPC is trained to resist danger with this ability.">
        <div className="abil-edit">{ABILITIES.map((a) => { const m = modOf(n.scores[a]), good = n.saves[a] !== undefined; return (
          <div className="abil-row" key={a}><div><b>{ABILITY_NAMES[a]}</b><span className="soft">bonus {signed(m)}</span></div>
            <Stepper hide label={ABILITY_NAMES[a]} value={n.scores[a]} set={(v) => { const diff = modOf(v) - m; put({ scores: { ...n.scores, [a]: v }, saves: good ? { ...n.saves, [a]: n.saves[a]! + diff } : n.saves }, `s-${a}`); }} min={1} max={30} />
            <div className="row tight"><Toggle on={good} k="save" set={(on) => { const { [a]: _old, ...rest } = n.saves; put({ saves: on ? { ...rest, [a]: m + 2 } : rest }); }}><span className="sr">{ABILITY_NAMES[a]}: </span>Good save</Toggle>{good && <Stepper hide label={`${ABILITY_NAMES[a]} save`} value={n.saves[a]!} show={signed(n.saves[a]!)} set={(v) => put({ saves: { ...n.saves, [a]: v } }, `sv-${a}`)} min={-5} max={20} />}</div></div>); })}</div>
      </Panel>
      <Panel title="Skills" k="proficient" tip="Add only the skills in which the NPC is better than usual.">
        {Object.entries(n.skills).map(([k, v]) => <div className="row" key={k}><Stepper label={skillName(k)} value={v} show={signed(v)} set={(s) => put({ skills: { ...n.skills, [k]: s } }, `sk-${k}`)} min={-5} max={20} /><Btn onClick={() => { const { [k]: _old, ...rest } = n.skills; put({ skills: rest }); }} aria-label={`Remove ${skillName(k)}`}>Remove</Btn></div>)}
        <Select label="Add a skill" value="" set={(k) => { const s = SKILLS.find((q) => q.id === k); if (s) put({ skills: { ...n.skills, [k]: modOf(n.scores[s.ability]) + 2 } }); }} options={[{ value: '', label: 'Choose a skill' }, ...SKILLS.filter((s) => n.skills[s.id] === undefined).map((s) => ({ value: s.id, label: s.name }))]} />
      </Panel>
      <Panel title="Actions and attacks" k="action" action={<Btn glyph="add" onClick={() => put({ actions: [...n.actions, { name: 'New attack', kind: 'action', hit: 3, dice: '1d6+1', type: 'slashing', text: 'Melee attack. Reach 5 feet, one target.' }] })}>Add an attack</Btn>}>
        {n.actions.map((a, i) => <Fold key={i} title={<b>{a.name || 'No name yet'}</b>} side={<Btn onClick={() => { put({ actions: n.actions.filter((_, j) => j !== i) }); say(`${a.name} is removed. Choose Undo at the top to get it back.`); }} aria-label={`Remove ${a.name}`}>Remove</Btn>}>
          <Field label="Name" value={a.name} set={(name) => setAct(i, { name })} />
          <Pick label="When is it used?" value={a.kind} set={(kind) => setAct(i, { kind })} options={[{ value: 'action', label: 'Action' }, { value: 'bonus', label: 'Bonus action' }, { value: 'reaction', label: 'Reaction' }, { value: 'special', label: 'Special' }]} />
          <Toggle on={a.hit !== undefined} set={(on) => setAct(i, { hit: on ? 3 : undefined })}>It needs an attack roll</Toggle>
          {a.hit !== undefined && <Stepper label="Attack bonus" value={a.hit} show={signed(a.hit)} set={(hit) => setAct(i, { hit })} min={-5} max={20} />}
          <DiceEdit value={a.dice} set={(dice) => setAct(i, { dice })} />
          {a.dice && <Select label="Damage type" value={(a.type ?? '').toLowerCase()} set={(type) => setAct(i, { type })} options={[{ value: '', label: 'None' }, ...damageTypes.map((t) => ({ value: t.toLowerCase(), label: t }))]} />}
          <Field area label="What it does" value={a.text} set={(t) => setAct(i, { text: t })} />
        </Fold>)}
        {!n.actions.length && <p>This NPC has no actions yet.</p>}
      </Panel>
      <Panel title="Traits" tip="A trait is something that is always true for this NPC, for example “It can see in the dark”." action={<Btn glyph="add" onClick={() => put({ traits: [...n.traits, { name: 'New trait', text: '' }] })}>Add a trait</Btn>}>
        {n.traits.map((t, i) => <Fold key={i} title={<b>{t.name || 'No name yet'}</b>} side={<Btn onClick={() => { put({ traits: n.traits.filter((_, j) => j !== i) }); say(`${t.name} is removed. Choose Undo at the top to get it back.`); }} aria-label={`Remove ${t.name}`}>Remove</Btn>}><Field label="Name" value={t.name} set={(name) => setTrait(i, { name })} /><Field area label="What it does" value={t.text} set={(v) => setTrait(i, { text: v })} /></Fold>)}
        {!n.traits.length && <p>This NPC has no traits yet.</p>}
      </Panel>
      <Panel title="More details"><div className="grid two">{text('Senses', 'senses', 'For example: Darkvision 60 ft')}{text('Languages', 'languages')}{text('Half damage from', 'resist')}{text('No damage from', 'immune')}{text('Double damage from', 'vulnerable')}</div></Panel>
      <Panel title="Look of the sheet" tip="Choose the border and colours. The picture stays the same, because it shows the kind of creature.">
        <div className="picks small" role="group" aria-label="Style">{CLASSES.map((c) => <button key={c.id} type="button" className={`pick cls-${c.id}`} style={themeFor(c.id, undefined, look).style} aria-pressed={cls === c.id} onClick={() => put({ style: c.id })}><Icon cls={c.id} kind={kindOf(n.type).id} size={40} /><b>{c.name}</b></button>)}</div>
        {cls && <Select label="Variation" value={n.style} set={(style) => put({ style })} options={[{ value: cls, label: 'Plain' }, ...(CLASSES.find((c) => c.id === cls)?.subclasses ?? []).map((s) => ({ value: `${cls}/${s.id}`, label: s.name }))]} />}
      </Panel>
      <Foot><p>Your changes are saved.</p><Btn look="main" onClick={() => go(`npc/${n.id}`)}>Open the sheet</Btn></Foot>
    </>
  );
}
function DiceEdit({ value, set }: { value?: string; set: (d?: string) => void }) {
  const m = value?.match(/^(\d*)d(\d+)([+-]\d+)?$/);
  const n = Number(m?.[1] || 1), s = m?.[2] ?? '6', b = Number(m?.[3] ?? 0);
  const make = (n1: number, s1: string, b1: number) => set(`${n1}d${s1}${b1 ? (b1 > 0 ? `+${b1}` : b1) : ''}`);
  return (
    <div {...x('dice')}><Toggle on={!!value} set={(on) => set(on ? '1d6' : undefined)}>It rolls dice for damage or healing</Toggle>
      {value && !m && <p>It always deals {value}. Choose the dice below to change this.</p>}
      {value && <div className="grid three"><Stepper label="Number of dice" value={n} set={(v) => make(v, s, b)} min={1} max={30} /><Select label="Size of the dice" value={s} set={(v) => make(n, v, b)} options={['4', '6', '8', '10', '12', '20'].map((v) => ({ value: v, label: `d${v}` }))} /><Stepper label="Add to the total" value={b} show={signed(b)} set={(v) => make(n, s, v)} min={-10} max={50} /></div>}</div>
  );
}
