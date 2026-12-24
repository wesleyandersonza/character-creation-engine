import { useMemo, type ReactNode } from 'react';
import { go } from '../app/route';
import { save } from '../app/store';
import { addItem, pointsSpent, POINT_COST, STANDARD, type AsiPick, type Character } from '../rules/character';
import { CLASSES, getClass } from '../rules/classes';
import { getRace, getSubrace, RACES } from '../rules/races';
import { BACKGROUNDS, getBackground } from '../rules/backgrounds';
import { FEATS, getFeat } from '../rules/feats';
import { SKILLS, skillName, ABILITY_NAMES, ABILITY_TEXT } from '../rules/skills';
import { ABILITIES, type Ability } from '../rules/types';
import { allLanguages, derive, languageChoices, signed, type Derived } from '../rules/engine';
import { fillChoices, fillImprovements, fillRaceBonus, fillSkills, finishFor, pickSpells, startingItems, suggestedScores } from '../rules/quick';
import { Btn, Field, Panel, Pick, say, Select, Stepper, Toggle } from '../ui/kit';
import { Rich, x } from '../ui/explain';
import { ClassPicker, SubclassPicker } from './pickers';
import { SpellChooser, spellTodo } from './Spells';
import { Gear } from './Gear';
import { Story } from './Story';

export type Edit = (next: Partial<Character> | ((c: Character) => Character), tag?: string) => void;
export const editor = (c: Character): Edit => (next, tag) => save(typeof next === 'function' ? next(c) : { ...c, ...next }, tag);
interface StepProps { c: Character; d: Derived; edit: Edit }

/** What is still missing, in plain words, by step. */
export function todo(c: Character, d: Derived): { step: string; text: string }[] {
  const out: { step: string; text: string }[] = [];
  const add = (step: string, text: string) => out.push({ step, text });
  const race = getRace(c.race), sub = getSubrace(race, c.subrace);
  if (race.subraces.length && !sub) add('race', `Choose a subrace for your ${race.name.toLowerCase()}.`);
  const slots = [...(race.abilityChoice ?? []), ...(sub?.abilityChoice ?? [])].length;
  if (c.raceBonus.slice(0, slots).filter(Boolean).length < slots) add('race', 'Choose which abilities your race raises.');
  const rs = (race.skillChoice?.count ?? 0) + (sub?.skillChoice?.count ?? 0);
  if (c.raceSkills.length < rs) add('race', `Choose ${rs - c.raceSkills.length} more skill${rs - c.raceSkills.length > 1 ? 's' : ''} from your race.`);
  for (const e of c.classes) if (e.level >= getClass(e.id).subclassLevel && !e.sub) add('class', `Choose a ${getClass(e.id).subclassWord.toLowerCase()} for your ${getClass(e.id).name.toLowerCase()}.`);
  const need = getClass(c.classes[0].id).skills.choose - c.classSkills.length;
  if (need > 0) add('skills', `Choose ${need} more skill${need > 1 ? 's' : ''} from your class.`);
  if (c.background === 'custom' && c.backgroundSkills.length < 2) add('skills', 'Choose two skills for your custom background.');
  for (const a of d.asiLevels) { const p = c.asi[a.key]; if (!p || (p.kind === 'asi' ? !p.a || !p.b : !p.feat || (getFeat(p.feat)?.ability && !p.featAbility))) add('options', `Finish your ability score improvement for ${a.name.toLowerCase()} level ${a.level}.`); }
  for (const o of d.choices) if (o.picked.length < o.count) add('options', `Choose ${o.count - o.picked.length} more ${o.choice.noun}${o.count - o.picked.length > 1 ? 's' : ''} (${o.choice.name}).`);
  for (const t of spellTodo(c, d)) add('spells', t);
  if (!c.items.length) add('gear', 'Take the starting equipment, or add your own.');
  if (!c.name.trim()) add('story', 'Give your character a name.');
  return out;
}

function RaceStep({ c, edit }: StepProps) {
  const race = getRace(c.race), sub = getSubrace(race, c.subrace);
  const slots = [...(race.abilityChoice ?? []), ...(sub?.abilityChoice ?? [])];
  const from = [...new Set([...(race.skillChoice?.from ?? []), ...(sub?.skillChoice?.from ?? [])])];
  const count = (race.skillChoice?.count ?? 0) + (sub?.skillChoice?.count ?? 0);
  const bonus = (o: Partial<Record<Ability, number>>) => ABILITIES.filter((a) => o[a]).map((a) => `${ABILITY_NAMES[a]} +${o[a]}`).join(', ');
  return (
    <>
      <Panel title="Race" k="race" tip="Your race gives you bonuses to your abilities, a speed and some special traits. Read the short description, then choose one.">
        {(['Alliance', 'Horde', 'Independent'] as const).map((f) => (
          <div key={f}><h3>{f === 'Independent' ? 'Either faction' : `The ${f}`}</h3><div className="picks small" role="group" aria-label={f}>{RACES.filter((r) => r.faction === f).map((r) => (
            <button key={r.id} type="button" className="pick" aria-pressed={r.id === c.race} onClick={() => edit({ race: r.id, subrace: r.subraces[0]?.id, raceBonus: [], raceSkills: [], faction: r.faction === 'Independent' ? c.faction : r.faction })}
              {...x(`race:${r.id}`, { title: r.name, what: r.blurb, how: `${bonus(r.ability)}${bonus(r.ability) && r.abilityChoice ? ', and ' : ''}${r.abilityChoice ? `${r.abilityChoice.map((n) => `+${n}`).join(' and ')} to abilities that you choose` : ''}. Speed ${r.speed} feet.`, page: r.page })}><b>{r.name}</b><span>{r.blurb}</span></button>
          ))}</div></div>
        ))}
      </Panel>
      {race.subraces.length > 0 && (
        <Panel title="Subrace" tip={`There is more than one kind of ${race.name.toLowerCase()}. Choose one.`}>
          <div className="picks small" role="group" aria-label="Subrace">{race.subraces.map((s) => <button key={s.id} type="button" className="pick" aria-pressed={s.id === c.subrace} onClick={() => edit({ subrace: s.id, raceBonus: [], raceSkills: [] })} {...x(`subrace:${s.id}`, { title: s.name, what: s.blurb, how: bonus(s.ability) || undefined, page: s.page })}><b>{s.name}</b><span>{s.blurb}</span></button>)}</div>
        </Panel>
      )}
      {(slots.length > 0 || count > 0) && (
        <Panel title="Choices from your race" action={<Btn onClick={() => edit((v) => fillRaceBonus(count ? fillSkills(v) : v))}>Choose for me</Btn>}>
          {slots.map((n, i) => <Select key={i} label={`Raise one ability by ${n}`} value={c.raceBonus[i] ?? ''} set={(v) => edit({ raceBonus: slots.map((_, j) => (j === i ? (v as Ability) : c.raceBonus[j] ?? '')) })}
            options={[{ value: '', label: 'Choose an ability' }, ...ABILITIES.filter((a) => a === c.raceBonus[i] || !c.raceBonus.includes(a)).map((a) => ({ value: a, label: ABILITY_NAMES[a] }))]} />)}
          {count > 0 && <SkillPick label={`Choose ${count} skill${count > 1 ? 's' : ''}`} from={from} count={count} value={c.raceSkills} set={(v) => edit({ raceSkills: v })} taken={[...c.classSkills, ...getBackground(c.background).skills]} />}
        </Panel>
      )}
      <Panel title="What your race gives you">
        <ul className="plain-list">{[...race.traits, ...(sub?.traits ?? [])].map((t) => <li key={t.name}><b>{t.name}{t.level > 1 ? ` (level ${t.level})` : ''}.</b> <Rich text={t.text} /></li>)}</ul>
        <p className="soft">Size: {race.size}. Speed: {race.speed} feet. Languages: {[...race.languages, ...(sub?.languages ?? [])].join(', ')}. Heroes Handbook, page {race.page}.</p>
      </Panel>
    </>
  );
}

function SkillPick({ label, from, count, value, set, taken = [] }: { label: string; from: string[]; count: number; value: string[]; set: (v: string[]) => void; taken?: string[] }) {
  const left = count - value.length;
  return (
    <div className="field" role="group" aria-label={label}>
      <span className="label">{label}. {left > 0 ? `${left} left to choose.` : 'All chosen.'}</span>
      <div className="row">{SKILLS.filter((s) => from.includes(s.id)).map((s) => {
        const on = value.includes(s.id), got = !on && taken.includes(s.id);
        return <Toggle key={s.id} on={on} disabled={!on && (left <= 0 || got)} set={(v) => set(v ? [...value, s.id] : value.filter((k) => k !== s.id))} k={`skillinfo:${s.id}`}>{s.name}{got ? ' (you already have it)' : ''}</Toggle>;
      })}</div>
    </div>
  );
}

function ClassStep({ c, d, edit }: StepProps) {
  const room = 20 - d.level;
  const setAt = (i: number, patch: Partial<Character['classes'][number]>) => edit({ classes: c.classes.map((e, j) => (j === i ? { ...e, ...patch } : e)) });
  return (
    <>
      {c.classes.map((e, i) => {
        const def = getClass(e.id);
        return (
          <Panel key={e.id} title={c.classes.length > 1 ? `${def.name}${i ? '' : ' (your first class)'}` : 'Class and level'} k="class" tip={i ? undefined : 'Your class decides what you can do. Your level decides how strong you are.'}
            action={c.classes.length > 1 ? <Btn onClick={() => edit({ classes: c.classes.filter((x2) => x2 !== e), spells: c.spells.filter((s) => s.cls !== e.id) })}>Remove {def.name}</Btn> : undefined}>
            <Stepper label={`${def.name} level`} value={e.level} set={(n) => setAt(i, { level: n })} min={1} max={Math.min(def.maxLevel, e.level + Math.max(0, room))} by={[1, 5]} k="level" />
            <p>{def.blurb} {def.playstyle}</p>
            {e.level >= def.subclassLevel ? <><h3 {...x('subclass')}>{def.subclassWord}</h3><SubclassPicker cls={e.id} value={e.sub} set={(id) => setAt(i, { sub: id })} /></> : <p className="soft">You choose a {def.subclassWord.toLowerCase()} at level {def.subclassLevel}.</p>}
          </Panel>
        );
      })}
      <Panel title={c.classes.length > 1 ? 'Change your first class' : 'Change your class'} tip="If you choose another class here, the app removes the spells of the old class and suggests new ability scores.">
        <ClassPicker value={c.classes[0].id} exclude={c.classes.slice(1).map((e) => e.id)} set={(id) => {
          if (id === c.classes[0].id) return;
          const def = getClass(id), old = c.classes[0].id;
          edit({ classes: [{ id, level: Math.min(def.maxLevel, c.classes[0].level) }, ...c.classes.slice(1)], spells: c.spells.filter((s) => s.cls !== old), classSkills: [], asi: Object.fromEntries(Object.entries(c.asi).filter(([k]) => !k.startsWith(`${old}:`))), ...(c.method === 'array' ? { base: suggestedScores(id) } : {}) });
          say(`Your class is now ${def.name}.`);
        }} />
      </Panel>
      <Panel title="Add another class" k="multiclass" tip="This is an advanced choice. Most characters for a one-shot game have one class.">
        {room < 1 ? <p>Your character already has 20 levels.</p> : (
          <div className="row">{CLASSES.filter((k) => !c.classes.some((e) => e.id === k.id)).map((k) => <Btn key={k.id} glyph="add" onClick={() => { edit({ classes: [...c.classes, { id: k.id, level: 1 }] }); say(`You added one level of ${k.name}.`); }} {...x(`multi:${k.id}`, { title: `Add ${k.name}`, what: `${k.blurb} To add this class, the rules ask for ${k.requires.text}.`, how: 'The sheet warns you if a requirement is missing, but it does not stop you.', page: k.page })}>{k.name}</Btn>)}</div>
        )}
      </Panel>
    </>
  );
}

function AbilityStep({ c, d, edit }: StepProps) {
  const spent = pointsSpent(c.base), order = getClass(c.classes[0].id).quick;
  const swap = (a: Ability, v: number) => { const other = ABILITIES.find((b) => b !== a && c.base[b] === v); edit({ base: { ...c.base, [a]: v, ...(other ? { [other]: c.base[a] } : {}) } }); };
  const isArray = [...ABILITIES.map((a) => c.base[a])].sort((a, b) => b - a).join() === STANDARD.join();
  return (
    <Panel title="Ability scores" tip={`Your six abilities show what your character is good at. The most important for a ${getClass(c.classes[0].id).name.toLowerCase()} are ${ABILITY_NAMES[order[0]]} and ${ABILITY_NAMES[order[1]]}.`}
      action={<Btn onClick={() => edit({ base: suggestedScores(c.classes[0].id), method: 'array' })}>Choose for me</Btn>}>
      <Pick label="How do you want to set the scores?" value={c.method} set={(m) => edit({ method: m, ...(m === 'array' && !isArray ? { base: suggestedScores(c.classes[0].id) } : {}), ...(m === 'buy' ? { base: Object.fromEntries(ABILITIES.map((a) => [a, Math.min(15, Math.max(8, c.base[a]))])) as Record<Ability, number> } : {}) })}
        options={[{ value: 'array', label: 'Fixed set of numbers' }, { value: 'buy', label: 'Spend points' }, { value: 'manual', label: 'My own numbers' }]} />
      {c.method === 'array' && <p {...x('standard-array')}>Place the numbers 15, 14, 13, 12, 10 and 8. When you choose a number that is already in use, the two abilities change places.</p>}
      {c.method === 'buy' && <p {...x('point-buy')} role="status">You have used <b>{spent} of 27 points</b>. {spent > 27 ? 'That is too many. Lower one of the scores.' : spent < 27 ? `You can still spend ${27 - spent}.` : 'All points are spent.'}</p>}
      {c.method === 'manual' && <p>Use this when you rolled dice, or when your GM gave you numbers.</p>}
      <div className="abil-edit">
        {ABILITIES.map((a) => {
          const s = d.scores[a];
          return (
            <div className="abil-row" key={a}>
              <div {...x(`ability:${a}`, { title: ABILITY_NAMES[a], what: ABILITY_TEXT[a], see: ['modifier', 'check'] })}><b>{ABILITY_NAMES[a]}</b><span className="soft">{ABILITY_TEXT[a].split('. ')[0]}.</span></div>
              {c.method === 'array'
                ? <Select hide label={`${ABILITY_NAMES[a]} starting score`} value={String(c.base[a])} set={(v) => swap(a, Number(v))} options={STANDARD.map((n) => ({ value: String(n), label: String(n) }))} />
                : <Stepper hide label={ABILITY_NAMES[a]} value={c.base[a]} set={(n) => edit({ base: { ...c.base, [a]: n } }, `base-${a}`)} min={c.method === 'buy' ? 8 : 1} max={c.method === 'buy' ? (spent + (POINT_COST[c.base[a] + 1] ?? 99) - POINT_COST[c.base[a]] > 27 ? c.base[a] : 15) : 30} />}
              <div className="abil-total" {...x(`score:${a}`, { title: `${ABILITY_NAMES[a]} score`, what: ABILITY_TEXT[a], parts: s.parts, total: s.worked, see: ['modifier'] })}><b>{s.value}</b><span>bonus {signed(d.mod[a])}</span></div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function SkillStep({ c, d, edit }: StepProps) {
  const def = getClass(c.classes[0].id), bg = getBackground(c.background);
  const traitSkills = [...getRace(c.race).traits, ...(getSubrace(getRace(c.race), c.subrace)?.traits ?? [])].flatMap((t) => t.fx?.skills ?? []);
  const doubles = c.classes.some((e) => e.id === 'rogue') || Object.values(d.skills).some((s) => s.auto === 2);
  const lang = languageChoices(c), have = c.extraLanguages.split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
  return (
    <>
      <Panel title="Background" k="background" tip="Your background is what you did before your adventures began. It gives you two skills and some equipment.">
        <Select label="Background" value={c.background} set={(v) => edit({ background: v, backgroundSkills: [] })} options={BACKGROUNDS.map((b) => ({ value: b.id, label: b.name, group: b.source === 'Heroes Handbook' ? 'Heroes Handbook' : 'Made for this app' }))} />
        <p>{bg.blurb}</p>
        <p><b>{bg.feature.name}.</b> <Rich text={bg.feature.text} /></p>
        {bg.id === 'custom' ? <SkillPick label="Choose two skills" from={SKILLS.map((s) => s.id)} count={2} value={c.backgroundSkills} set={(v) => edit({ backgroundSkills: v })} taken={[...c.classSkills, ...c.raceSkills, ...traitSkills]} /> : <p>Skills: <b>{bg.skills.map(skillName).join(' and ')}</b>.{bg.tools.length ? ` Tools: ${bg.tools.join(', ')}.` : ''}</p>}
        <p className="soft">{bg.source}{bg.page ? `, page ${bg.page}` : ''}</p>
      </Panel>
      <Panel title={`Skills from your class`} k="proficient" tip={`A ${def.name.toLowerCase()} is trained in ${def.skills.choose} of these skills.`} action={<Btn onClick={() => edit(fillSkills)}>Choose for me</Btn>}>
        <SkillPick label={`Choose ${def.skills.choose} skills`} from={def.skills.from} count={def.skills.choose} value={c.classSkills} set={(v) => edit({ classSkills: v })} taken={[...bg.skills, ...c.backgroundSkills, ...c.raceSkills, ...traitSkills]} />
      </Panel>
      <Panel title="Languages" tip={lang ? `You may choose ${lang} more language${lang > 1 ? 's' : ''}. You have chosen ${have.length}.` : 'You already know the languages of your race. Add another one only if your GM agrees.'}>
        <p>You speak {d.languages.filter((l) => !have.includes(l)).join(', ') || 'no language yet'}.</p>
        <div className="row">{allLanguages.filter((l) => have.includes(l) || !d.languages.includes(l)).map((l) => <Toggle key={l} on={have.includes(l)} set={(v) => edit({ extraLanguages: (v ? [...have, l] : have.filter((h) => h !== l)).join(', ') })}>{l}</Toggle>)}</div>
      </Panel>
      <Panel title="Change a skill by hand" k="proficient" tip={`${doubles ? 'Some of your features let you add your proficiency bonus twice to a skill. Mark those skills here as “Twice”. ' : ''}Use this for skills that you gain from a feat or from your GM. “As worked out” follows your other choices.`}>
        <div className="grid two">{SKILLS.map((s) => <Select key={s.id} label={`${s.name}: ${['not proficient', 'proficient', 'counted twice'][d.skills[s.id].rank]}`} value={c.skillSet[s.id] === undefined ? '' : String(c.skillSet[s.id])} set={(v) => { const { [s.id]: _old, ...rest } = c.skillSet; edit({ skillSet: v === '' ? rest : { ...rest, [s.id]: Number(v) as 0 | 1 | 2 } }); }}
          options={[{ value: '', label: 'As worked out' }, { value: '0', label: 'Not proficient' }, { value: '1', label: 'Proficient' }, { value: '2', label: 'Twice' }]} k={`skillinfo:${s.id}`} />)}</div>
      </Panel>
    </>
  );
}

function OptionStep({ c, d, edit }: StepProps) {
  const setAsi = (key: string, p: Partial<AsiPick>) => edit({ asi: { ...c.asi, [key]: { ...(c.asi[key] ?? { kind: 'asi' }), ...p } } });
  const abil = [{ value: '', label: 'Choose an ability' }, ...ABILITIES.map((a) => ({ value: a, label: `${ABILITY_NAMES[a]} (now ${d.scores[a].value})` }))];
  if (!d.asiLevels.length && !d.choices.length) return <Panel title="Class options"><p>There is nothing to choose here at your level. Some classes have options at higher levels.</p></Panel>;
  return (
    <>
      <div className="row end"><Btn onClick={() => edit((v) => fillChoices(fillImprovements(v)))}>Choose for me</Btn></div>
      {d.asiLevels.map((a) => {
        const p = c.asi[a.key] ?? { kind: 'asi' as const };
        const feat = p.feat ? getFeat(p.feat) : undefined;
        return (
          <Panel key={a.key} title={`${a.name} level ${a.level}: improvement`} k="asi" tip="Raise one ability by 2, or two abilities by 1 each. For a rise of 2, choose the same ability twice.">
            <Pick label="What do you want to take?" value={p.kind} set={(v) => setAsi(a.key, { kind: v })} options={[{ value: 'asi', label: 'Ability scores' }, { value: 'feat', label: 'A feat' }]} />
            {p.kind === 'asi' ? <div className="grid two"><Select label="First point" value={p.a ?? ''} set={(v) => setAsi(a.key, { a: (v || undefined) as Ability })} options={abil} /><Select label="Second point" value={p.b ?? ''} set={(v) => setAsi(a.key, { b: (v || undefined) as Ability })} options={abil} /></div>
              : <><Select label="Feat" k="feat" value={p.feat ?? ''} set={(v) => setAsi(a.key, { feat: v || undefined, featAbility: undefined })} options={[{ value: '', label: 'Choose a feat' }, ...FEATS.map((f) => ({ value: f.id, label: f.needs ? `${f.name} (${f.needs})` : f.name }))]} hint="Ask your GM if the game uses feats." />
                {feat && <p>{feat.needs && <b>Needs: {feat.needs}. </b>}<Rich text={feat.text} /></p>}
                {feat?.ability && <Select label="Ability to raise by 1" value={p.featAbility ?? ''} set={(v) => setAsi(a.key, { featAbility: (v || undefined) as Ability })} options={[abil[0], ...abil.filter((o) => feat.ability!.includes(o.value as Ability))]} />}</>}
          </Panel>
        );
      })}
      {d.choices.map(({ choice, count, picked, clsName, cls }) => {
        const level = c.classes.find((e) => e.id === cls)!.level;
        return (
          <Panel key={choice.id} title={`${choice.name} (${clsName})`} tip={`${choice.help} You may choose ${count}. You have chosen ${picked.length}.`}>
            <div className="options">{choice.options.map((o) => {
              const on = picked.includes(o.name), early = (o.minLevel ?? 0) > level;
              return <div key={o.name} className="option"><Toggle on={on} disabled={!on && (picked.length >= count || early)} set={(v) => edit({ choices: { ...c.choices, [choice.id]: v ? [...picked, o.name] : picked.filter((n) => n !== o.name) } })}>{o.name}{early ? ` (level ${o.minLevel})` : ''}</Toggle><p>{o.cost && <b>Costs {o.cost}. </b>}<Rich text={o.text} /></p></div>;
            })}</div>
            <p className="soft">Heroes Handbook, page {choice.page}</p>
          </Panel>
        );
      })}
    </>
  );
}

function GearStep({ c, d, edit }: StepProps) {
  const def = getClass(c.classes[0].id), bg = getBackground(c.background);
  const take = () => {
    let items = c.items;
    for (const i of startingItems(def.id, bg.id)) items = addItem(items, i);
    edit({ items, coins: { ...c.coins, gp: c.coins.gp + bg.gold } }); say('The starting equipment is in your pack.');
  };
  return (
    <>
      <Panel title="Starting equipment" tip="Take the kit for a quick start. You can remove or add things below.">
        <p>The handbook gives a {def.name.toLowerCase()}:</p><ul>{def.equipment.map((e) => <li key={e}>{e}</li>)}</ul>
        <p>Your background gives you {bg.gear.join(', ').toLowerCase()} and {bg.gold} gold pieces.</p>
        <Btn look={c.items.length ? undefined : 'main'} onClick={take}>{c.items.length ? 'Add the starting kit again' : 'Take the starting kit'}</Btn>
      </Panel>
      <Gear c={c} d={d} edit={edit} />
    </>
  );
}

function StoryStep({ c, d, edit }: StepProps) {
  return (
    <>
      <Panel title="Name" action={<Btn onClick={() => { const n = getRace(c.race).names; edit({ name: n[Math.floor(Math.random() * n.length)] }); }}>Suggest a name</Btn>}>
        <div className="grid two">
          <Field label="Character name" value={c.name} set={(name) => edit({ name }, 'name')} />
          <Field label="Player name" value={c.player} set={(player) => edit({ player }, 'player')} hint="Your own name, if you want it on the sheet." />
          <Field label="Alignment" value={c.alignment} set={(alignment) => edit({ alignment }, 'alignment')} hint="For example: Neutral good. You may leave this empty." k="alignment" />
          <Pick label="Faction" value={c.faction} set={(faction) => edit({ faction })} options={['Alliance', 'Horde', 'Independent'].map((f) => ({ value: f, label: f }))} />
        </div>
      </Panel>
      <Story c={c} d={d} edit={edit} />
      <Panel title="Character options" tip="These are optional rules from the handbook. Ask your GM before you turn them on.">
        <div className="options">
          <div className="option"><Toggle on={c.useMana} set={(v) => edit({ useMana: v })} k="mana">Mana in place of spell slots</Toggle><p>Your spells cost mana points. See page 144 of the handbook.</p></div>
          <div className="option"><Toggle on={c.useHeroPoints} set={(v) => edit({ useHeroPoints: v })} k="hero-point">Hero Points in place of inspiration</Toggle><p>Your GM gives you a point for a brave action. See page 143 of the handbook.</p></div>
        </div>
      </Panel>
    </>
  );
}

function CheckStep({ c, d, edit }: StepProps) {
  const list = todo(c, d);
  return (
    <>
      <Panel title={list.length ? 'Still to do' : 'Your character is complete'} action={list.length ? <Btn look="main" onClick={() => { edit((v) => { const f = finishFor(v); return { ...f, name: f.name || getRace(f.race).names[0], items: f.items.length ? f.items : startingItems(f.classes[0].id, f.background) }; }); say('The app filled in everything that was empty. Your own choices did not change.'); }}>Finish it for me</Btn> : undefined}>
        {list.length ? <ul className="todo">{list.map((t) => <li key={t.text}><span>{t.text}</span><Btn onClick={() => go(`edit/${c.id}/${t.step}`)}>Go there</Btn></li>)}</ul> : <p>Everything is chosen. Open the sheet to play.</p>}
      </Panel>
      {d.warnings.length > 0 && <Panel title="Good to know"><ul className="plain-list">{d.warnings.map((w) => <li key={w}>{w}</li>)}</ul></Panel>}
      <Panel title="Your numbers"><p>Level {d.level}. Hit points {d.hpMax.value}. Armour Class {d.ac.value}. Initiative {signed(d.init.value)}. Speed {d.speed.value} feet.</p></Panel>
    </>
  );
}

const STEPS: { id: string; name: string; help: string; body: (p: StepProps) => ReactNode }[] = [
  { id: 'class', name: 'Class', help: 'Choose your class, your level and your special path.', body: (p) => <ClassStep {...p} /> },
  { id: 'race', name: 'Race', help: 'Choose the people that your character belongs to.', body: (p) => <RaceStep {...p} /> },
  { id: 'abilities', name: 'Abilities', help: 'Set the six numbers that every other number comes from.', body: (p) => <AbilityStep {...p} /> },
  { id: 'skills', name: 'Skills', help: 'Choose a background and the skills that your character is trained in.', body: (p) => <SkillStep {...p} /> },
  { id: 'options', name: 'Options', help: 'Choose improvements and special powers from your class.', body: (p) => <OptionStep {...p} /> },
  { id: 'spells', name: 'Spells', help: 'Choose the magic that your character can use.', body: (p) => <><div className="row end"><Btn onClick={() => p.edit(pickSpells)}>Choose for me</Btn></div><SpellChooser {...p} /></> },
  { id: 'gear', name: 'Gear', help: 'Choose weapons, armour and tools. Mark what you wear or hold.', body: (p) => <GearStep {...p} /> },
  { id: 'story', name: 'Story', help: 'Give your character a name and a personality.', body: (p) => <StoryStep {...p} /> },
  { id: 'check', name: 'Check', help: 'See if anything is missing, then play.', body: (p) => <CheckStep {...p} /> },
];

export function Builder({ c, step = 'class' }: { c: Character; step?: string }) {
  const d = useMemo(() => derive(c), [c]);
  const steps = STEPS.filter((s) => s.id !== 'spells' || d.casters.length > 0);
  const at = Math.max(0, steps.findIndex((s) => s.id === step)), now = steps[at];
  const missing = new Set(todo(c, d).map((t) => t.step));
  const to = (id: string) => { go(`edit/${c.id}/${id}`); window.scrollTo(0, 0); };
  const edit = editor(c);
  for (const s of SKILLS) x(`skillinfo:${s.id}`, { title: s.name, what: s.text, how: `This skill uses ${ABILITY_NAMES[s.ability]}. If you are proficient in it, you add your proficiency bonus to the roll.`, see: ['proficient', 'check'] });
  return (
    <>
      <div className="hero-strip"><h1>{c.name || 'New character'}</h1><Btn look="main" onClick={() => go(`hero/${c.id}/play`)}>Open the sheet</Btn></div>
      <nav className="steps" aria-label="Steps">{steps.map((s, i) => <button key={s.id} type="button" className="btn toggle" aria-current={i === at ? 'step' : undefined} onClick={() => to(s.id)}>{i + 1}. {s.name}{missing.has(s.id) && <span className="dot" title="Something is still to do" ><span className="sr"> (not finished)</span></span>}</button>)}</nav>
      <h2 className="step-title">{now.name}</h2>
      <p className="lead">{now.help} Your changes are saved as you go.</p>
      {now.body({ c, d, edit })}
      <div className="row between step-nav">
        {at > 0 ? <Btn onClick={() => to(steps[at - 1].id)}>Back: {steps[at - 1].name}</Btn> : <span />}
        {at < steps.length - 1 ? <Btn look="main" onClick={() => to(steps[at + 1].id)}>Next: {steps[at + 1].name}</Btn> : <Btn look="main" onClick={() => go(`hero/${c.id}/play`)}>Open the sheet</Btn>}
      </div>
    </>
  );
}
