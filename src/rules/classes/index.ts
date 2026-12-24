import type { ClassDef, Subclass } from '../types';
import { druid } from './druid';
import { hunter } from './hunter';
import { mage } from './mage';
import { monk } from './monk';
import { paladin } from './paladin';
import { priest } from './priest';
import { rogue } from './rogue';
import { shaman } from './shaman';
import { warlock } from './warlock';
import { warrior } from './warrior';
import { deathknight } from './deathknight';
import { demonhunter } from './demonhunter';

export const CLASSES: ClassDef[] = [druid, hunter, mage, monk, paladin, priest, rogue, shaman, warlock, warrior, deathknight, demonhunter];
const byId = new Map(CLASSES.map((c) => [c.id, c]));
export const getClass = (id: string): ClassDef => byId.get(id) ?? warrior;
export const getSubclass = (classId: string, subId?: string): Subclass | undefined =>
  subId ? getClass(classId).subclasses.find((s) => s.id === subId) : undefined;
