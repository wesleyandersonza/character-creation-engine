import { getRace, getSub } from './basics';
import type { Hero } from './store';
/** "High elf, level 3, School of Evocation" */
export const lineOf = (h: Pick<Hero, 'race' | 'cls' | 'sub' | 'level'>) => [getRace(h.race)?.name, `level ${h.level}`, getSub(h.cls, h.sub)?.name].filter(Boolean).join(', ');
