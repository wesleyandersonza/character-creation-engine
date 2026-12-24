import type { Ability } from './types';

export const ABILITY_NAMES: Record<Ability, string> = {
  str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma',
};
export const ABILITY_TEXT: Record<Ability, string> = {
  str: 'Strength shows how strong your body is. You use it to climb, lift, break things and hit with most melee weapons.',
  dex: 'Dexterity shows how quick and careful you are. You use it to dodge, hide, balance and hit with ranged weapons. It also helps your Armour Class.',
  con: 'Constitution shows how healthy and tough you are. It increases your hit points and helps you to keep concentration on spells.',
  int: 'Intelligence shows how well you remember and reason. You use it to recall facts, solve puzzles and study clues.',
  wis: 'Wisdom shows how well you notice things and understand people. You use it to spot danger, read feelings and resist many spells.',
  cha: 'Charisma shows how strong your personality is. You use it to persuade, lie, perform and frighten.',
};
export interface Skill { id: string; name: string; ability: Ability; text: string }
export const SKILLS: Skill[] = [
  { id: 'acrobatics', name: 'Acrobatics', ability: 'dex', text: 'Keep your balance, roll, or jump down safely.' },
  { id: 'animal', name: 'Animal Handling', ability: 'wis', text: 'Calm an animal, ride in danger, or guess what an animal will do.' },
  { id: 'arcana', name: 'Arcana', ability: 'int', text: 'Remember facts about magic, spells and magical places.' },
  { id: 'athletics', name: 'Athletics', ability: 'str', text: 'Climb, jump, swim, grab or push.' },
  { id: 'deception', name: 'Deception', ability: 'cha', text: 'Hide the truth, tell a believable lie or wear a disguise.' },
  { id: 'history', name: 'History', ability: 'int', text: 'Remember past events, wars and old kingdoms.' },
  { id: 'insight', name: 'Insight', ability: 'wis', text: 'Tell what a person feels or if they are lying.' },
  { id: 'intimidation', name: 'Intimidation', ability: 'cha', text: 'Influence someone with threats.' },
  { id: 'investigation', name: 'Investigation', ability: 'int', text: 'Search for clues and work out what they mean.' },
  { id: 'medicine', name: 'Medicine', ability: 'wis', text: 'Keep a dying person alive or recognise an illness.' },
  { id: 'nature', name: 'Nature', ability: 'int', text: 'Remember facts about land, plants, animals and weather.' },
  { id: 'perception', name: 'Perception', ability: 'wis', text: 'See, hear or smell something.' },
  { id: 'performance', name: 'Performance', ability: 'cha', text: 'Entertain people with music, dance, acting or stories.' },
  { id: 'persuasion', name: 'Persuasion', ability: 'cha', text: 'Convince someone politely and honestly.' },
  { id: 'religion', name: 'Religion', ability: 'int', text: 'Remember facts about gods, rituals and holy signs.' },
  { id: 'sleight', name: 'Sleight of Hand', ability: 'dex', text: 'Pick a pocket, hide an object or do a hand trick.' },
  { id: 'stealth', name: 'Stealth', ability: 'dex', text: 'Hide or move without being heard.' },
  { id: 'survival', name: 'Survival', ability: 'wis', text: 'Follow tracks, hunt, find your way or predict the weather.' },
];
export const skillName = (id: string) => SKILLS.find((s) => s.id === id)?.name ?? id;
