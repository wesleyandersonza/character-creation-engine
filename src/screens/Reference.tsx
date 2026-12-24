import { useDeferredValue, useMemo, useState, type ReactNode } from 'react';
import { BOOK } from '../rules/source';
import { go } from '../app/route';
import { useStore } from '../app/store';
import { BACKGROUNDS } from '../rules/backgrounds';
import { CLASSES } from '../rules/classes';
import { ARMOR, GEAR, PROPERTIES, WEAPONS } from '../rules/equipment';
import { signed } from '../rules/engine';
import { FEATS } from '../rules/feats';
import { CONDITIONS, GLOSSARY } from '../rules/glossary';
import { GUIDES, RULE_GROUPS } from '../rules/guide';
import { lookup, lookupList, TOPICS, type Found, type TopicId } from '../rules/lookup';
import { RACES, raiseText, type Race, type Raise } from '../rules/races';
import { ABILITY_NAMES, SKILLS, skillName } from '../rules/skills';
import { SPELL_LISTS, SPELLS } from '../rules/spells';
import { ABILITIES, type Ability, type Choice, type ClassDef, type Feature } from '../rules/types';
import { ThemeContext, themeFor } from '../theme';
import { openExplanation, Rich } from '../ui/explain';
import { Btn, Fold, Glyph, Icon, KindTag, Panel, Select } from '../ui/kit';
import { PropTags } from './Gear';
import { Banner } from './Sheet';
import { SpellDetails } from './Spells';

const list = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
const Facts = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="facts">{rows.filter(([, v]) => v).map(([t, v]) => <div key={t}><dt>{t}</dt><dd>{v}</dd></div>)}</dl>;
const Page = ({ n, from = BOOK }: { n?: number; from?: string }) => (n ? <p className="soft">{from}, page {n}</p> : null);
const See = ({ keys }: { keys: string[] }) => (keys.length ? <div className="row">{keys.filter((k) => GLOSSARY[k]).map((k) => <Btn key={k} onClick={() => openExplanation(k)}>{GLOSSARY[k].title}</Btn>)}</div> : null);

/** The text for one thing. It is the same in a topic and in the search results. */
function Body({ f }: { f: Found }) {
  const text = f.text && <p><Rich text={f.text} /></p>;
  switch (f.kind) {
    case 'guide': { const g = GUIDES.find((q) => q.id === f.id)!; return <>{text}{g.steps && <ol className="steps-list">{g.steps.map((s) => <li key={s}>{s}</li>)}</ol>}{g.end && <p>{g.end}</p>}{g.see.length > 0 && <><p><b>Words that help here</b></p><See keys={g.see} /></>}</>; }
    case 'term': { const t = GLOSSARY[f.id]; return <>{text}{t.how && <p>{t.how}</p>}{t.see && <See keys={t.see} />}</>; }
    case 'weapon': {
      const w = WEAPONS.find((q) => q.id === f.id)!;
      return <><Facts rows={[['Damage', w.dice ? `${w.dice} ${w.type.toLowerCase()}` : 'None'], ['With two hands', w.versatile && `${w.versatile} ${w.type.toLowerCase()}`], ['Range', w.range ? `${w.range[0]} ft, or ${w.range[1]} ft with disadvantage` : w.props.includes('Reach') ? '10 ft' : '5 ft'], ['Kind', w.group === 'Firearm' ? 'Firearm' : `${w.group} weapon`], ['Shots before you reload', w.reload], ['Misfire number', w.misfire], ['Price', w.cost], ['Weight', `${w.weight} lb`]]} />{w.props.length > 0 && <p className="tags"><PropTags props={w.props} /></p>}{text}<Page n={w.page} /></>;
    }
    case 'armor': {
      const a = ARMOR.find((q) => q.id === f.id)!;
      return <><Facts rows={[['Armour Class', a.type === 'Shield' ? `+${a.base}` : a.type === 'Light' ? `${a.base} + Dexterity modifier` : a.type === 'Medium' ? `${a.base} + Dexterity modifier (2 at most)` : `${a.base}`], ['Strength needed', a.str], ['Stealth', a.stealth && 'Disadvantage'], ['Price', a.cost], ['Weight', `${a.weight} lb`]]} />{text}<Page n={a.page} /></>;
    }
    case 'gear': { const g = GEAR.find((q) => q.id === f.id)!; return <>{text}{g.contains && <p>It contains: {list(g.contains)}.</p>}<Facts rows={[['Price', g.cost], ['Weight', g.weight ? `${g.weight} lb` : 'Almost nothing']]} /></>; }
    case 'spell': return <SpellDetails s={SPELLS.find((q) => q.id === f.id)!} />;
    case 'background': { const b = BACKGROUNDS.find((q) => q.id === f.id)!; return <>{text}<Facts rows={[['Skills', b.skills.length ? list(b.skills.map(skillName)) : 'Any two'], ['Tools', list(b.tools)], ['Extra languages', b.languages], ['Money', `${b.gold} gp`]]} /><p><b>{b.feature.name}.</b> {b.feature.text}</p><p>Equipment: {list(b.gear)}.</p><p className="soft">{b.source}{b.page && b.source === 'Heroes Handbook' ? `, page ${b.page}` : ''}</p></>; }
    case 'feat': { const t = FEATS.find((q) => q.id === f.id)!; return <>{t.needs && <p>You need: {t.needs}.</p>}{text}<p className="soft">{t.source}{t.page ? `, page ${t.page}` : ''}</p></>; }
    default: return <>{text}{f.path && <Btn onClick={() => go(f.path!)}>{f.kind === 'class' || f.kind === 'race' ? `Read more about the ${f.title.toLowerCase()}` : `Open the page of this ${f.topic === 'races' ? 'race' : 'class'}`}</Btn>}</>;
  }
}
const Entry = ({ f, open }: { f: Found; open?: boolean }) => <Fold open={open} title={<span className="fold-title"><b>{f.title}</b><span className="tag">{f.tag}</span></span>}><Body f={f} /></Fold>;
function Long({ items, step = 40 }: { items: Found[]; step?: number }) {
  const [n, setN] = useState(step);
  return <>{items.slice(0, n).map((f) => <Entry key={f.topic + f.kind + f.id} f={f} />)}{items.length > n && <Btn onClick={() => setN(n + step)}>Show more ({items.length - n} left)</Btn>}</>;
}

// ---- One class or one race ----
const Themed = ({ cls, sub, children }: { cls: string; sub?: string; children: ReactNode }) => {
  const theme = themeFor(cls, sub, useStore((s) => s.settings));
  return <ThemeContext.Provider value={theme}><div className={`styled themed cls-${cls}`} style={theme.style}>{children}</div></ThemeContext.Provider>;
};
const Features = ({ rows }: { rows: Feature[] }) => <>{rows.map((q, i) => <Fold key={q.name + i} title={<span className="fold-title"><b>{q.name}</b><KindTag kind={q.kind} /><span className="tag">Level {q.level}</span>{q.cost && <span className="tag">{q.cost}</span>}</span>}><p><Rich text={q.text} /></p><Page n={q.page} /></Fold>)}</>;
const Options = ({ c }: { c: Choice }) => <Fold title={<b>{c.name}</b>}><p>{c.help}</p>{c.options.map((o) => <p key={o.name}><b>{o.name}{o.minLevel ? ` (level ${o.minLevel})` : ''}.</b> <Rich text={o.text} /></p>)}<Page n={c.page} /></Fold>;
function ClassPage({ c }: { c: ClassDef }) {
  return (
    <Themed cls={c.id}>
      <Banner cls={c.id} name={c.name} lines={[c.blurb]}>{SPELL_LISTS[c.id] && <Btn glyph="spells" onClick={() => go(`reference/spells/${c.id}`)}>Spells of this class</Btn>}</Banner>
      <Panel title="At a glance"><p>{c.playstyle}</p>
        <Facts rows={[['Most useful abilities', list(c.quick.slice(0, 2).map((a) => ABILITY_NAMES[a]))], ['Hit Die', `d${c.hitDie}`], ['Saving throws', list(c.saves.map((a) => ABILITY_NAMES[a]))], ['Armour', list(c.armor) || 'None'], ['Weapons', list(c.weapons)], ['Tools', list(c.tools)], ['Magic uses', c.casting ? ABILITY_NAMES[c.casting.ability] : ''], ['Ability score improvements', c.asi.length > 0 && `Levels ${list(c.asi.map(String))}`]]} />
        <p>Choose {c.skills.choose} skills from {list(c.skills.from.map(skillName))}.</p><Page n={c.page} /></Panel>
      {(c.resources.length > 0 || c.choices.length > 0) && <Panel title="Powers and choices">{c.resources.map((r) => <p key={r.id}><b>{r.name}.</b> <Rich text={r.text} /></p>)}{c.choices.map((q) => <Options key={q.id} c={q} />)}</Panel>}
      <Panel title="Features" tip="Every member of this class gets these. Choose a name to read about it."><Features rows={c.features} /></Panel>
      <Panel title={`${c.subclassWord} choices`} tip={`You choose one of these at level ${c.subclassLevel}.`}>
        {c.subclasses.map((s) => <Fold key={s.id} title={<span className="fold-title"><Icon cls={c.id} sub={s.id} size={40} /><b>{s.name}</b></span>}><p>{s.blurb}</p>{s.resources?.map((r) => <p key={r.id}><b>{r.name}.</b> <Rich text={r.text} /></p>)}<Features rows={s.features} />{s.choices?.map((q) => <Options key={q.id} c={q} />)}<Page n={s.page} /></Fold>)}
      </Panel>
    </Themed>
  );
}
const increases = (l: { ability: Partial<Record<Ability, number>>; abilityChoice?: Raise[] }) => [...ABILITIES.filter((a) => l.ability[a]).map((a) => `${ABILITY_NAMES[a]} ${signed(l.ability[a]!)}`), ...(l.abilityChoice ?? []).map(raiseText)].join(', ');
function RacePage({ r }: { r: Race }) {
  const traits = (rows: Feature[]) => rows.map((t, i) => <p key={t.name + i}><b>{t.name}.</b> <Rich text={t.text} /></p>);
  return (
    <>
      <Panel title="At a glance"><p>{r.blurb}</p><Facts rows={[['Ability scores', increases(r)], ['Side', r.faction], ['Size', r.size], ['Speed', `${r.speed} ft`], ['Languages', list([...r.languages, ...(r.extraLanguages ? [`${r.extraLanguages} more`] : [])])], ['Natural attack', list((r.attacks ?? []).map((a) => `${a.name} (${a.dice} ${a.type.toLowerCase()})`))]]} />{r.skillChoice && <p>You are proficient in {r.skillChoice.count === 1 ? 'one skill' : `${r.skillChoice.count} skills`} of your choice{r.skillChoice.from.length < SKILLS.length ? `: ${list(r.skillChoice.from.map(skillName))}` : ''}.</p>}<Page n={r.page} /></Panel>
      {r.traits.length > 0 && <Panel title="Traits">{traits(r.traits)}</Panel>}
      {r.subraces.length > 0 && <Panel title="Subraces" tip="You choose one of these.">{r.subraces.map((s) => <Fold key={s.id} title={<b>{s.name}</b>} open={r.subraces.length < 3}><p>{s.blurb}</p>{increases(s) && <p><b>Ability scores.</b> {increases(s)}</p>}{traits(s.traits)}<Page n={s.page} /></Fold>)}</Panel>}
      <Panel title="Names"><p>{list(r.names)}.</p></Panel>
    </>
  );
}

// ---- The topics ----
const of = (topic: TopicId, kind: string, keep: (f: Found) => boolean = () => true) => lookupList().filter((f) => f.topic === topic && f.kind === kind && keep(f));
function SpellTopic({ start }: { start?: string }) {
  const lists = CLASSES.filter((c) => SPELL_LISTS[c.id]);
  const [cls, setCls] = useState(lists.some((c) => c.id === start) ? start! : ''), [level, setLevel] = useState('');
  const items = useMemo(() => { const only = cls ? new Set(SPELL_LISTS[cls]) : null; const ids = new Set(SPELLS.filter((s) => (!only || only.has(s.id)) && (level === '' || s.level === Number(level))).map((s) => s.id)); return of('spells', 'spell', (f) => ids.has(f.id)); }, [cls, level]);
  return <Panel title="Spells"><div className="grid two"><Select label="Class" value={cls} set={setCls} options={[{ value: '', label: 'All classes' }, ...lists.map((c) => ({ value: c.id, label: c.name }))]} /><Select label="Level" value={level} set={setLevel} options={[{ value: '', label: 'All levels' }, ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ value: String(n), label: n ? `Level ${n}` : 'Cantrips' }))]} /></div><p className="soft" role="status">{items.length} spells</p><Long key={cls + level} items={items} /></Panel>;
}
function ClassTopic() {
  const look = useStore((s) => s.settings);
  return <div className="picks">{CLASSES.map((c) => <button key={c.id} type="button" className={`pick cls-${c.id}`} style={themeFor(c.id, undefined, look).style} onClick={() => go(`reference/classes/${c.id}`)}><Icon cls={c.id} size={56} /><b>{c.name}</b><span>{c.blurb}</span></button>)}</div>;
}
function Topic({ id, item }: { id: TopicId; item?: string }) {
  switch (id) {
    case 'play': return <Panel title="Guides" tip="Choose a question to read a short answer.">{of('play', 'guide').map((f, i) => <Entry key={f.id} f={f} open={f.id === item || (!item && i === 0)} />)}</Panel>;
    case 'rules': return <>{RULE_GROUPS.map((g) => <Panel key={g.title} title={g.title}>{of('rules', 'term', (f) => g.keys.includes(f.id)).map((f) => <Entry key={f.id} f={f} />)}</Panel>)}</>;
    case 'classes': return <ClassTopic />;
    case 'races': return <>{(['Alliance', 'Horde', 'Independent'] as const).map((side) => <Panel key={side} title={side}><div className="picks small">{RACES.filter((r) => r.faction === side).map((r) => <button key={r.id} type="button" className="pick" onClick={() => go(`reference/races/${r.id}`)}><b>{r.name}</b><span>{r.blurb}</span></button>)}</div></Panel>)}</>;
    case 'conditions': return <Panel title="Conditions" tip="The GM tells you when you have one of these, and when it ends.">{CONDITIONS.map((c) => <p key={c.id}><b>{c.name}.</b> <Rich text={c.text} /></p>)}<p><b>Exhaustion.</b> <Rich text={GLOSSARY.exhaustion.what} /></p></Panel>;
    case 'skills': return <>{ABILITIES.map((a) => { const f = of('skills', 'ability', (q) => q.id === a)[0], under = SKILLS.filter((s) => s.ability === a); return <Panel key={a} title={f.title}><p>{f.text}</p>{under.length > 0 && <><h3>Skills that use {f.title}</h3>{under.map((s) => <p key={s.id}><b>{s.name}.</b> {s.text}</p>)}</>}</Panel>; })}</>;
    case 'items': return <>
      {(['Simple', 'Martial', 'Racial', 'Exotic', 'Firearm'] as const).map((g) => <Panel key={g} title={g === 'Firearm' ? 'Firearms' : `${g} weapons`}>{of('items', 'weapon', (f) => WEAPONS.find((w) => w.id === f.id)!.group === g).map((f) => <Entry key={f.id} f={f} />)}</Panel>)}
      <Panel title="Armour and shields">{of('items', 'armor').map((f) => <Entry key={f.id} f={f} />)}</Panel>
      <Panel title="Weapon properties">{Object.entries(PROPERTIES).map(([k, t]) => <p key={k}><b>{k}.</b> {t}</p>)}</Panel>
      <Panel title="Equipment"><Long items={of('items', 'gear')} /></Panel></>;
    case 'spells': return <SpellTopic key={item} start={item} />;
    case 'backgrounds': return <Panel title="Backgrounds">{of('backgrounds', 'background').map((f) => <Entry key={f.id} f={f} />)}</Panel>;
    case 'feats': return <Panel title="Feats" tip="Ask your GM if you may use feats.">{of('feats', 'feat').map((f) => <Entry key={f.id} f={f} />)}</Panel>;
  }
}

export const TopicButtons = () => <div className="topics">{TOPICS.map((t) => <button key={t.id} type="button" className="topic" onClick={() => go(`reference/${t.id}`)}><Glyph name={t.glyph} /><b>{t.name}</b> <span>{t.text}</span></button>)}</div>;

export function Reference({ topic, item }: { topic?: string; item?: string }) {
  const t = TOPICS.find((q) => q.id === topic);
  const [query, setQuery] = useState(''), wanted = useDeferredValue(query);
  const found = useMemo(() => (wanted.trim().length > 1 ? lookup(wanted, t?.id) : null), [wanted, t?.id]);
  const cls = t?.id === 'classes' ? CLASSES.find((c) => c.id === item) : undefined, race = t?.id === 'races' ? RACES.find((r) => r.id === item) : undefined;
  const one = cls ?? race;
  return (
    <div className="reference">
      {t && <div className="row"><Btn glyph="book" onClick={() => go('reference')}>All topics</Btn>{one && <Btn onClick={() => go(`reference/${t.id}`)}>All {t.name.toLowerCase()}</Btn>}</div>}
      {!cls && <h1>{race?.name ?? t?.name ?? 'Quick reference'}</h1>}
      {!t && <p className="lead">Look something up while you play. Search for a word, or choose a topic.</p>}
      {!one && <div className="field search"><label htmlFor="lookup">{t ? `Search in ${t.name.toLowerCase()}` : 'Search everything'}</label><div className="search-row"><input id="lookup" type="search" value={query} autoComplete="off" onChange={(e) => setQuery(e.target.value)} />{query && <Btn onClick={() => setQuery('')}>Clear</Btn>}</div></div>}
      {found && !one ? (
        <section aria-label="Search results"><p role="status" className="found">{found.length === 0 ? 'Nothing matches. Try a shorter word, or one word only.' : found.length === 1 ? 'The app found 1 thing.' : `The app found ${found.length} things.`}</p><Long key={wanted} items={found} step={25} /></section>
      ) : cls ? <ClassPage c={cls} /> : race ? <RacePage r={race} /> : t ? <Topic id={t.id} item={item} /> : <TopicButtons />}
    </div>
  );
}
