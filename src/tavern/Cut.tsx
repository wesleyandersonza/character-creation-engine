/** An icon: the picture of a race, a class, a subclass, a background or the tavern. Pixel art has its own colours. A woodcut takes the colour of the text, so it also works on a dark page. */
import { CLASSES, RACE_LIST } from './basics';
import { BACKGROUNDS } from './rules/backgrounds';
import { COLOURED, CUTS } from '#cuts';
/** The woodcut that belongs to a name on the sheet: a class, a subclass, a race or a background. */
const NAMED = new Map<string, string>([...CLASSES.flatMap((c) => [[c.name, c.id] as const, ...c.subs.map((s) => [s.name, `sub-${s.id}`] as const)]), ...RACE_LIST.map((r) => [r.name, r.id] as const), ...BACKGROUNDS.map((b) => [b.name, `bg-${b.id}`] as const)]);
export const cutOf = (name: string) => NAMED.get(name);
export const hasCut = (name: string) => name in CUTS;
export function Cut({ name, size = 'mid' }: { name: string; size?: 'small' | 'mid' | 'large' }) {
  const url = CUTS[name.split('/')[0]];
  return url && COLOURED ? <span className={`cut coloured ${size}`} data-cut={name} aria-hidden="true" style={{ backgroundImage: `url("${url}")` }} />
    : url ? <span className={`cut ${size}`} data-cut={name} aria-hidden="true" style={{ maskImage: `url("${url}")`, WebkitMaskImage: `url("${url}")` }} /> : null;
}
