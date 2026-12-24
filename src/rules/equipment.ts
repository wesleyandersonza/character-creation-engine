import type { Ability } from './types';

export interface Weapon {
  id: string; name: string; group: 'Simple' | 'Martial' | 'Racial' | 'Exotic' | 'Firearm';
  dice: string; type: string; props: string[]; cost: string; weight: number;
  /** Normal and long range in feet, for ranged and thrown weapons. */
  range?: [number, number]; ranged?: boolean; versatile?: string;
  /** How weapon proficiency lists name it, when a class is proficient with this weapon only. */
  plural?: string; note?: string; reload?: number; misfire?: number; page?: number;
}
export interface Armor {
  id: string; name: string; type: 'Light' | 'Medium' | 'Heavy' | 'Shield';
  base: number; maxDex: number; str?: number; stealth?: boolean; cost: string; weight: number; note?: string; page?: number;
}
export interface Gear { id: string; name: string; cost: string; weight: number; text?: string; contains?: string[] }

const P = 'Piercing', S = 'Slashing', B = 'Bludgeoning';
const w = (
  id: string, name: string, group: Weapon['group'], dice: string, type: string, props: string,
  cost: string, weight: number, extra: Partial<Weapon> = {},
): Weapon => ({ id, name, group, dice, type, props: props ? props.split(', ') : [], cost, weight, ...extra });

export const WEAPONS: Weapon[] = [
  w('club', 'Club', 'Simple', '1d4', B, 'Light', '1 sp', 2),
  w('dagger', 'Dagger', 'Simple', '1d4', P, 'Finesse, Light, Thrown', '2 gp', 1, { range: [20, 60] }),
  w('greatclub', 'Greatclub', 'Simple', '1d8', B, 'Two-handed', '2 sp', 10),
  w('handaxe', 'Handaxe', 'Simple', '1d6', S, 'Light, Thrown', '5 gp', 2, { range: [20, 60] }),
  w('javelin', 'Javelin', 'Simple', '1d6', P, 'Thrown', '5 sp', 2, { range: [30, 120] }),
  w('light-hammer', 'Light hammer', 'Simple', '1d4', B, 'Light, Thrown', '2 gp', 2, { range: [20, 60] }),
  w('mace', 'Mace', 'Simple', '1d6', B, '', '5 gp', 4),
  w('quarterstaff', 'Quarterstaff', 'Simple', '1d6', B, 'Versatile', '2 sp', 4, { versatile: '1d8' }),
  w('sickle', 'Sickle', 'Simple', '1d4', S, 'Light', '1 gp', 2),
  w('spear', 'Spear', 'Simple', '1d6', P, 'Thrown, Versatile', '1 gp', 3, { range: [20, 60], versatile: '1d8' }),
  w('light-crossbow', 'Light crossbow', 'Simple', '1d8', P, 'Ammunition, Loading, Two-handed', '25 gp', 5, { range: [80, 320], ranged: true }),
  w('dart', 'Dart', 'Simple', '1d4', P, 'Finesse, Thrown', '5 cp', 0.25, { range: [20, 60], ranged: true }),
  w('shortbow', 'Shortbow', 'Simple', '1d6', P, 'Ammunition, Two-handed', '25 gp', 2, { range: [80, 320], ranged: true }),
  w('sling', 'Sling', 'Simple', '1d4', B, 'Ammunition', '1 sp', 0, { range: [30, 120], ranged: true }),
  w('battleaxe', 'Battleaxe', 'Martial', '1d8', S, 'Versatile', '10 gp', 4, { versatile: '1d10' }),
  w('flail', 'Flail', 'Martial', '1d8', B, '', '10 gp', 2),
  w('glaive', 'Glaive', 'Martial', '1d10', S, 'Heavy, Reach, Two-handed', '20 gp', 6),
  w('greataxe', 'Greataxe', 'Martial', '1d12', S, 'Heavy, Two-handed', '30 gp', 7),
  w('greatsword', 'Greatsword', 'Martial', '2d6', S, 'Heavy, Two-handed', '50 gp', 6),
  w('halberd', 'Halberd', 'Martial', '1d10', S, 'Heavy, Reach, Two-handed', '20 gp', 6),
  w('lance', 'Lance', 'Martial', '1d12', P, 'Reach, Special', '10 gp', 6, { note: 'You have disadvantage when the target is within 5 feet. You need two hands when you are not riding.' }),
  w('longsword', 'Longsword', 'Martial', '1d8', S, 'Versatile', '15 gp', 3, { versatile: '1d10', plural: 'Longswords' }),
  w('maul', 'Maul', 'Martial', '2d6', B, 'Heavy, Two-handed', '10 gp', 10),
  w('morningstar', 'Morningstar', 'Martial', '1d8', P, '', '15 gp', 4),
  w('pike', 'Pike', 'Martial', '1d10', P, 'Heavy, Reach, Two-handed', '5 gp', 18),
  w('rapier', 'Rapier', 'Martial', '1d8', P, 'Finesse', '25 gp', 2, { plural: 'Rapiers' }),
  w('scimitar', 'Scimitar', 'Martial', '1d6', S, 'Finesse, Light', '25 gp', 3, { plural: 'Scimitars' }),
  w('shortsword', 'Shortsword', 'Martial', '1d6', P, 'Finesse, Light', '10 gp', 2, { plural: 'Shortswords' }),
  w('trident', 'Trident', 'Martial', '1d6', P, 'Thrown, Versatile', '5 gp', 4, { range: [20, 60], versatile: '1d8' }),
  w('war-pick', 'War pick', 'Martial', '1d8', P, '', '5 gp', 2),
  w('warhammer', 'Warhammer', 'Martial', '1d8', B, 'Versatile', '15 gp', 2, { versatile: '1d10' }),
  w('whip', 'Whip', 'Martial', '1d4', S, 'Finesse, Reach', '2 gp', 3),
  w('blowgun', 'Blowgun', 'Martial', '1', P, 'Ammunition, Loading', '10 gp', 1, { range: [25, 100], ranged: true }),
  w('hand-crossbow', 'Hand crossbow', 'Martial', '1d6', P, 'Ammunition, Light, Loading', '75 gp', 3, { range: [30, 120], ranged: true, plural: 'Hand crossbows' }),
  w('heavy-crossbow', 'Heavy crossbow', 'Martial', '1d10', P, 'Ammunition, Heavy, Loading, Two-handed', '50 gp', 18, { range: [100, 400], ranged: true }),
  w('longbow', 'Longbow', 'Martial', '1d8', P, 'Ammunition, Heavy, Two-handed', '50 gp', 2, { range: [150, 600], ranged: true }),
  w('net', 'Net', 'Martial', '0', B, 'Special, Thrown', '1 gp', 3, { range: [5, 15], ranged: true, note: 'A Large or smaller creature that you hit is restrained. It can use its action to break free with a DC 10 Strength check.' }),
  w('moon-sword', 'Kaldorei moon sword', 'Racial', '1d8', S, 'Versatile', '15 gp', 4, { versatile: '2d6', page: 175 }),
  w('moonglaive', 'Kaldorei moonglaive', 'Racial', '1d6', S, 'Finesse, Light, Thrown', '20 gp', 3, { range: [20, 60], page: 175 }),
  w('sindorei-warblade', 'Sin’dorei warblade', 'Racial', '1d10', S, 'Finesse, Two-handed', '25 gp', 5, { page: 175 }),
  w('tauren-totem', 'Tauren war-totem', 'Racial', '2d8', B, 'Heavy, Two-handed', '20 gp', 45, { page: 175, plural: 'Tauren totems' }),
  w('orc-warclaw', 'Orc warclaw', 'Racial', '1d6', S, 'Light, Special', '20 gp', 2, { page: 175, note: 'You wear it on your hand. It takes an action to put on or remove, and nobody can disarm you. That hand can still cast spells and use objects, but it cannot hold a weapon or a shield.' }),
  w('warglaive', 'Warglaive', 'Exotic', '1d8', S, 'Finesse, Special, Thrown', '150 gp', 2, { range: [20, 60], page: 175, plural: 'Warglaives', note: 'After you throw it, it returns to your hand at the end of your turn.' }),
  w('twinblade', 'Twinblade', 'Exotic', '2d4', S, 'Special, Two-handed', '300 gp', 3, { page: 175, plural: 'Twinblades', note: 'After you attack with it, you can use a bonus action to strike with the other end. This deals 1d4 damage.' }),
  w('blunderbuss', 'Blunderbuss', 'Firearm', '2d8', P, 'Ammunition, Loading, Two-handed', '300 gp', 10, { range: [15, 60], ranged: true, page: 175 }),
  w('musket', 'Musket', 'Firearm', '1d12', P, 'Ammunition, Loading, Two-handed', '300 gp', 10, { range: [50, 150], ranged: true, page: 175 }),
  w('pistol', 'Pistol', 'Firearm', '1d8', P, 'Ammunition, Light, Reload', '150 gp', 3, { range: [30, 90], ranged: true, page: 175, note: 'While it is loaded, you can use it in two-weapon fighting.' }),
];
/** Items from an earlier version of this app. Saved characters can keep them, but nobody can add new ones. */
const OLD_WEAPONS: Weapon[] = [
  w('pepperbox', 'Pepperbox', 'Firearm', '2d4', P, 'Ammunition, Reload, Misfire', '350 gp', 5, { range: [80, 320], ranged: true, reload: 4, misfire: 2, note: 'This weapon is from an earlier version of this app.' }),
  w('revolver', 'Revolver', 'Firearm', '1d10', P, 'Ammunition, Reload, Misfire', '525 gp', 6, { range: [120, 380], ranged: true, reload: 6, misfire: 1, note: 'This weapon is from an earlier version of this app.' }),
  w('rifle', 'Rifle', 'Firearm', '2d6', P, 'Ammunition, Two-handed, Reload, Misfire', '600 gp', 10, { range: [300, 600], ranged: true, reload: 8, misfire: 2, note: 'This weapon is from an earlier version of this app.' }),
  w('scattergun', 'Scattergun', 'Firearm', '2d10', P, 'Ammunition, Reload, Misfire', '400 gp', 12, { range: [30, 90], ranged: true, reload: 1, misfire: 3, note: 'This weapon is from an earlier version of this app.' }),
];

export const PROPERTIES: Record<string, string> = {
  Ammunition: 'You need ammunition, such as arrows, to make a ranged attack with this weapon. After a fight, you can spend a minute to find half of the arrows or bolts that you used.',
  Finesse: 'You may use Strength or Dexterity for attack and damage rolls. The sheet uses the higher one for you.',
  Heavy: 'Small creatures have disadvantage on attack rolls with this weapon.',
  Light: 'This weapon is easy to hold in one hand. When you attack with one light weapon, you can use a bonus action to attack with a second light weapon in your other hand.',
  Loading: 'You can fire this weapon only once each time you use an action, bonus action or reaction to attack.',
  Reach: 'This weapon can hit creatures 5 feet further away than usual.',
  Special: 'This weapon has its own rule. Read the note for this weapon.',
  Thrown: 'You can throw this weapon to make a ranged attack. You use the same ability as you would in melee.',
  'Two-handed': 'You need both hands to attack with this weapon.',
  Versatile: 'You can hold this weapon in one or two hands. It deals more damage when you use two hands.',
  Reload: 'After a shot, you must use an action or a bonus action to load this weapon again.',
  Misfire: 'This weapon can jam. Ask your GM how to repair it.',
};

const a = (id: string, name: string, type: Armor['type'], base: number, maxDex: number, cost: string, weight: number, extra: Partial<Armor> = {}): Armor => ({ id, name, type, base, maxDex, cost, weight, ...extra });
export const ARMOR: Armor[] = [
  a('padded', 'Padded', 'Light', 11, 99, '5 gp', 8, { stealth: true }),
  a('leather', 'Leather', 'Light', 11, 99, '10 gp', 10),
  a('studded-leather', 'Studded leather', 'Light', 12, 99, '45 gp', 13),
  a('hide', 'Hide', 'Medium', 12, 2, '10 gp', 12),
  a('chain-shirt', 'Chain shirt', 'Medium', 13, 2, '50 gp', 20),
  a('scale-mail', 'Scale mail', 'Medium', 14, 2, '50 gp', 45, { stealth: true }),
  a('breastplate', 'Breastplate', 'Medium', 14, 2, '400 gp', 20),
  a('half-plate', 'Half plate', 'Medium', 15, 2, '750 gp', 40, { stealth: true }),
  a('ring-mail', 'Ring mail', 'Heavy', 14, 0, '30 gp', 40, { stealth: true }),
  a('chain-mail', 'Chain mail', 'Heavy', 16, 0, '75 gp', 55, { str: 13, stealth: true }),
  a('splint', 'Splint', 'Heavy', 17, 0, '200 gp', 60, { str: 15, stealth: true }),
  a('plate', 'Plate', 'Heavy', 18, 0, '1,500 gp', 65, { str: 15, stealth: true }),
  a('shield', 'Shield', 'Shield', 2, 0, '10 gp', 6),
];
const OLD_ARMOR: Armor[] = [
  a('buckler', 'Buckler', 'Shield', 1, 0, '5 gp', 2, { note: 'You can hold an item in the same hand. If you use that hand for an action or bonus action, you lose the +1 until your next turn starts.' }),
  a('tower-shield', 'Tower shield', 'Shield', 2, 0, '25 gp', 24, { str: 15, stealth: true, note: 'You use your Strength modifier in place of your Dexterity modifier for Armour Class.' }),
];

const g = (id: string, name: string, cost: string, weight: number, text?: string, contains?: string[]): Gear => ({ id, name, cost, weight, text, contains });
export const GEAR: Gear[] = [
  g('arrows', 'Arrows (20)', '1 gp', 1, 'Ammunition for bows.'),
  g('bolts', 'Crossbow bolts (20)', '1 gp', 1.5, 'Ammunition for crossbows.'),
  g('sling-bullets', 'Sling bullets (20)', '4 cp', 1.5, 'Ammunition for a sling.'),
  g('flintlock-bullets', 'Pistol or musket balls (20)', '4 gp', 2, 'Ammunition for a pistol or a musket.'),
  g('blunderbuss-shot', 'Blunderbuss shot (20)', '8 gp', 2, 'Ammunition for a blunderbuss.'),
  g('ammo-pouch', 'Ammo pouch', '1 gp', 0.5, 'A leather bag that holds 60 rounds for firearms.'),
  g('libram', 'Libram', '10 gp', 5, 'A holy book. With it, a paladin can cast spells while they hold a weapon and a shield.'),
  g('shamanic-totem', 'Shamanic totem', '5 gp', 3, 'With it, a shaman can cast spells while they hold a weapon and a shield.'),
  g('healing-potion', 'Potion of healing', '50 gp', 0.5, 'Use an action to drink it or give it to someone. The person regains 2d4 + 2 hit points.'),
  g('arcane-focus', 'Arcane focus', '10 gp', 1, 'A crystal, orb, rod, staff or wand. You hold it to cast spells in place of cheap material components.'),
  g('druidic-focus', 'Druidic focus', '1 gp', 0, 'A piece of mistletoe, a totem or a staff from a living tree. You hold it to cast druid spells.'),
  g('holy-symbol', 'Holy symbol', '5 gp', 1, 'A sign of your faith. You hold it or show it on a shield to cast spells.'),
  g('component-pouch', 'Component pouch', '25 gp', 2, 'A small bag with the cheap materials that your spells need.'),
  g('spellbook', 'Spellbook', '50 gp', 3, 'The book in which a mage writes the spells that they learn.'),
  g('acid', 'Acid (vial)', '25 gp', 1, 'Use an action to throw it up to 20 feet at a creature. On a hit it deals 2d6 acid damage.'),
  g('alchemists-fire', 'Alchemist’s fire (flask)', '50 gp', 1, 'Use an action to throw it up to 20 feet. On a hit the target takes 1d4 fire damage at the start of each of its turns until it puts out the fire.'),
  g('antitoxin', 'Antitoxin (vial)', '50 gp', 0, 'A person who drinks it has advantage on saves against poison for 1 hour.'),
  g('backpack', 'Backpack', '2 gp', 5, 'Holds 30 pounds of gear.'),
  g('ball-bearings', 'Ball bearings (1,000)', '1 gp', 2, 'Spread them over a 10-foot square. A creature that moves across it makes a DC 10 Dexterity save or falls prone.'),
  g('bedroll', 'Bedroll', '1 gp', 7),
  g('blanket', 'Blanket', '5 sp', 3),
  g('caltrops', 'Caltrops (20)', '1 gp', 2, 'Spread them over a 5-foot square. A creature that enters makes a DC 15 Dexterity save or stops and takes 1 piercing damage.'),
  g('candle', 'Candle', '1 cp', 0, 'Sheds bright light for 5 feet for 1 hour.'),
  g('crowbar', 'Crowbar', '2 gp', 5, 'Gives advantage on Strength checks to force something open.'),
  g('disguise-kit', 'Disguise kit', '25 gp', 3, 'Make-up, hair dye and small props that change how you look.'),
  g('fishing-tackle', 'Fishing tackle', '1 gp', 4),
  g('forgery-kit', 'Forgery kit', '15 gp', 5, 'Paper, inks and seals for copying documents.'),
  g('grappling-hook', 'Grappling hook', '2 gp', 4, 'Tie it to a rope and throw it to climb.'),
  g('hammer', 'Hammer', '1 gp', 3),
  g('healers-kit', 'Healer’s kit', '5 gp', 3, 'It has ten uses. Use an action and one use to make a creature with 0 hit points stable, with no check.'),
  g('herbalism-kit', 'Herbalism kit', '5 gp', 3, 'Tools for finding herbs and making healing potions.'),
  g('holy-water', 'Holy water (flask)', '25 gp', 1, 'Use an action to throw it up to 20 feet. It deals 2d6 radiant damage to a fiend or undead.'),
  g('hunting-trap', 'Hunting trap', '5 gp', 25, 'A creature that steps on it makes a DC 13 Dexterity save or takes 1d4 piercing damage and stops moving.'),
  g('ink-pen', 'Ink and pen', '10 gp', 0),
  g('lantern', 'Hooded lantern', '5 gp', 2, 'Sheds bright light for 30 feet for 6 hours on one flask of oil.'),
  g('lock', 'Lock and key', '10 gp', 1, 'Without the key, someone needs a DC 15 Dexterity check with thieves’ tools to open it.'),
  g('manacles', 'Manacles', '2 gp', 6, 'Escape needs a DC 20 Dexterity check. Breaking them needs a DC 20 Strength check.'),
  g('mess-kit', 'Mess kit', '2 sp', 1, 'A cup, a pan and simple cutlery.'),
  g('mirror', 'Steel mirror', '5 gp', 0.5),
  g('oil', 'Oil (flask)', '1 sp', 1, 'Fuel for a lamp or lantern. You can also throw it. Fire then deals 5 extra fire damage to the target.'),
  g('piton', 'Pitons (10)', '5 sp', 2.5, 'Metal spikes for climbing.'),
  g('playing-cards', 'Playing cards', '5 sp', 0),
  g('poison-basic', 'Basic poison (vial)', '100 gp', 0, 'Use an action to cover one weapon. For 1 minute, a creature that it hits makes a DC 10 Constitution save or takes 1d4 poison damage.'),
  g('poisoners-kit', 'Poisoner’s kit', '50 gp', 2, 'Tools for making and using poisons.'),
  g('rations', 'Rations (1 day)', '5 sp', 2, 'Dry food for one day.'),
  g('rope', 'Hempen rope (50 feet)', '1 gp', 10),
  g('silk-rope', 'Silk rope (50 feet)', '10 gp', 5),
  g('sack', 'Sack', '1 cp', 0.5),
  g('shovel', 'Shovel', '2 gp', 5),
  g('smiths-tools', 'Smith’s tools', '20 gp', 8),
  g('tent', 'Tent for two people', '2 gp', 20),
  g('thieves-tools', 'Thieves’ tools', '25 gp', 1, 'Small tools for opening locks and stopping traps. Use Dexterity, and add your proficiency bonus if you are proficient with them.'),
  g('tinderbox', 'Tinderbox', '5 sp', 1, 'Lights a torch as an action, or another fire in 1 minute.'),
  g('tinkers-tools', 'Tinker’s tools', '50 gp', 10, 'Tools for repairing small machines and firearms.'),
  g('torch', 'Torch', '1 cp', 1, 'Sheds bright light for 20 feet for 1 hour. It deals 1 fire damage if you hit someone with it.'),
  g('travelers-clothes', 'Traveller’s clothes', '2 gp', 4),
  g('common-clothes', 'Common clothes', '5 sp', 3),
  g('fine-clothes', 'Fine clothes', '15 gp', 6),
  g('waterskin', 'Waterskin', '2 sp', 5, 'Holds 4 pints of water.'),
  g('burglars-pack', 'Burglar’s pack', '16 gp', 44.5, undefined, ['Backpack', 'Ball bearings (1,000)', 'String (10 feet)', 'Bell', 'Candles (5)', 'Crowbar', 'Hammer', 'Pitons (10)', 'Hooded lantern', 'Oil (2 flasks)', 'Rations (5 days)', 'Tinderbox', 'Waterskin', 'Hempen rope (50 feet)']),
  g('dungeoneers-pack', 'Dungeoneer’s pack', '12 gp', 61.5, undefined, ['Backpack', 'Crowbar', 'Hammer', 'Pitons (10)', 'Torches (10)', 'Tinderbox', 'Rations (10 days)', 'Waterskin', 'Hempen rope (50 feet)']),
  g('explorers-pack', 'Explorer’s pack', '10 gp', 59, undefined, ['Backpack', 'Bedroll', 'Mess kit', 'Tinderbox', 'Torches (10)', 'Rations (10 days)', 'Waterskin', 'Hempen rope (50 feet)']),
  g('priests-pack', 'Priest’s pack', '19 gp', 24, undefined, ['Backpack', 'Blanket', 'Candles (10)', 'Tinderbox', 'Alms box', 'Incense (2 blocks)', 'Censer', 'Vestments', 'Rations (2 days)', 'Waterskin']),
  g('scholars-pack', 'Scholar’s pack', '40 gp', 10, undefined, ['Backpack', 'Book of knowledge', 'Ink and pen', 'Parchment (10 sheets)', 'Small bag of sand', 'Small knife']),
];

export const getWeapon = (id: string) => [...WEAPONS, ...OLD_WEAPONS].find((x) => x.id === id);
export const getArmor = (id: string) => [...ARMOR, ...OLD_ARMOR].find((x) => x.id === id);
export const getGear = (id: string) => GEAR.find((x) => x.id === id);

export const damageTypes = ['Acid', 'Bludgeoning', 'Cold', 'Fire', 'Force', 'Lightning', 'Necrotic', 'Piercing', 'Poison', 'Psychic', 'Radiant', 'Slashing', 'Thunder'];

/** Is a character with these proficiencies trained with this weapon? */
export function weaponProficient(weapon: Weapon, profs: string[]): boolean {
  const has = (x: string) => profs.some((p) => p.toLowerCase() === x.toLowerCase());
  if (weapon.plural && has(weapon.plural)) return true;
  if (has(weapon.name) || has(`${weapon.name}s`)) return true;
  if (weapon.group === 'Simple') return has('Simple weapons');
  if (weapon.group === 'Martial') return has('Martial weapons');
  if (weapon.group === 'Firearm') return has('Firearms');
  return weapon.group === 'Racial' && (has('Racial weapons') || has('Martial weapons'));
}
export function armorProficient(armor: Armor, profs: string[]): boolean {
  const has = (x: string) => profs.some((p) => p.toLowerCase() === x);
  if (armor.type === 'Shield') return has('shields');
  return has('all armour') || has(`${armor.type.toLowerCase()} armour`);
}
export function weaponAbility(weapon: Weapon, mod: Record<Ability, number>): Ability {
  if (weapon.props.includes('Finesse')) return mod.dex >= mod.str ? 'dex' : 'str';
  return weapon.ranged ? 'dex' : 'str';
}
