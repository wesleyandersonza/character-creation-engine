import { CLASSES, getClass } from '../rules/classes';
import { RACES } from '../rules/races';
import { Icon } from '../ui/kit';
import { themeFor } from '../theme';
import { useStore } from '../app/store';
import { x } from '../ui/explain';

/** Large picture buttons for the classes. Each one shows its own style. */
export function ClassPicker({ value, set, exclude = [] }: { value?: string; set: (id: string) => void; exclude?: string[] }) {
  const look = useStore((s) => s.settings);
  return (
    <div className="picks" role="group" aria-label="Class">
      {CLASSES.filter((c) => !exclude.includes(c.id)).map((c) => (
        <button key={c.id} type="button" className={`pick cls-${c.id}`} aria-pressed={value === c.id} onClick={() => set(c.id)} style={themeFor(c.id, undefined, look).style}
          {...x(`class:${c.id}`, { title: c.name, what: `${c.blurb} ${c.playstyle}`, how: c.prestige ? `This is a prestige class. The handbook asks for ${c.requires.text} first. Ask your GM if you may start with it.` : 'Choose this button to select the class.', page: c.page, see: ['class', ...(c.prestige ? ['prestige'] : [])] })}>
          <Icon cls={c.id} size={56} /><b>{c.name}</b><span>{c.blurb}</span>{c.prestige && <span className="tag">Prestige class</span>}
        </button>
      ))}
    </div>
  );
}
export function SubclassPicker({ cls, value, set }: { cls: string; value?: string; set: (id: string) => void }) {
  const look = useStore((s) => s.settings);
  return (
    <div className="picks" role="group" aria-label={getClass(cls).subclassWord}>
      {getClass(cls).subclasses.map((s) => (
        <button key={s.id} type="button" className={`pick cls-${cls}`} aria-pressed={value === s.id} onClick={() => set(s.id)} style={themeFor(cls, s.id, look).style}
          {...x(`sub:${cls}:${s.id}`, { title: s.name, what: s.blurb, how: 'Choose this button to select it. The colours, icon and border of your sheet change to match.', page: s.page, see: ['subclass'] })}>
          <Icon cls={cls} sub={s.id} size={56} /><b>{s.name}</b><span>{s.blurb}</span>
        </button>
      ))}
    </div>
  );
}
export const raceOptions = () => RACES.map((r) => ({ value: r.id, label: r.name, group: r.faction }));
