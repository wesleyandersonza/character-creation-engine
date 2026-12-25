import type { ReactNode } from 'react';
import { getClass, getRace, getSub, RACE_LIST, CLASSES } from './basics';
import { floorOf, floors, GROUND, titleOf, useTavern, type Campaign, type Hero } from './store';
import { Select } from '../ui/controls';
import { x } from '../ui/explain';

/** An empty frame for a picture that will be drawn later. The text says what the picture will show. */
export const Art = ({ children, className = '' }: { children: ReactNode; className?: string }) => <p className={`art ${className}`}><span>{children}</span></p>;
/** A part of a page that has a place in the menu, but no function yet. */
export const Later = ({ children }: { children: ReactNode }) => <div className="later"><p><b>This part comes in a later stage.</b></p>{children}</div>;
export function Box({ title, k, children, action }: { title: string; k?: string; children: ReactNode; action?: ReactNode }) {
  return <section className="panel"><div className="panel-head"><h2 {...(k ? x(k) : {})}>{title}</h2>{action}</div>{children}</section>;
}
/** A simple sign for a character, until the new pictures are ready. */
export const Token = ({ h }: { h: Pick<Hero, 'name'> }) => <span className="token" aria-hidden="true">{[...h.name.trim()][0]?.toUpperCase() ?? '?'}</span>;

export const floorName = (id: string, list: Campaign[]) => (id === GROUND ? 'Ground floor' : list.find((c) => c.id === id)?.name ?? 'Ground floor');
/** "High elf, level 3, School of Evocation" */
export const lineOf = (h: Pick<Hero, 'race' | 'cls' | 'sub' | 'level'>) => [getRace(h.race)?.name, `level ${h.level}`, getSub(h.cls, h.sub)?.name].filter(Boolean).join(', ');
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
export function CampaignSelect({ value, set, none = 'No campaign yet (ground floor)' }: { value: string | null; set: (v: string | null) => void; none?: string }) {
  const list = floors(useTavern((s) => s.campaigns));
  return <Select label="Campaign" k="campaign" value={list.some((c) => c.id === value) ? value! : ''} set={(v) => set(v || null)} options={[{ value: '', label: none }, ...list.map((c) => ({ value: c.id, label: c.name }))]} />;
}
export { titleOf };
