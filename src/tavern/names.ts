import { getRace, getSub } from './basics';
import { classLine, totalOf } from './rules/multi';
import type { Hero } from './store';
/** "High elf, level 3, School of Evocation", or "High elf, level 5 (Wizard 3, Fighter 2), School of Evocation" */
export const lineOf = (h: Pick<Hero, 'race' | 'cls' | 'sub' | 'level' | 'more'>) => [getRace(h.race)?.name, `level ${totalOf(h)}${h.more?.length ? ` (${classLine(h)})` : ''}`, getSub(h.cls, h.sub)?.name, ...(h.more ?? []).map((m) => getSub(m.cls, m.sub)?.name)].filter(Boolean).join(', ');
