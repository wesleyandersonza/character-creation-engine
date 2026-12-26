import { useState, type ReactNode } from 'react';
import { getClass, RACE_LIST, CLASSES, SUB_LINE } from './basics';
import { changeHero, floorOf, floors, GROUND, titleOf, useTavern, type Campaign, type Hero } from './store';
import { Cut } from './Cut';
import { edition } from './edition';
import { Btn, Field, Pick, Select, Stepper, Toggle } from '../ui/controls';
import type { Build } from './rules/model';
import { levelIn, totalOf, whyNot } from './rules/multi';
import { scoresNow } from './rules/work';
import { setSettings } from './store';
import { x } from '../ui/explain';

export function Box({ title, k, children, action }: { title: string; k?: string; children: ReactNode; action?: ReactNode }) {
  return <section className="panel"><div className="panel-head"><h2 {...(k ? x(k) : {})}>{title}</h2>{action}</div>{children}</section>;
}
/** The sign of a character: the woodcut of the class. */
export const Token = ({ h }: { h: Pick<Hero, 'cls'> }) => <span className="token"><Cut name={h.cls} /></span>;

export const floorName = (id: string, list: Campaign[]) => (id === GROUND ? 'Ground floor' : list.find((c) => c.id === id)?.name ?? 'Ground floor');

export { lineOf } from './names';
export function Belongs({ h }: { h: Hero }) {
  const s = useTavern((q) => q.campaigns), all = useTavern((q) => q.heroes), at = floorOf({ campaigns: s, heroes: all }, h);
  return <>{at === GROUND ? 'No campaign yet' : `${h.role === 'backup' ? 'Backup character for' : 'Main character in'} ${floorName(at, s)}`}</>;
}

export const RaceSelect = ({ value, set }: { value: string; set: (v: string) => void }) => <Select label="Race" k="race" value={value} set={set} options={[...(value ? [] : [{ value: '', label: 'Choose a race' }]), ...RACE_LIST.map((r) => ({ value: r.id, label: r.name }))]} />;
export const ClassSelect = ({ value, set }: { value: string; set: (v: string) => void }) => <Select label="Class" k="class" value={value} set={set} options={[...(value ? [] : [{ value: '', label: 'Choose a class' }]), ...CLASSES.map((c) => ({ value: c.id, label: c.name }))]} />;
/** Shows the choice of a subclass from the right level on, and says when it comes before that. */
export function SubSelect({ cls, level, value, set }: { cls: string; level: number; value?: string; set: (v: string | undefined) => void }) {
  const c = getClass(cls);
  if (!c) return null;
  if (level < c.subAt) return <p className="soft">A {c.name.toLowerCase()} chooses a subclass at level {c.subAt}.</p>;
  return <Select label={`Subclass (${c.subWord})`} k="subclass" value={value ?? ''} set={(v) => set(v || undefined)} options={[{ value: '', label: 'Not chosen yet' }, ...c.subs.map((s) => ({ value: s.id, label: s.name }))]} />;
}
/** The same choice as cards with a woodcut. A second press takes the choice back. */
export function SubCards({ cls, level, value, set, wish }: { cls: string; level: number; value?: string; set: (v: string | undefined) => void; wish?: string }) {
  const c = getClass(cls); if (!c) return null;
  if (level < c.subAt) return <p className="soft">A {c.name.toLowerCase()} chooses a subclass at level {c.subAt}.</p>;
  return <div role="group" aria-label={`Subclass (${c.subWord})`}><h3 {...x('subclass')}>Subclass ({c.subWord})</h3><div className="picks">{c.subs.map((s) => <button key={s.id} type="button" className="pick" aria-pressed={value === s.id} onClick={() => set(value === s.id ? undefined : s.id)}><Cut name={`sub-${s.id}`} /><b>{s.name}</b><span>{SUB_LINE[s.id]}</span>{wish === s.id && <span className="tag">From your adventure</span>}</button>)}</div></div>;
}
/** The other classes of a character. Without the optional rule, there is only a switch for it. */
export function MoreClasses({ b, set }: { b: Build; set: (p: Partial<Build>) => void }) {
  const on = useTavern((s) => s.settings.multi), more = b.more ?? [], put = (cls: string, part: Partial<Build['more'][number]>) => set({ more: more.map((m) => (m.cls === cls ? { ...m, ...part } : m)) }), now = scoresNow(b), free = CLASSES.filter((c) => c.id !== b.cls && !more.some((m) => m.cls === c.id)).map((c) => ({ c, no: whyNot(c.id, b, now) }));
  return <Box title="More than one class" k="multi">
    {!on && more.length === 0 ? <><p>This rule is optional. Ask your Game Master if your group uses it.</p><Toggle on={false} set={() => setSettings({ multi: true })}>Characters can have more than one class</Toggle></> : <>
      {more.length > 0 && <p><b>Level {totalOf(b)} in total.</b> The first class is the {getClass(b.cls)!.name.toLowerCase()}, with level {b.level}.</p>}
      {more.map((m) => { const c = getClass(m.cls)!; return <div key={m.cls} className="choice-box"><h3>{c.name}</h3><Stepper label={`Level as a ${c.name.toLowerCase()}`} value={m.level} set={(level) => put(m.cls, { level })} min={1} max={20 - totalOf(b) + m.level} by={[1, 5]} /><SubCards cls={m.cls} level={m.level} value={m.sub} set={(sub) => put(m.cls, { sub })} /><Btn onClick={() => set({ more: more.filter((q) => q !== m) })}>Take away the {c.name.toLowerCase()}</Btn></div>; })}
      {totalOf(b) < 20 ? <><p>Choose another class to add its first level.</p><div className="row tight">{free.map(({ c, no }) => <Btn key={c.id} disabled={!!no} title={no} onClick={() => set(levelIn(b, c.id))}>{c.name}{no && <span className="soft"> ({no})</span>}</Btn>)}</div></> : <p>Level 20 is the highest level.</p>}</>}
  </Box>;
}
export function CampaignSelect({ value, set, none = edition.alone }: { value: string | null; set: (v: string | null) => void; none?: string }) {
  const list = floors(useTavern((s) => s.campaigns));
  return <Select label="Campaign" k="campaign" value={list.some((c) => c.id === value) ? value! : ''} set={(v) => set(v || null)} options={[{ value: '', label: none }, ...list.map((c) => ({ value: c.id, label: c.name }))]} />;
}
/** The campaign of a character, and whether this is the main character or a backup. */
export function Place({ d, set }: { d: Pick<Hero, 'campaign' | 'role'>; set: (p: Partial<Pick<Hero, 'campaign' | 'role'>>) => void }) {
  const known = useTavern((s) => s.campaigns).some((c) => c.id === d.campaign);
  return <><CampaignSelect value={d.campaign} set={(campaign) => set({ campaign, role: campaign ? d.role : 'main' })} />{known ? <Pick label="Role in this campaign" k="backup" value={d.role} set={(role) => set({ role })} options={[{ value: 'main', label: 'Main character' }, { value: 'backup', label: 'Backup character' }]} /> : <p className="soft">{edition.start}</p>}</>;
}
export const StepNav = ({ list, now, to }: { list: readonly { id: string; name: string }[]; now: string; to: (id: string) => void }) => <nav className="steps" aria-label="Steps">{list.map((t) => <button key={t.id} type="button" className="btn toggle" aria-current={t.id === now ? 'step' : undefined} onClick={() => to(t.id)}>{t.name}</button>)}</nav>;

/** A name must not be empty, so an empty box keeps the last name. */
export function NameField({ h }: { h: Hero }) {
  const [name, setName] = useState(h.name);
  return <><Field label="Name of the character" value={name} set={(v) => { setName(v); if (v.trim()) changeHero(h.id, { name: v.trim().slice(0, 80) }, 'name'); }} />{!name.trim() && <p role="alert">Enter a name. Until then, the name stays {h.name}.</p>}</>;
}
export { titleOf };
