import type { Ability } from './types';
import { MONSTER_BOOK } from './source';
import book from './monsters.json';

export type NpcActionKind = 'action' | 'bonus' | 'reaction' | 'special';
export interface NpcAction { name: string; kind: NpcActionKind; hit?: number; dice?: string; type?: string; text: string }
export interface NpcTrait { name: string; text: string }
export interface Statblock {
  name: string; role: string; group: string; source: string; page?: number;
  size: string; type: string; faction: string;
  ac: number; hp: number; hpDice: string; speed: string;
  scores: Record<Ability, number>; saves: Partial<Record<Ability, number>>; skills: Record<string, number>;
  senses: string; languages: string; cr: string;
  resist: string; immune: string; vulnerable: string;
  traits: NpcTrait[]; actions: NpcAction[];
}

const SRD = 'Open rules (SRD 5.1)';
type Extra = Partial<Omit<Statblock, 'scores'>>;
function mk(name: string, role: string, group: string, ac: number, hp: number, hpDice: string, cr: string, s: number[], x: Extra): Statblock {
  const [str, dex, con, int, wis, cha] = s;
  return {
    name, role, group, source: SRD, size: 'Medium', type: 'Humanoid', faction: '', ac, hp, hpDice, speed: '30 ft', cr,
    scores: { str, dex, con, int, wis, cha }, saves: {}, skills: {}, senses: '', languages: 'Common',
    resist: '', immune: '', vulnerable: '', traits: [], actions: [], ...x,
  };
}
const melee = (name: string, hit: number, dice: string, type: string, text = 'Melee attack. Reach 5 feet, one target.'): NpcAction => ({ name, kind: 'action', hit, dice, type, text });
const shot = (name: string, hit: number, dice: string, type: string, range: string, extra = ''): NpcAction => ({ name, kind: 'action', hit, dice, type, text: `Ranged attack. Range ${range} feet, one target.${extra ? ` ${extra}` : ''}` });
const multi = (text: string): NpcAction => ({ name: 'Multiattack', kind: 'action', text });
const parry = (n: number): NpcAction => ({ name: 'Parry', kind: 'reaction', text: `Adds ${n} to its Armour Class against one melee attack that it can see.` });
const pack: NpcTrait = { name: 'Pack Tactics', text: 'It has advantage on an attack against a creature when one of its allies is within 5 feet of that creature.' };
const brave: NpcTrait = { name: 'Brave', text: 'It has advantage on saves against being frightened.' };
const dark: NpcTrait = { name: 'Dark Devotion', text: 'It has advantage on saves against being charmed or frightened.' };
const casts = (level: string, dc: number, hit: number, spells: string): NpcTrait => ({ name: 'Spellcasting', text: `It casts spells as a ${level}-level caster. Its spell save DC is ${dc} and its spell attack bonus is +${hit}. ${spells}` });

/** People for the story: the monster book has no townspeople. */
export const PEOPLE: Statblock[] = [
  mk('Commoner', 'A villager, trader or farmer', 'People', 10, 4, '1d8', '0', [10, 10, 10, 10, 10, 10], { actions: [melee('Club', 2, '1d4', 'bludgeoning')] }),
  mk('Noble', 'A leader or rich official', 'People', 15, 9, '2d8', '1/8', [11, 12, 11, 12, 14, 16], { skills: { deception: 5, insight: 4, persuasion: 5 }, languages: 'Common and one more', actions: [melee('Rapier', 3, '1d8+1', 'piercing'), parry(2)] }),
  mk('Spy', 'A quiet collector of secrets', 'People', 12, 27, '6d8', '1', [10, 15, 10, 12, 14, 16], {
    skills: { deception: 5, insight: 4, investigation: 5, perception: 6, persuasion: 5, stealth: 4 }, languages: 'Common and one more',
    traits: [{ name: 'Cunning Action', text: 'It can use a bonus action to Dash, Disengage or Hide.' }, { name: 'Sneak Attack', text: 'Once each turn, it deals 2d6 extra damage when it has advantage on the attack, or when an ally is within 5 feet of the target.' }],
    actions: [multi('It makes two melee attacks.'), melee('Shortsword', 4, '1d6+2', 'piercing'), shot('Hand crossbow', 4, '1d6+2', 'piercing', '30/120')],
  }),
  mk('Guard', 'A town or camp guard', 'Fighters', 16, 11, '2d8+2', '1/8', [13, 12, 12, 10, 11, 10], { skills: { perception: 2 }, actions: [melee('Spear', 3, '1d6+1', 'piercing', 'Melee or thrown attack. Reach 5 feet or range 20/60 feet, one target.')] }),
  mk('Bandit', 'A robber on the road', 'Fighters', 12, 11, '2d8+2', '1/8', [11, 12, 12, 10, 10, 10], { actions: [melee('Scimitar', 3, '1d6+1', 'slashing'), shot('Light crossbow', 3, '1d8+1', 'piercing', '80/320')] }),
  mk('Bandit captain', 'The leader of a gang', 'Fighters', 15, 65, '10d8+20', '2', [15, 16, 14, 14, 11, 14], {
    saves: { str: 4, dex: 5, wis: 2 }, skills: { athletics: 4, deception: 4 }, languages: 'Common and one more',
    actions: [multi('It makes two scimitar attacks and one dagger attack, or it throws two daggers.'), melee('Scimitar', 5, '1d6+3', 'slashing'), melee('Dagger', 5, '1d4+3', 'piercing', 'Melee or thrown attack. Reach 5 feet or range 20/60 feet, one target.'), parry(2)],
  }),
  mk('Thug', 'A strong and cruel fighter', 'Fighters', 11, 32, '5d8+10', '1/2', [15, 11, 14, 10, 10, 11], { skills: { intimidation: 2 }, traits: [pack], actions: [multi('It makes two melee attacks.'), melee('Mace', 4, '1d6+2', 'bludgeoning'), shot('Heavy crossbow', 2, '1d10', 'piercing', '100/400')] }),
  mk('Tribal warrior', 'A defender of a tribe', 'Fighters', 12, 11, '2d8+2', '1/8', [13, 11, 12, 8, 11, 8], { languages: 'One language', traits: [pack], actions: [melee('Spear', 3, '1d6+1', 'piercing', 'Melee or thrown attack. Reach 5 feet or range 20/60 feet, one target.')] }),
  mk('Scout', 'A hunter who watches from cover', 'Fighters', 13, 16, '3d8+3', '1/2', [11, 14, 12, 11, 13, 11], {
    skills: { nature: 4, perception: 5, stealth: 6, survival: 5 }, traits: [{ name: 'Keen Hearing and Sight', text: 'It has advantage on Perception checks that use hearing or sight.' }],
    actions: [multi('It makes two melee attacks or two ranged attacks.'), melee('Shortsword', 4, '1d6+2', 'piercing'), shot('Longbow', 4, '1d8+2', 'piercing', '150/600')],
  }),
  mk('Berserker', 'A wild fighter who ignores danger', 'Fighters', 13, 67, '9d8+27', '2', [16, 12, 17, 9, 11, 9], { traits: [{ name: 'Reckless', text: 'At the start of its turn, it can take advantage on all its melee attacks. Attacks against it then have advantage until its next turn starts.' }], actions: [melee('Greataxe', 5, '1d12+3', 'slashing')] }),
  mk('Knight', 'A trained and loyal warrior', 'Fighters', 18, 52, '8d8+16', '3', [16, 11, 14, 11, 11, 15], {
    saves: { con: 4, wis: 2 }, traits: [brave],
    actions: [multi('It makes two melee attacks.'), melee('Greatsword', 5, '2d6+3', 'slashing'), shot('Heavy crossbow', 2, '1d10', 'piercing', '100/400'), { name: 'Leadership', kind: 'special', text: 'Once between rests, for 1 minute, friends within 30 feet that can hear it add a d4 to attack rolls and saves.' }, parry(2)],
  }),
  mk('Veteran', 'An experienced soldier', 'Fighters', 17, 58, '9d8+18', '3', [16, 13, 14, 10, 11, 10], { skills: { athletics: 5, perception: 2 }, actions: [multi('It makes two longsword attacks. If it holds a shortsword, it also attacks once with that.'), melee('Longsword', 5, '1d8+3', 'slashing'), melee('Shortsword', 5, '1d6+3', 'piercing'), shot('Heavy crossbow', 3, '1d10+1', 'piercing', '100/400')] }),
  mk('Gladiator', 'A champion of the arena', 'Fighters', 16, 112, '15d8+45', '5', [18, 15, 16, 10, 12, 15], {
    saves: { str: 7, dex: 5, con: 6 }, skills: { athletics: 10, intimidation: 5 }, traits: [brave],
    actions: [multi('It makes three melee attacks or two ranged attacks.'), melee('Spear', 7, '2d6+4', 'piercing', 'Melee or thrown attack. Reach 5 feet or range 20/60 feet, one target.'), melee('Shield bash', 7, '2d4+4', 'bludgeoning', 'Melee attack. Reach 5 feet, one creature. A Medium or smaller target makes a DC 15 Strength save or falls prone.'), parry(3)],
  }),
  mk('Assassin', 'A silent killer with poison', 'Fighters', 15, 78, '12d8+24', '8', [11, 16, 14, 13, 11, 10], {
    saves: { dex: 6, int: 4 }, skills: { acrobatics: 6, deception: 3, perception: 3, stealth: 9 }, resist: 'Poison', languages: 'Common and two more',
    traits: [{ name: 'Assassinate', text: 'On its first turn, it has advantage against creatures that have not taken a turn. A hit on a surprised creature is a critical hit.' }, { name: 'Evasion', text: 'When a Dexterity save would halve damage, it takes none on a success and half on a failure.' }, { name: 'Sneak Attack', text: 'Once each turn, it deals 4d6 extra damage when it has advantage on the attack, or when an ally is within 5 feet of the target.' }],
    actions: [multi('It makes two shortsword attacks.'), melee('Shortsword', 6, '1d6+3', 'piercing', 'Melee attack. Reach 5 feet, one target. The target makes a DC 15 Constitution save. It takes 7d6 poison damage, or half on a success.'), shot('Light crossbow', 6, '1d8+3', 'piercing', '80/320', 'The target also saves against the same poison.')],
  }),
  mk('Cultist', 'A follower of a dark power', 'Magic users', 12, 9, '2d8', '1/8', [11, 12, 10, 10, 11, 10], { skills: { deception: 2, religion: 2 }, traits: [dark], actions: [melee('Scimitar', 3, '1d6+1', 'slashing')] }),
  mk('Cult leader', 'A priest of a dark power', 'Magic users', 13, 22, '6d8-5', '2', [11, 14, 12, 10, 13, 14], { skills: { deception: 4, persuasion: 4, religion: 2 }, traits: [dark, casts('4th', 11, 3, 'It knows sacred flame, thaumaturgy, command, inflict wounds, shield of faith, hold person and spiritual weapon.')], actions: [multi('It makes two melee attacks.'), melee('Dagger', 4, '1d4+2', 'piercing', 'Melee or thrown attack. Reach 5 feet or range 20/60 feet, one creature.')] }),
  mk('Acolyte', 'A young servant of a temple', 'Magic users', 10, 9, '2d8', '1/4', [10, 10, 10, 10, 14, 11], { skills: { medicine: 4, religion: 2 }, traits: [casts('1st', 12, 4, 'It knows light, sacred flame, thaumaturgy, bless, cure wounds and sanctuary. It has three 1st-level slots.')], actions: [melee('Club', 2, '1d4', 'bludgeoning')] }),
  mk('Temple priest', 'A healer and spiritual leader', 'Magic users', 13, 27, '5d8+5', '2', [10, 10, 12, 13, 16, 13], { speed: '25 ft', skills: { medicine: 7, persuasion: 3, religion: 4 }, languages: 'Common and one more', traits: [casts('5th', 13, 5, 'It knows light, sacred flame, thaumaturgy, cure wounds, guiding bolt, sanctuary, lesser restoration, spiritual weapon, dispel magic and spirit guardians.')], actions: [melee('Mace', 2, '1d6', 'bludgeoning')] }),
  mk('Grove druid', 'A protector of nature', 'Magic users', 11, 27, '5d8+5', '2', [10, 12, 13, 12, 15, 11], { skills: { medicine: 4, nature: 3, perception: 4 }, languages: 'Druidic and two more', traits: [casts('4th', 12, 4, 'It knows druidcraft, produce flame, shillelagh, entangle, longstrider, speak with animals, thunderwave, animal messenger and barkskin.')], actions: [melee('Quarterstaff', 2, '1d6', 'bludgeoning')] }),
  mk('Battle mage', 'A powerful user of arcane magic', 'Magic users', 12, 40, '9d8', '6', [9, 14, 11, 17, 12, 11], { saves: { int: 6, wis: 4 }, skills: { arcana: 6, history: 6 }, languages: 'Four languages', traits: [casts('9th', 14, 6, 'It knows fire bolt, light, mage hand, detect magic, mage armor, magic missile, shield, misty step, suggestion, counterspell, fireball, fly, greater invisibility, ice storm and cone of cold.')], actions: [melee('Dagger', 5, '1d4+2', 'piercing', 'Melee or thrown attack. Reach 5 feet or range 20/60 feet, one target.')] }),
];

/** Creatures from the monster book: its numbers, with short notes that were written for this app. */
export const MONSTERS: Statblock[] = (book as unknown as Omit<Statblock, 'source' | 'faction'>[]).map((m) => ({ ...m, source: MONSTER_BOOK, faction: '' }));
export const STATBLOCKS: Statblock[] = [...MONSTERS, ...PEOPLE];

/** Animal forms from Appendix A of the player book. The numbers use the character’s own abilities. */
export interface Form { id: string; name: string; page: number; level: number; size: string; speed: string; ac: number; plus: Ability[]; save?: Ability; text: string; attacks: { name: string; dice: string; type: string; ability: Ability | 'best'; prof: 'hit' | 'damage' }[] }
const hit = (name: string, dice: string, type: string, ability: Ability | 'best', prof: 'hit' | 'damage' = 'hit') => ({ name, dice, type, ability, prof });
export const FORMS: Form[] = [
  { id: 'cat', name: 'Cat form', page: 207, level: 2, size: 'Medium', speed: '40 ft, climb 40 ft', ac: 12, plus: ['dex'], save: 'dex', text: 'You can see in the dark for 60 feet. You have advantage on Perception checks that use smell, and on Stealth checks in dim light or behind leaves. Pounce: if you move 20 feet straight at an enemy and then hit with your claws, it makes a Strength save. A failure knocks it prone and adds 1d8 damage.', attacks: [hit('Claws', '1d8', 'slashing', 'dex'), hit('Bite', '1d10', 'piercing', 'dex', 'damage')] },
  { id: 'bear', name: 'Bear form', page: 207, level: 2, size: 'Large', speed: '30 ft, climb 20 ft', ac: 12, plus: ['dex', 'con'], save: 'dex', text: 'You have more hit points in this form: twice your druid level. You have advantage on Perception checks that use smell. Charge: if you move 20 feet straight at an enemy and then hit with your claws, you deal 1d6 more damage. The enemy makes a Strength save or cannot move this round.', attacks: [hit('Claws', '1d6', 'slashing', 'dex'), hit('Bite', '2d4', 'piercing', 'dex', 'damage')] },
  { id: 'moonkin', name: 'Moonkin form', page: 208, level: 2, size: 'Medium', speed: '30 ft', ac: 11, plus: ['dex', 'wis'], text: 'You can cast druid spells and hold objects in this form, but your spells cannot heal. When a damage die of your spell shows a 1, you can roll it again. You can see in the dark for 60 feet, and have advantage on Perception checks that use sight.', attacks: [hit('Beak', '1d6', 'piercing', 'str'), hit('Talons', '1d4', 'slashing', 'dex')] },
  { id: 'travel', name: 'Travel form', page: 208, level: 6, size: 'Medium', speed: '50 ft', ac: 12, plus: ['dex'], text: 'You can Dash as a bonus action. The improved form has a speed of 60 feet and 1 more Armour Class. It can also carry a Medium rider.', attacks: [hit('Hooves', '2d4', 'bludgeoning', 'str')] },
  { id: 'aquatic', name: 'Aquatic form', page: 207, level: 6, size: 'Medium', speed: '5 ft, swim 50 ft', ac: 11, plus: ['dex'], text: 'You can breathe air and water. You sense things within 60 feet without sight (blindsight).', attacks: [hit('Bite', '1d8', 'piercing', 'str')] },
  { id: 'flight', name: 'Flight form', page: 207, level: 9, size: 'Medium', speed: '10 ft, fly 70 ft', ac: 10, plus: ['dex'], text: 'You do not cause opportunity attacks when you fly away. You have advantage on Perception checks that use sight.', attacks: [hit('Beak', '2d4', 'piercing', 'best'), hit('Talons', '2d6', 'slashing', 'best')] },
];

export const XP_BY_CR: Record<string, string> = {
  '0': '10', '1/8': '25', '1/4': '50', '1/2': '100', '1': '200', '2': '450', '3': '700', '4': '1,100', '5': '1,800', '6': '2,300', '7': '2,900',
  '8': '3,900', '9': '5,000', '10': '5,900', '11': '7,200', '12': '8,400', '13': '10,000', '14': '11,500', '15': '13,000', '16': '15,000', '17': '18,000', '18': '20,000', '19': '22,000', '20': '25,000',
};
