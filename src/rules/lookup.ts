import { BACKGROUNDS } from './backgrounds';
import { CLASSES } from './classes';
import { ARMOR, GEAR, PROPERTIES, WEAPONS } from './equipment';
import { FEATS } from './feats';
import { CONDITIONS, GLOSSARY } from './glossary';
import { GUIDES, RULE_GROUPS } from './guide';
import { RACES } from './races';
import { ABILITY_NAMES, ABILITY_TEXT, SKILLS } from './skills';
import { levelName, SPELLS } from './spells';
import { ABILITIES } from './types';

export type TopicId = 'play' | 'rules' | 'classes' | 'races' | 'conditions' | 'skills' | 'items' | 'spells' | 'backgrounds' | 'feats';
export const TOPICS: { id: TopicId; name: string; text: string; glyph: string; hue: number }[] = [
  { id: 'play', name: 'How to play', text: 'Short guides to your turn, attacks, spells and rest.', glyph: 'dice', hue: 20 },
  { id: 'rules', name: 'Rules', text: 'What each rule and game word means.', glyph: 'book', hue: 265 },
  { id: 'classes', name: 'Classes', text: 'What each class and subclass can do.', glyph: 'shield', hue: 150 },
  { id: 'races', name: 'Races', text: 'The traits of each people of Azeroth.', glyph: 'person', hue: 60 },
  { id: 'conditions', name: 'Conditions', text: 'Effects such as poisoned, prone and stunned.', glyph: 'heal', hue: 345 },
  { id: 'skills', name: 'Abilities and skills', text: 'When to use Strength, Stealth and the others.', glyph: 'skills', hue: 210 },
  { id: 'items', name: 'Items', text: 'Weapons, armour and equipment, with prices.', glyph: 'gear', hue: 85 },
  { id: 'spells', name: 'Spells', text: 'Find a spell by class and level.', glyph: 'spells', hue: 300 },
  { id: 'backgrounds', name: 'Backgrounds', text: 'What a character did before the adventure.', glyph: 'story', hue: 120 },
  { id: 'feats', name: 'Feats', text: 'Special talents that some characters can choose.', glyph: 'star', hue: 45 },
];
/** One thing that a player can look up. "path" is the page that says more about it. */
export interface Found { topic: TopicId; kind: string; id: string; title: string; tag: string; text: string; path?: string; also?: string }

let all: Found[] | undefined;
export function lookupList(): Found[] {
  if (all) return all;
  const out: Found[] = [];
  const add = (topic: TopicId, kind: string, id: string, title: string, tag: string, text: string, more: Partial<Found> = {}) => out.push({ topic, kind, id, title, tag, text, ...more });
  GUIDES.forEach((g) => add('play', 'guide', g.id, g.title, 'How to play', g.text, { also: [...(g.steps ?? []), g.end].join(' ') }));
  RULE_GROUPS.forEach((g) => g.keys.forEach((k) => add('rules', 'term', k, GLOSSARY[k].title, 'Rule', GLOSSARY[k].what)));
  for (const c of CLASSES) {
    const path = `reference/classes/${c.id}`;
    add('classes', 'class', c.id, c.name, 'Class', c.blurb, { path });
    c.features.forEach((f, i) => add('classes', 'feature', `${c.id}${i}`, f.name, `${c.name}, level ${f.level}`, f.text, { path }));
    for (const s of c.subclasses) {
      add('classes', 'subclass', `${c.id}/${s.id}`, s.name, `${c.name} ${c.subclassWord.toLowerCase()}`, s.blurb, { path });
      s.features.forEach((f, i) => add('classes', 'feature', `${c.id}/${s.id}${i}`, f.name, `${s.name} ${c.name.toLowerCase()}, level ${f.level}`, f.text, { path }));
    }
    for (const q of [...c.choices, ...c.subclasses.flatMap((s) => s.choices ?? [])]) q.options.forEach((o, i) => add('classes', 'feature', `${c.id}:${q.id}${i}`, o.name, `${c.name}, ${q.name.toLowerCase()}`, o.text, { path }));
  }
  for (const r of RACES) {
    const path = `reference/races/${r.id}`;
    add('races', 'race', r.id, r.name, 'Race', r.blurb, { path });
    for (const l of [r, ...r.subraces]) {
      if (l !== r) add('races', 'subrace', `${r.id}/${l.id}`, l.name, `${r.name} subrace`, l.blurb, { path });
      l.traits.forEach((t, i) => add('races', 'trait', `${r.id}/${l.id}${i}`, t.name, `${l.name} trait`, t.text, { path }));
    }
  }
  CONDITIONS.forEach((c) => add('conditions', 'condition', c.id, c.name, 'Condition', c.text));
  ABILITIES.forEach((a) => add('skills', 'ability', a, ABILITY_NAMES[a], 'Ability', ABILITY_TEXT[a]));
  SKILLS.forEach((s) => add('skills', 'skill', s.id, s.name, `Skill, ${ABILITY_NAMES[s.ability]}`, s.text));
  WEAPONS.forEach((w) => add('items', 'weapon', w.id, w.name, `${w.dice || 'No'} ${w.dice ? w.type.toLowerCase() : 'damage'}`, w.note ?? '', { also: `weapon ${w.group} ${w.props.join(' ')}` }));
  ARMOR.forEach((a) => add('items', 'armor', a.id, a.type === 'Shield' || /armou?r|mail|plate|shirt|hide/i.test(a.name) ? a.name : `${a.name} armour`, a.type === 'Shield' ? 'Shield' : `${a.type} armour`, a.note ?? '', { also: 'armour' }));
  Object.entries(PROPERTIES).forEach(([k, text]) => add('items', 'property', k, k, 'Weapon property', text));
  GEAR.forEach((g) => add('items', 'gear', g.id, g.name, g.cost, g.text ?? '', { also: `equipment ${g.contains?.join(' ') ?? ''}` }));
  SPELLS.forEach((s) => add('spells', 'spell', s.id, s.name, levelName(s.level), s.text, { also: `${s.alias ?? ''} ${s.school}` }));
  BACKGROUNDS.forEach((b) => add('backgrounds', 'background', b.id, b.name, 'Background', b.blurb));
  FEATS.forEach((f) => add('feats', 'feat', f.id, f.name, 'Feat', f.text));
  return (all = out);
}
/** Lower case, without accents or marks, and with one spelling for words that people write in two ways. */
export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’“”"]/g, '').replace(/armor/g, 'armour').replace(/paralyze/g, 'paralyse').replace(/petrify/g, 'petrified').replace(/[^a-z0-9+]+/g, ' ').trim();
/** Finds things by name first, and then by the words in their explanation. */
export function lookup(query: string, topic?: TopicId): Found[] {
  const words = plain(query).split(' ').filter(Boolean), whole = words.join(' ');
  if (!whole) return [];
  const score = (f: Found) => {
    const title = plain(f.title);
    if (title === whole) return 0;
    if (title.startsWith(whole)) return 1;
    if (words.every((w) => title.split(' ').some((t) => t.startsWith(w)))) return 2;
    if (words.every((w) => title.includes(w))) return 3;
    const near = `${title} ${plain(f.tag)} ${plain(f.also ?? '')}`;
    if (words.every((w) => near.includes(w))) return 4;
    return words.every((w) => `${near} ${plain(f.text)}`.includes(w)) ? 5 : -1;
  };
  const order = TOPICS.map((t) => t.id), main = ['guide', 'class', 'race', 'term', 'condition'];
  return lookupList().filter((f) => !topic || f.topic === topic).map((f) => ({ f, s: score(f) })).filter((r) => r.s >= 0)
    .sort((a, b) => a.s - b.s || Number(main.includes(b.f.kind)) - Number(main.includes(a.f.kind)) || order.indexOf(a.f.topic) - order.indexOf(b.f.topic) || a.f.title.localeCompare(b.f.title)).map((r) => r.f);
}
