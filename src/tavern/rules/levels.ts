/**
 * What the classes and subclasses give from level 2 to level 20. The features of level 1 are in classes.ts.
 * Each line has the level, the name, the page in the book and a short summary that was written for this app.
 */
import { ALL_SKILLS, toolIds, type ChoiceDef, type Fx, type Opt } from './model';

export interface Row { level: number; name: string; page: number; text: string; fx?: Fx | ((level: number) => Fx) }
type Table = (level: number) => [string, string][];
export interface SubLevels { up: Row[]; choices?: (level: number) => ChoiceDef[]; table?: Table; /** Spells that a character always has, by the level of the class. */ always?: Record<number, string>; /** Spells that the patron adds to the list of the warlock. */ list?: string }
export interface ClassLevels { up: Row[]; choices?: (level: number, sub?: string) => ChoiceDef[]; table?: Table; asi?: number[]; subs: Record<string, SubLevels> }

const rows = (text: string, fx: Record<string, Row['fx']> = {}): Row[] => text.trim().split('\n').map((l) => { const [level, name, page, t] = l.trim().split('|'); return { level: Number(level), name, page: Number(page), text: t, fx: fx[name] }; });
const from = (level: number, steps: [number, number][]) => steps.filter(([l]) => l <= level).at(-1)?.[1] ?? 0;
const opts = (text: string): Opt[] => text.trim().split('\n').map((l) => { const [name, t, need] = l.trim().split('|'), min = /\d+/.exec(need ?? '')?.[0], other = need?.replace(/\d+/, '').trim(); return { id: name.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-'), name, text: t, ...(min && { min: Number(min) }), ...(other && { need: other }) }; });
const other = (id: string, name: string, count: number, page: number, options: Opt[], help?: string): ChoiceDef[] => (count > 0 ? [{ id, kind: 'other', name, count, page, options, help }] : []);
const STYLE = (...only: string[]) => STYLES.filter((o) => only.includes(o.id));
export const STYLES: Opt[] = [
  { id: 'archery', name: 'Archery', text: 'Your attack rolls with ranged weapons are 2 higher.', fx: { rangedHit: 2 } }, { id: 'defense', name: 'Defence', text: 'Your Armour Class is 1 higher while you wear armour.', fx: { acArmor: 1 } },
  { id: 'dueling', name: 'Duelling', text: 'You deal 2 more damage with a melee weapon in one hand, if you hold no other weapon.', fx: { duel: 2 } }, { id: 'great', name: 'Great Weapon Fighting', text: 'When a damage die of your two-handed melee weapon shows 1 or 2, you can roll it again once.' },
  { id: 'protection', name: 'Protection', text: 'While you hold a shield, you can use your reaction to give disadvantage to an attack against someone next to you.' }, { id: 'two', name: 'Two-Weapon Fighting', text: 'When you attack with a second weapon, you add your ability modifier to that damage too.' },
];

export const MANEUVERS = opts(`
Commander’s Strike|Give up one of your attacks and use a bonus action. A friend uses a reaction to attack at once, and adds your superiority die to the damage.
Disarming Attack|Add the die to your damage. The target drops one object of your choice if it fails a Strength save.
Distracting Strike|Add the die to your damage. The next attack against the target by someone else has advantage.
Evasive Footwork|While you move, add the die to your Armour Class until you stop.
Feinting Attack|Use a bonus action to trick a creature next to you. You have advantage on your next attack against it, and add the die to the damage.
Goading Attack|Add the die to your damage. If the target fails a Wisdom save, it has disadvantage on attacks against everyone except you.
Lunging Attack|Your melee attack reaches 5 feet further. Add the die to the damage.
Manoeuvring Attack|Add the die to your damage. A friend can use a reaction to move up to half of their speed without danger from the target.
Menacing Attack|Add the die to your damage. If the target fails a Wisdom save, it is afraid of you until your next turn ends.
Parry|When a melee attack damages you, use your reaction to lower the damage by the die plus your Dexterity modifier.
Precision Attack|Add the die to an attack roll, before or after you roll.
Pushing Attack|Add the die to your damage. You push a target of size Large or smaller up to 15 feet away if it fails a Strength save.
Rally|Use a bonus action to give a friend temporary hit points: the die plus your Charisma modifier.
Riposte|When a creature misses you in melee, use your reaction to attack it. Add the die to the damage.
Sweeping Attack|When you hit in melee, another creature next to the target takes damage equal to the die, if your attack roll would also hit it.
Trip Attack|Add the die to your damage. A target of size Large or smaller falls down if it fails a Strength save.`);
const META = opts(`
Careful Spell|1 point. Some creatures of your choice, up to your Charisma modifier, succeed on their saves against your spell.
Distant Spell|1 point. The range of your spell doubles. A touch spell reaches 30 feet.
Empowered Spell|1 point. Roll some damage dice again, up to your Charisma modifier. You must use the new rolls.
Extended Spell|1 point. Your spell lasts twice as long, up to 24 hours.
Heightened Spell|3 points. One target has disadvantage on its first save against your spell.
Quickened Spell|2 points. You cast a spell with a bonus action instead of an action.
Subtle Spell|1 point. You cast your spell without words and gestures.
Twinned Spell|Points equal to the level of the spell, or 1 for a cantrip. A spell with one target reaches a second target too.`);
const INVOKE = opts(`
Agonizing Blast|Add your Charisma modifier to the damage of eldritch blast.|eldritch-blast
Armor of Shadows|You can cast mage armor on yourself at any time, without a spell slot.
Ascendant Step|You can cast levitate on yourself at any time, without a spell slot.|9
Beast Speech|You can cast speak with animals at any time, without a spell slot.
Beguiling Influence|You are proficient in Deception and Persuasion.
Bewitching Whispers|You can cast compulsion once with a warlock slot, and again after a long rest.|7
Book of Ancient Secrets|You can write rituals in your Book of Shadows. You start with two rituals of level 1 from any class.|tome
Chains of Carceri|You can cast hold monster at any time on a celestial, a fiend or an elemental, once a day on each one.|15 chain
Devil’s Sight|You can see normally in darkness, also in magical darkness, up to 120 feet.
Dreadful Word|You can cast confusion once with a warlock slot, and again after a long rest.|7
Eldritch Sight|You can cast detect magic at any time, without a spell slot.
Eldritch Spear|Your eldritch blast reaches 300 feet.|eldritch-blast
Eyes of the Rune Keeper|You can read all writing.
Fiendish Vigor|You can cast false life on yourself at any time, as a spell of level 1, without a slot.
Gaze of Two Minds|Touch a willing person. Until your next turn ends, you see and hear through their senses.
Lifedrinker|Your pact weapon deals more necrotic damage: your Charisma modifier, at least 1.|12 blade
Mask of Many Faces|You can cast disguise self at any time, without a spell slot.
Master of Myriad Forms|You can cast alter self at any time, without a spell slot.|15
Minions of Chaos|You can cast conjure elemental once with a warlock slot, and again after a long rest.|9
Mire the Mind|You can cast slow once with a warlock slot, and again after a long rest.|5
Misty Visions|You can cast silent image at any time, without a spell slot.
One with Shadows|In dim light or darkness, use your action to become invisible until you move or act.|5
Otherworldly Leap|You can cast jump on yourself at any time, without a spell slot.|9
Repelling Blast|Each hit of your eldritch blast can push the target 10 feet away.|eldritch-blast
Sculptor of Flesh|You can cast polymorph once with a warlock slot, and again after a long rest.|7
Sign of Ill Omen|You can cast bestow curse once with a warlock slot, and again after a long rest.|5
Thief of Five Fates|You can cast bane once with a warlock slot, and again after a long rest.
Thirsting Blade|You can attack two times with your pact weapon when you take the Attack action.|5 blade
Visions of Distant Realms|You can cast arcane eye at any time, without a spell slot.|15
Voice of the Chain Master|You can speak through your familiar, and see and hear through its senses, on the same plane.|chain
Whispers of the Grave|You can cast speak with dead at any time, without a spell slot.|9
Witch Sight|You see the true form of creatures within 30 feet that hide behind magic or change their shape.|15`);
INVOKE.find((o) => o.id === 'beguiling-influence')!.fx = { skills: ['deception', 'persuasion'] };
const PACTS = opts(`
Pact of the Chain|You learn find familiar and can cast it as a ritual. Your familiar can be an imp, a pseudodragon, a quasit or a sprite.
Pact of the Blade|Use your action to create a magical weapon in your hand. You are proficient with it.
Pact of the Tome|You get a Book of Shadows with three cantrips from any class.`);
PACTS.forEach((p, i) => { p.id = ['chain', 'blade', 'tome'][i]; });
const DISCIPLINES = opts(`
Fangs of the Fire Snake|1 ki. Your fists reach 10 feet further and deal fire damage in this turn. For 1 more ki, a hit deals 1d10 more.
Fist of Four Thunders|2 ki. You cast thunderwave.
Fist of Unbroken Air|2 ki. Air hits a creature within 30 feet for 3d10 damage, pushes it 20 feet and throws it down. A Strength save halves the damage.
Rush of the Gale Spirits|2 ki. You cast gust of wind.
Shape the Flowing River|1 ki. You shape water or ice in an area of up to 30 feet.
Sweeping Cinder Strike|2 ki. You cast burning hands.
Water Whip|2 ki. Water hits a creature within 30 feet for 3d10 damage, and pulls it closer or throws it down. A Dexterity save halves the damage.
Clench of the North Wind|3 ki. You cast hold person.|6
Gong of the Summit|3 ki. You cast shatter.|6
Eternal Mountain Defense|5 ki. You cast stoneskin on yourself.|11
Flames of the Phoenix|4 ki. You cast fireball.|11
Mist Stance|4 ki. You cast gaseous form on yourself.|11
Ride the Wind|4 ki. You cast fly on yourself.|11
Breath of Winter|6 ki. You cast cone of cold.|17
River of Hungry Flame|5 ki. You cast wall of fire.|17
Wave of Rolling Earth|6 ki. You cast wall of stone.|17`);
const beasts = (bear: string, eagle: string, wolf: string) => opts(`Bear|${bear}\nEagle|${eagle}\nWolf|${wolf}`);
const LANDS: Record<string, string[]> = {
  Arctic: ['hold-person spike-growth', 'sleet-storm slow', 'freedom-of-movement ice-storm', 'commune-with-nature cone-of-cold'], Coast: ['mirror-image misty-step', 'water-breathing water-walk', 'control-water freedom-of-movement', 'conjure-elemental scrying'], Desert: ['blur silence', 'create-food-and-water protection-from-energy', 'blight hallucinatory-terrain', 'insect-plague wall-of-stone'], Forest: ['barkskin spider-climb', 'call-lightning plant-growth', 'divination freedom-of-movement', 'commune-with-nature tree-stride'],
  Grassland: ['invisibility pass-without-trace', 'daylight haste', 'divination freedom-of-movement', 'dream insect-plague'], Mountain: ['spider-climb spike-growth', 'lightning-bolt meld-into-stone', 'stone-shape stoneskin', 'passwall wall-of-stone'], Swamp: ['darkness acid-arrow', 'water-walk stinking-cloud', 'freedom-of-movement locate-creature', 'insect-plague scrying'], Underdark: ['spider-climb web', 'gaseous-form stinking-cloud', 'greater-invisibility stone-shape', 'cloudkill insect-plague'],
};
/** The circle spells of a druid of the land, by the land of their choice. */
export const landSpells = (land: string): Record<number, string> => { const l = LANDS[Object.keys(LANDS).find((k) => k.toLowerCase() === land) ?? '']; return l ? { 3: l[0], 5: l[1], 7: l[2], 9: l[3] } : {}; };
const five = (a: string, b: string, c: string, d: string, e: string) => ({ 1: a, 3: b, 5: c, 7: d, 9: e }), oath = (a: string, b: string, c: string, d: string, e: string) => ({ 3: a, 5: b, 9: c, 13: d, 17: e });
const strike = (page: number, type: string) => `8|Divine Strike|${page}|Once on each of your turns, your weapon hit deals 1d8 more ${type} damage, or 2d8 from level 14 on.`, potent = (page: number) => `8|Potent Spellcasting|${page}|Add your Wisdom modifier to the damage of your cleric cantrips.`;
const FIEND = opts('Aberrations\nBeasts\nCelestials\nConstructs\nDragons\nElementals\nFey\nFiends\nGiants\nMonstrosities\nOozes\nPlants\nUndead\nTwo kinds of humanoids'), TERRAIN = opts('Arctic\nCoast\nDesert\nForest\nGrassland\nMountain\nSwamp\nUnderdark');
const savant = (page: number, name: string, school: string) => `2|${name} Savant|${page}|Copying a spell of the school of ${school} into your book costs half of the gold and time.`;

export const LEVELS: Record<string, ClassLevels> = {
  barbarian: {
    up: rows(`
2|Reckless Attack|48|On your first attack of a turn, you can choose to attack with advantage in melee with Strength. Until your next turn, attacks against you also have advantage.
2|Danger Sense|48|You have advantage on Dexterity saves against things that you can see, such as traps and spells.
5|Extra Attack|49|When you take the Attack action, you attack two times.
5|Fast Movement|49|Your speed is 10 feet higher without heavy armour.
7|Feral Instinct|49|You have advantage on initiative. If you are surprised, you can still act normally when you start a rage first.
9|Brutal Critical|49|A critical hit in melee deals one more damage die of the weapon. It is two dice from level 13 and three from level 17.
11|Relentless Rage|49|When you fall to 0 hit points in a rage, a Constitution save (DC 10) keeps you at 1. The DC is 5 higher each time, until you rest.
15|Persistent Rage|49|Your rage ends early only if you fall unconscious or want to stop.
18|Indomitable Might|49|Your total on a Strength check is never lower than your Strength score.
20|Primal Champion|49|Your Strength and Constitution are 4 higher. Their highest score is now 24.`, { 'Fast Movement': { speed: 10 }, 'Primal Champion': { champion: true } }),
    table: (l) => [['Rages before a long rest', l >= 20 ? 'No limit' : String(from(l, [[1, 2], [3, 3], [6, 4], [12, 5], [17, 6]]))], ['Extra damage in a rage', `+${from(l, [[1, 2], [9, 3], [16, 4]])}`]],
    subs: {
      berserker: { up: rows(`
3|Frenzy|49|You can go into a frenzy when you rage. On each later turn, you make one more melee attack as a bonus action. You get one level of exhaustion when the rage ends.
6|Mindless Rage|49|You cannot be charmed or frightened while you rage.
10|Intimidating Presence|49|Use your action to frighten a creature within 30 feet, unless it succeeds on a Wisdom save.
14|Retaliation|50|When a creature within 5 feet damages you, you can use your reaction to attack it in melee.`) },
      totem: { up: rows(`
3|Spirit Seeker|50|You can cast beast sense and speak with animals as rituals.
3|Totem Spirit|50|An animal spirit helps you while you rage.
6|Aspect of the Beast|50|An animal gives you a gift that always works.
10|Spirit Walker|50|You can cast commune with nature as a ritual. An animal spirit gives you the answers.
14|Totemic Attunement|50|An animal gives you one more power while you rage.`), always: { 3: 'beast-sense speak-with-animals', 10: 'commune-with-nature' }, choices: (l) => [
        ...other('sub.totem', 'Totem Spirit', l >= 3 ? 1 : 0, 50, beasts('While you rage, you take half damage from everything except psychic damage.', 'While you rage, others have disadvantage on opportunity attacks against you, and you can Dash as a bonus action.', 'While you rage, your friends have advantage on melee attacks against enemies next to you.')),
        ...other('sub.aspect', 'Aspect of the Beast', l >= 6 ? 1 : 0, 50, beasts('You can carry twice as much, and you have advantage on Strength checks to push, pull, lift or break things.', 'You can see clearly up to 1 mile away, and dim light does not make Perception harder for you.', 'You can follow tracks at a fast pace, and move silently at a normal pace.')),
        ...other('sub.attune', 'Totemic Attunement', l >= 14 ? 1 : 0, 50, beasts('While you rage, enemies next to you have disadvantage on attacks against others.', 'While you rage, you can fly as fast as you walk. You fall if you end your turn in the air.', 'While you rage, you can use a bonus action to throw down a creature that you hit in melee.'))] },
    },
  },
  bard: {
    up: rows(`
2|Jack of All Trades|54|Add half of your proficiency bonus to every ability check that does not already use it.
2|Song of Rest|54|Your music helps friends in a short rest. They get back 1d6 more hit points when they use a Hit Die. The die grows at levels 9, 13 and 17.
3|Expertise|54|Your proficiency bonus counts double for two of your skills, and for two more at level 10.
5|Font of Inspiration|54|Your Bardic Inspiration comes back after a short rest too.
6|Countercharm|54|Use your action to perform. Until your next turn ends, friends within 30 feet have advantage on saves against being frightened or charmed.
10|Magical Secrets|54|Two of the spells that you know can come from any class. You get two more at level 14 and at level 18.
20|Superior Inspiration|54|When you roll initiative and have no Bardic Inspiration left, you get one back.`, { 'Jack of All Trades': { jack: true } }),
    table: (l) => [['Bardic Inspiration', `d${from(l, [[1, 6], [5, 8], [10, 10], [15, 12]])}`], ...(l > 1 ? [['Song of Rest', `d${from(l, [[2, 6], [9, 8], [13, 10], [17, 12]])}`] as [string, string]] : [])],
    choices: (l) => (l >= 3 ? [{ id: 'class.expert', kind: 'expert', name: 'Expertise', count: l >= 10 ? 4 : 2, page: 54, help: 'You can choose only skills that you are proficient in.' }] : []),
    subs: {
      lore: { up: rows(`
3|Bonus Proficiencies|54|You learn three skills of your choice.
3|Cutting Words|54|Use your reaction and a Bardic Inspiration to lower an attack roll, a check or a damage roll of a creature within 60 feet by the die.
6|Additional Magical Secrets|55|You learn two more spells from any class.
14|Peerless Skill|55|You can use a Bardic Inspiration for your own ability check.`), choices: (l) => [...(l >= 3 ? [{ id: 'sub.skill', kind: 'skill' as const, name: 'Bonus Proficiencies', count: 3, page: 54, from: ALL_SKILLS }] : [])] },
      valor: { up: rows(`
3|Bonus Proficiencies|55|You can use medium armour, shields and martial weapons well.
3|Combat Inspiration|55|Someone with your Bardic Inspiration can also add the die to weapon damage, or to their Armour Class against one attack.
6|Extra Attack|55|When you take the Attack action, you attack two times.
14|Battle Magic|55|After you cast a bard spell with your action, you can make a weapon attack as a bonus action.`, { 'Bonus Proficiencies': { armor: ['Medium', 'Shield'], weapons: ['Martial'] } }) },
    },
  },
  cleric: {
    up: rows(`
2|Channel Divinity: Turn Undead|59|Use your action to show your holy symbol. Each undead within 30 feet that fails a Wisdom save must run away from you for 1 minute.
5|Destroy Undead|59|Weak undead that fail this save are destroyed. The highest challenge rating is 1/2, and it grows at levels 8, 11, 14 and 17.
10|Divine Intervention|59|Use your action to ask your god for help. Roll d100. If the result is not higher than your level, your god acts. At level 20, this always works.`),
    table: (l) => (l < 2 ? [] : [['Channel Divinity before a rest', String(from(l, [[2, 1], [6, 2], [18, 3]]))], ...(l >= 5 ? [['Destroys undead up to challenge', ({ 0: '1/2' } as Record<number, string>)[from(l, [[5, 0], [8, 1], [11, 2], [14, 3], [17, 4]])] ?? String(from(l, [[8, 1], [11, 2], [14, 3], [17, 4]]))] as [string, string]] : [])]),
    subs: {
      knowledge: { always: five('command identify', 'augury suggestion', 'nondetection speak-with-dead', 'arcane-eye confusion', 'legend-lore scrying'), up: rows(`
2|Channel Divinity: Knowledge of the Ages|59|Use your action to become proficient in one skill or tool for 10 minutes.
6|Channel Divinity: Read Thoughts|59|You read the surface thoughts of a creature within 60 feet if it fails a Wisdom save. Then you can also cast suggestion on it.
${potent(60)}
17|Visions of the Past|60|You think quietly and see what happened to an object or in a place.`) },
      life: { always: five('bless cure-wounds', 'lesser-restoration spiritual-weapon', 'beacon-of-hope revivify', 'death-ward guardian-of-faith', 'mass-cure-wounds raise-dead'), up: rows(`
2|Channel Divinity: Preserve Life|60|Use your action to give back 5 hit points for each cleric level, shared among creatures within 30 feet. Nobody can get more than half of their hit points.
6|Blessed Healer|60|When your spell heals somebody else, you also get back 2 hit points plus the level of the spell.
${strike(60, 'radiant')}
17|Supreme Healing|60|Do not roll dice for healing. Each die gives its highest number.`) },
      light: { always: { ...five('burning-hands faerie-fire', 'flaming-sphere scorching-ray', 'daylight fireball', 'guardian-of-faith wall-of-fire', 'flame-strike scrying') }, up: rows(`
2|Channel Divinity: Radiance of the Dawn|61|Use your action to end magical darkness within 30 feet. Each enemy there takes 2d10 radiant damage plus your cleric level, or half with a Constitution save.
6|Improved Flare|61|You can also use Warding Flare when a creature attacks somebody else.
${potent(61)}
17|Corona of Light|61|Use your action to shine for 1 minute. Enemies in your bright light have disadvantage on saves against fire and radiant spells.`) },
      nature: { always: five('animal-friendship speak-with-animals', 'barkskin spike-growth', 'plant-growth wind-wall', 'dominate-beast grasping-vine', 'insect-plague tree-stride'), up: rows(`
2|Channel Divinity: Charm Animals and Plants|62|Use your action to charm beasts and plants within 30 feet for 1 minute, unless they succeed on a Wisdom save.
6|Dampen Elements|62|When you or a creature within 30 feet takes acid, cold, fire, lightning or thunder damage, use your reaction to halve it.
${strike(62, 'cold, fire or lightning')}
17|Master of Nature|62|You can command the creatures that you charmed with Channel Divinity.`) },
      tempest: { always: five('fog-cloud thunderwave', 'gust-of-wind shatter', 'call-lightning sleet-storm', 'control-water ice-storm', 'destructive-wave insect-plague'), up: rows(`
2|Channel Divinity: Destructive Wrath|62|When you roll lightning or thunder damage, use the highest number instead.
6|Thunderbolt Strike|62|Your lightning damage can push a creature of size Large or smaller up to 10 feet away.
${strike(62, 'thunder')}
17|Stormborn|62|Outdoors, you can fly as fast as you walk.`) },
      trickery: { always: five('charm-person disguise-self', 'mirror-image pass-without-trace', 'blink dispel-magic', 'dimension-door polymorph', 'dominate-person modify-memory'), up: rows(`
2|Channel Divinity: Invoke Duplicity|63|Use your action to create a perfect copy of yourself for 1 minute. You can cast spells from its place, and you have advantage on attacks when both of you stand next to a creature.
6|Channel Divinity: Cloak of Shadows|63|Use your action to become invisible until your next turn ends.
${strike(63, 'poison')}
17|Improved Duplicity|63|You can create up to four copies.`) },
      war: { always: five('divine-favor shield-of-faith', 'magic-weapon spiritual-weapon', 'crusaders-mantle spirit-guardians', 'freedom-of-movement stoneskin', 'flame-strike hold-monster'), up: rows(`
2|Channel Divinity: Guided Strike|63|Add 10 to an attack roll after you see the die.
6|Channel Divinity: War God’s Blessing|63|Use your reaction to add 10 to an attack roll of a creature within 30 feet.
${strike(63, 'weapon')}
17|Avatar of Battle|63|You take half damage from bludgeoning, piercing and slashing of nonmagical weapons.`) },
    },
  },
  druid: {
    up: rows(`
2|Wild Shape|66|Use your action to become a beast that you have seen, for a number of hours equal to half of your level. You have its hit points and body, and keep your mind. You can do this two times, and again after a short or long rest.
18|Timeless Body|67|You age only 1 year for every 10 years.
18|Beast Spells|67|You can cast many of your druid spells in your beast shape.
20|Archdruid|67|You can use Wild Shape without a limit. Your spells need no words, gestures or simple materials.`),
    table: (l) => (l < 2 ? [] : [['Highest challenge of the beast', l >= 8 ? '1' : l >= 4 ? '1/2' : '1/4'], ['Beast can', l >= 8 ? 'walk, swim and fly' : l >= 4 ? 'walk and swim' : 'walk']]),
    subs: {
      land: { up: rows(`
2|Bonus Cantrip|68|You know one more druid cantrip.
2|Natural Recovery|68|Once a day, after a short rest, you get back spell slots. Their levels together can be up to half of your druid level, rounded up.
3|Circle Spells|68|Your land gives you spells that are always prepared. They do not count as your prepared spells.
6|Land’s Stride|69|Difficult ground and plants do not slow you down, and you have advantage on saves against magical plants.
10|Nature’s Ward|69|Elementals and fey cannot charm or frighten you. You are immune to poison and disease.
14|Nature’s Sanctuary|69|Beasts and plants must succeed on a Wisdom save before they can attack you.`), choices: (l) => other('sub.land', 'Your land', l >= 3 ? 1 : 0, 68, TERRAIN) },
      moon: { up: rows(`
2|Combat Wild Shape|69|You can use Wild Shape as a bonus action. In beast shape, a spell slot gives back 1d8 hit points for each level.
2|Circle Forms|69|You can become a beast of challenge rating 1. From level 6 on, it is a third of your druid level.
6|Primal Strike|69|Your attacks in beast shape count as magical.
10|Elemental Wild Shape|69|For two uses of Wild Shape, you can become an air, earth, fire or water elemental.
14|Thousand Forms|69|You can cast alter self at any time.`), always: { 14: 'alter-self' } },
    },
  },
  fighter: {
    asi: [4, 6, 8, 12, 14, 16, 19],
    up: rows(`
2|Action Surge|72|Take one more action on your turn. You can do this once, and again after a short or long rest. From level 17 on, you can do it two times.
5|Extra Attack|72|When you take the Attack action, you attack two times. It is three times from level 11, and four times at level 20.
9|Indomitable|72|Roll a failed saving throw again. You can do this once, two times from level 13 and three times from level 17, and again after a long rest.`),
    table: (l) => [...(l >= 5 ? [['Attacks in one action', String(from(l, [[5, 2], [11, 3], [20, 4]]))] as [string, string]] : []), ...(l >= 2 ? [['Action Surge before a rest', l >= 17 ? '2' : '1'] as [string, string]] : []), ...(l >= 9 ? [['Indomitable before a long rest', String(from(l, [[9, 1], [13, 2], [17, 3]]))] as [string, string]] : [])],
    subs: {
      champion: { up: rows(`
3|Improved Critical|72|Your weapon attacks are a critical hit on a roll of 19 or 20.
7|Remarkable Athlete|72|Add half of your proficiency bonus to Strength, Dexterity and Constitution checks that do not already use it. You also jump further.
10|Additional Fighting Style|73|You learn a second fighting style.
15|Superior Critical|73|Your weapon attacks are a critical hit on a roll of 18 to 20.
18|Survivor|73|At the start of your turn, you get back 5 hit points plus your Constitution modifier if you have half of your hit points or fewer.`, { 'Remarkable Athlete': { athlete: true } }), choices: (l) => other('sub.style', 'Additional Fighting Style', l >= 10 ? 1 : 0, 73, STYLES, 'Choose another style than your first one.') },
      battlemaster: { up: rows(`
3|Combat Superiority|73|You know special moves, called manoeuvres. Each one uses a superiority die. You get the dice back after a short or long rest.
3|Student of War|73|You learn to use one kind of artisan’s tools.
7|Know Your Enemy|73|Watch a creature for 1 minute to learn if it is better than you in two things.
15|Relentless|74|When you roll initiative and have no superiority dice left, you get one back.`), choices: (l) => (l < 3 ? [] : [...other('sub.maneuver', 'Manoeuvres', from(l, [[3, 3], [7, 5], [10, 7], [15, 9]]), 74, MANEUVERS), { id: 'sub.tool', kind: 'tool', name: 'Student of War', count: 1, page: 73, from: toolIds('artisan') }]), table: (l) => (l < 3 ? [] : [['Superiority dice', `${from(l, [[3, 4], [7, 5], [15, 6]])}d${from(l, [[3, 8], [10, 10], [18, 12]])}`]]) },
      eldritch: { up: rows(`
3|Spellcasting|75|You learn spells of the wizard and cast them with Intelligence. Most of them are from the schools of abjuration and evocation.
3|Weapon Bond|75|You connect yourself with up to two weapons. Nobody can disarm you, and a bonus action brings the weapon to your hand.
7|War Magic|75|After you cast a cantrip with your action, you can make a weapon attack as a bonus action.
10|Eldritch Strike|75|A creature that you hit has disadvantage on its next save against your spell, until your next turn ends.
15|Arcane Charge|75|When you use Action Surge, you can teleport up to 30 feet.
18|Improved War Magic|75|After you cast a spell with your action, you can make a weapon attack as a bonus action.`) },
    },
  },
  monk: {
    up: rows(`
2|Ki|78|You have ki points for special moves. They come back after a short or long rest. For 1 point, you can hit two times with your fists as a bonus action (Flurry of Blows), Dodge as a bonus action (Patient Defence), or Dash or Disengage as a bonus action (Step of the Wind).
2|Unarmoured Movement|78|You are faster without armour and shield: 10 feet at level 2, and up to 30 feet at level 18. From level 9 on, you can run on walls and water.
3|Deflect Missiles|78|Use your reaction to lower the damage of a ranged weapon attack by 1d10 plus your Dexterity modifier and your level. If nothing is left, you catch it and can throw it back for 1 ki.
4|Slow Fall|78|Use your reaction to lower falling damage by five times your level.
5|Extra Attack|79|When you take the Attack action, you attack two times.
5|Stunning Strike|79|When you hit in melee, spend 1 ki. The target is stunned until your next turn ends if it fails a Constitution save.
6|Ki-Empowered Strikes|79|Your fists count as magical.
7|Evasion|79|When a Dexterity save halves damage, you take none if you succeed, and half if you fail.
7|Stillness of Mind|79|Use your action to stop being charmed or frightened.
10|Purity of Body|79|You are immune to disease and poison.
13|Tongue of the Sun and Moon|79|You understand all spoken languages, and everyone with a language understands you.
14|Diamond Soul|79|You are proficient in all saving throws. For 1 ki, you can roll a failed save again.
15|Timeless Body|79|You do not become weak with age, and you need no food or water.
18|Empty Body|79|For 4 ki, you become invisible for 1 minute and take half damage from everything except force. For 8 ki, you can cast astral projection.
20|Perfect Self|79|When you roll initiative and have no ki left, you get 4 points back.`, { 'Unarmoured Movement': (l) => ({ fast: from(l, [[2, 10], [6, 15], [10, 20], [14, 25], [18, 30]]) }), 'Diamond Soul': { saves: ['str', 'dex', 'con', 'int', 'wis', 'cha'] }, 'Purity of Body': { resist: ['poison (immune)'] } }),
    table: (l) => [['Martial Arts die', `d${from(l, [[1, 4], [5, 6], [11, 8], [17, 10]])}`], ...(l > 1 ? [['Ki points', String(l)] as [string, string]] : [])],
    subs: {
      hand: { up: rows(`
3|Open Hand Technique|79|When you hit with Flurry of Blows, you can also throw the target down, push it 15 feet, or stop its reactions.
6|Wholeness of Body|79|Use your action to get back hit points: three times your level. You can do this once, and again after a long rest.
11|Tranquility|80|After a long rest, you have the effect of sanctuary until your next long rest.
17|Quivering Palm|80|For 3 ki, your hit leaves deadly vibrations in a creature. Later, your action can end them: it falls to 0 hit points, or takes 10d10 damage with a Constitution save.`) },
      shadow: { up: rows(`
3|Shadow Arts|80|For 2 ki, you can cast darkness, darkvision, pass without trace or silence. You also know minor illusion.
6|Shadow Step|80|In dim light or darkness, use a bonus action to teleport up to 60 feet to another dark place.
11|Cloak of Shadows|80|In dim light or darkness, use your action to become invisible until you attack, cast a spell or go into bright light.
17|Opportunist|80|When someone else hits a creature next to you, use your reaction to attack it.`), always: { 3: 'minor-illusion' } },
      elements: { up: rows(`
3|Disciple of the Elements|80|You know magical disciplines that use ki. You always know Elemental Attunement, which makes small effects with air, earth, fire and water.`), choices: (l) => other('sub.discipline', 'Elemental Disciplines', from(l, [[3, 1], [6, 2], [11, 3], [17, 4]]), 81, DISCIPLINES) },
    },
  },
  paladin: {
    up: rows(`
2|Fighting Style|84|You have a special way to fight.
2|Spellcasting|84|You cast spells with Charisma. You prepare your spells each day from the complete list of the paladin.
2|Divine Smite|85|When you hit in melee, use a spell slot to deal 2d8 more radiant damage, and 1d8 more for each slot level above 1. Fiends and undead take 1d8 more.
3|Divine Health|85|You are immune to disease.
3|Channel Divinity|85|Your oath gives you two powers. You can use one of them once, and again after a short or long rest.
5|Extra Attack|85|When you take the Attack action, you attack two times.
6|Aura of Protection|85|You and friends within 10 feet add your Charisma modifier (at least 1) to all saving throws. The distance is 30 feet at level 18.
10|Aura of Courage|85|You and friends within 10 feet cannot be frightened. The distance is 30 feet at level 18.
11|Improved Divine Smite|85|Every hit with a melee weapon deals 1d8 more radiant damage.
14|Cleansing Touch|85|Use your action to end a spell on yourself or a willing creature. You can do this as many times as your Charisma modifier, and again after a long rest.`, { 'Aura of Protection': { aura: true } }),
    table: (l) => [['Lay on Hands', `${l * 5} hit points`]], choices: (l) => other('class.style', 'Fighting Style', l >= 2 ? 1 : 0, 84, STYLE('defense', 'dueling', 'great', 'protection')),
    subs: {
      devotion: { always: oath('protection-from-evil-and-good sanctuary', 'lesser-restoration zone-of-truth', 'beacon-of-hope dispel-magic', 'freedom-of-movement guardian-of-faith', 'commune flame-strike'), up: rows(`
3|Channel Divinity: Sacred Weapon|86|For 1 minute, add your Charisma modifier to the attack rolls of one weapon. It shines and counts as magical.
3|Channel Divinity: Turn the Unholy|86|Fiends and undead within 30 feet must run away for 1 minute, unless they succeed on a Wisdom save.
7|Aura of Devotion|86|You and friends within 10 feet cannot be charmed. The distance is 30 feet at level 18.
15|Purity of Spirit|86|You always have the effect of protection from evil and good.
20|Holy Nimbus|86|Use your action to shine for 1 minute. Enemies near you take 10 radiant damage at the start of their turn. You can do this once, and again after a long rest.`) },
      ancients: { always: oath('ensnaring-strike speak-with-animals', 'moonbeam misty-step', 'plant-growth protection-from-energy', 'ice-storm stoneskin', 'commune-with-nature tree-stride'), up: rows(`
3|Channel Divinity: Nature’s Wrath|87|Vines hold a creature within 10 feet, unless it succeeds on a Strength or Dexterity save.
3|Channel Divinity: Turn the Faithless|87|Fey and fiends within 30 feet must run away for 1 minute, unless they succeed on a Wisdom save.
7|Aura of Warding|87|You and friends within 10 feet take half damage from spells. The distance is 30 feet at level 18.
15|Undying Sentinel|87|When you fall to 0 hit points, you can stay at 1 instead. You can do this once, and again after a long rest. You also do not become weak with age.
20|Elder Champion|87|For 1 minute, you get back 10 hit points each turn, cast paladin spells faster, and enemies near you have disadvantage on saves against your magic. You can do this once, and again after a long rest.`) },
      vengeance: { always: oath('bane hunters-mark', 'hold-person misty-step', 'haste protection-from-energy', 'banishment dimension-door', 'hold-monster scrying'), up: rows(`
3|Channel Divinity: Abjure Enemy|88|Frighten a creature within 60 feet and stop its movement, unless it succeeds on a Wisdom save.
3|Channel Divinity: Vow of Enmity|88|Use a bonus action to have advantage on attacks against one creature for 1 minute.
7|Relentless Avenger|88|When you hit with an opportunity attack, you can move up to half of your speed at once.
15|Soul of Vengeance|88|When the target of your vow attacks, use your reaction to attack it.
20|Avenging Angel|88|For 1 hour, you have wings and fly 60 feet, and enemies near you can become frightened. You can do this once, and again after a long rest.`) },
    },
  },
  ranger: {
    up: rows(`
2|Fighting Style|91|You have a special way to fight.
2|Spellcasting|91|You cast spells with Wisdom. You know a small number of spells.
3|Primeval Awareness|92|Use your action and a spell slot to feel if certain kinds of creatures are within 1 mile, or 6 miles in your favoured terrain.
5|Extra Attack|92|When you take the Attack action, you attack two times.
8|Land’s Stride|92|Difficult ground and plants do not slow you down, and you have advantage on saves against magical plants.
10|Hide in Plain Sight|92|Hide against a wall or a tree with 1 minute of work. You get +10 on Stealth checks while you do not move.
14|Vanish|92|You can Hide as a bonus action, and nobody can follow your tracks without magic.
18|Feral Senses|92|You fight well against creatures that you cannot see, and you notice invisible creatures within 30 feet.
20|Foe Slayer|92|Once on each of your turns, add your Wisdom modifier to an attack or damage roll against a favoured enemy.`),
    choices: (l) => [...other('class.foe', 'Favoured Enemy', from(l, [[1, 1], [6, 2], [14, 3]]), 91, FIEND), ...other('class.land', 'Natural Explorer', from(l, [[1, 1], [6, 2], [10, 3]]), 91, TERRAIN), { id: 'class.lang', kind: 'lang', name: 'Languages of your enemies', count: from(l, [[1, 1], [6, 2], [14, 3]]), page: 91 }, ...other('class.style', 'Fighting Style', l >= 2 ? 1 : 0, 91, STYLE('archery', 'defense', 'dueling', 'two'))],
    subs: {
      hunter: { up: rows(`
3|Hunter’s Prey|93|You learn a special attack.
7|Defensive Tactics|93|You learn a special defence.
11|Multiattack|93|You learn to attack many creatures.
15|Superior Hunter’s Defense|93|You learn one more defence.`), choices: (l) => [
        ...other('sub.prey', 'Hunter’s Prey', l >= 3 ? 1 : 0, 93, opts('Colossus Slayer|Once on each turn, your weapon hit deals 1d8 more damage to a creature that is already hurt.\nGiant Killer|When a Large or larger creature next to you attacks you, use your reaction to attack it.\nHorde Breaker|Once on each of your turns, attack a second creature next to your first target with the same weapon.')),
        ...other('sub.defence', 'Defensive Tactics', l >= 7 ? 1 : 0, 93, opts('Escape the Horde|Opportunity attacks against you have disadvantage.\nMultiattack Defense|After a creature hits you, your Armour Class is 4 higher against its other attacks in this turn.\nSteel Will|You have advantage on saves against being frightened.')),
        ...other('sub.multi', 'Multiattack', l >= 11 ? 1 : 0, 93, opts('Volley|Use your action to attack every creature within 10 feet of a point with a ranged weapon.\nWhirlwind Attack|Use your action to attack every creature within 5 feet of you in melee.')),
        ...other('sub.superior', 'Superior Hunter’s Defense', l >= 15 ? 1 : 0, 93, opts('Evasion|When a Dexterity save halves damage, you take none if you succeed, and half if you fail.\nStand Against the Tide|When a creature misses you in melee, use your reaction to turn the attack against another creature.\nUncanny Dodge|When an attacker that you can see hits you, use your reaction to halve the damage.'))] },
      beastmaster: { up: rows(`
3|Ranger’s Companion|93|A beast of size Medium or smaller, with a challenge rating of 1/4 or lower, fights at your side. It adds your proficiency bonus to its numbers and obeys you.
7|Exceptional Training|93|If your beast does not attack, you can use a bonus action to make it Dash, Disengage, Dodge or Help.
11|Bestial Fury|93|Your beast can attack two times.
15|Share Spells|93|A spell that you cast on yourself can also work on your beast, if it is within 30 feet.`) },
    },
  },
  rogue: {
    asi: [4, 8, 10, 12, 16, 19],
    up: rows(`
2|Cunning Action|96|On each of your turns, you can Dash, Disengage or Hide as a bonus action.
5|Uncanny Dodge|96|When an attacker that you can see hits you, use your reaction to halve the damage.
7|Evasion|96|When a Dexterity save halves damage, you take none if you succeed, and half if you fail.
11|Reliable Talent|96|When you make a check with your proficiency bonus, a roll of 9 or lower counts as 10.
14|Blindsense|96|You know where hidden and invisible creatures within 10 feet are, if you can hear.
15|Slippery Mind|96|You are proficient in Wisdom saving throws.
18|Elusive|96|No attack has advantage against you while you can act.
20|Stroke of Luck|97|Turn a miss into a hit, or a failed check into a roll of 20. You can do this once, and again after a short or long rest.`, { 'Slippery Mind': { saves: ['wis'] } }),
    table: (l) => [['Sneak Attack', `${Math.ceil(l / 2)}d6`]], choices: (l) => [{ id: 'class.expert', kind: 'expert', name: 'Expertise', count: l >= 6 ? 4 : 2, page: 96, help: 'You can choose only from what you are already proficient in.' }],
    subs: {
      thief: { up: rows(`
3|Fast Hands|97|With your Cunning Action, you can also use Sleight of Hand, thieves’ tools or an object.
3|Second-Story Work|97|Climbing does not slow you down, and you jump further.
9|Supreme Sneak|97|You have advantage on Stealth checks if you move no more than half of your speed.
13|Use Magic Device|97|You can use every magic item, whatever class or race it needs.
17|Thief’s Reflexes|97|You take two turns in the first round of a fight.`) },
      assassin: { up: rows(`
3|Bonus Proficiencies|97|You can use a disguise kit and a poisoner’s kit well.
3|Assassinate|97|You have advantage against creatures that have not had a turn yet. A hit on a surprised creature is a critical hit.
9|Infiltration Expertise|97|With seven days and 25 gp, you create a second identity that people believe.
13|Impostor|97|After three hours of study, you can copy how a person speaks, writes and behaves.
17|Death Strike|97|A surprised creature that you hit takes double damage if it fails a Constitution save.`, { 'Bonus Proficiencies': { tools: ['disguise-kit', 'poisoners-kit'] } }) },
      trickster: { up: rows(`
3|Spellcasting|98|You learn spells of the wizard and cast them with Intelligence. Most of them are from the schools of enchantment and illusion. You always know mage hand.
3|Mage Hand Legerdemain|98|Your mage hand is invisible. It can take and place objects, open locks and stop traps from a distance.
9|Magical Ambush|98|When you are hidden, creatures have disadvantage on saves against your spell.
13|Versatile Trickster|98|Your mage hand can distract a creature as a bonus action. You then have advantage on attacks against it.
17|Spell Thief|98|When a creature casts a spell at you, use your reaction to stop it and learn it for 8 hours, unless the creature succeeds on a save. You can do this once, and again after a long rest.`), always: { 3: 'mage-hand' } },
    },
  },
  sorcerer: {
    up: rows(`
2|Font of Magic|101|You have sorcery points that come back after a long rest. With a bonus action, you can turn points into a spell slot, or a slot into points.
3|Metamagic|101|You can change how your spells work. Each way costs sorcery points.
20|Sorcerous Restoration|102|You get back 4 sorcery points after a short rest.`),
    table: (l) => (l > 1 ? [['Sorcery points', String(l)]] : []), choices: (l) => other('class.meta', 'Metamagic', from(l, [[3, 2], [10, 3], [17, 4]]), 101, META),
    subs: {
      draconic: { up: rows(`
6|Elemental Affinity|102|Add your Charisma modifier to one damage roll of a spell with the energy of your dragon. For 1 sorcery point, you also take half damage from this energy for 1 hour.
14|Dragon Wings|103|Use a bonus action to get dragon wings. You fly as fast as you walk.
18|Draconic Presence|103|For 5 sorcery points, enemies within 60 feet are charmed or frightened, unless they succeed on a Wisdom save.`) },
      wild: { up: rows(`
6|Bend Luck|103|For 2 sorcery points, use your reaction to add or take away 1d4 from the roll of another creature.
14|Controlled Chaos|103|When you roll on the table for a Wild Magic Surge, roll two times and choose.
18|Spell Bombardment|103|When a damage die of your spell shows its highest number, roll one of them again and add it. You can do this once on each turn.`) },
    },
  },
  warlock: {
    up: rows(`
2|Eldritch Invocations|107|You know pieces of secret knowledge that change your magic.
3|Pact Boon|107|Your patron gives you a gift.
11|Mystic Arcanum|108|You learn one spell of level 6. You can cast it once without a slot, and again after a long rest. You get a spell of level 7 at level 13, level 8 at level 15 and level 9 at level 17.
20|Eldritch Master|108|Once a day, 1 minute of prayer gives back all your spell slots.`),
    choices: (l) => [...other('class.pact', 'Pact Boon', l >= 3 ? 1 : 0, 107, PACTS), ...other('class.invoke', 'Eldritch Invocations', from(l, [[2, 2], [5, 3], [7, 4], [9, 5], [12, 6], [15, 7], [18, 8]]), 110, INVOKE)],
    subs: {
      archfey: { list: 'faerie-fire sleep calm-emotions phantasmal-force blink plant-growth dominate-beast greater-invisibility dominate-person seeming', up: rows(`
6|Misty Escape|109|When you take damage, use your reaction to become invisible and teleport up to 60 feet. You can do this once, and again after a short or long rest.
10|Beguiling Defenses|109|Nobody can charm you, and you can turn the charm back against the creature.
14|Dark Delirium|109|Use your action to trap the mind of a creature within 60 feet in a dream for 1 minute, unless it succeeds on a Wisdom save.`) },
      fiend: { list: 'burning-hands command blindness-deafness scorching-ray fireball stinking-cloud fire-shield wall-of-fire flame-strike hallow', up: rows(`
6|Dark One’s Own Luck|109|Add a d10 to a check or a save. You can do this once, and again after a short or long rest.
10|Fiendish Resilience|109|After each rest, choose one type of damage. You take half damage from it, except from magical or silver weapons.
14|Hurl Through Hell|109|When you hit a creature, send it through a terrible place until your next turn ends. It takes 10d10 psychic damage if it is not a fiend. You can do this once, and again after a long rest.`) },
      oldone: { list: 'dissonant-whispers hideous-laughter detect-thoughts phantasmal-force clairvoyance sending dominate-beast black-tentacles dominate-person telekinesis', up: rows(`
6|Entropic Ward|110|Use your reaction to give disadvantage to an attack against you. If it misses, you have advantage on your next attack against the creature. You can do this once, and again after a short or long rest.
10|Thought Shield|110|Nobody can read your thoughts. You take half damage from psychic attacks, and the attacker takes the same damage.
14|Create Thrall|110|Use your action to touch a helpless person. They are charmed by you until the curse is removed.`, { 'Thought Shield': { resist: ['psychic'] } }) },
    },
  },
  wizard: {
    up: rows(`
18|Spell Mastery|115|Choose one spell of level 1 and one of level 2 from your book. You can cast them at their lowest level at any time, without a slot.
20|Signature Spells|115|Choose two spells of level 3 from your book. They are always prepared, and you can cast each one once without a slot, and again after a short or long rest.`),
    subs: {
      abjuration: { up: rows(`
${savant(115, 'Abjuration', 'abjuration')}
2|Arcane Ward|115|When you cast an abjuration spell, a magical shield protects you. It has hit points equal to two times your level plus your Intelligence modifier, and takes damage for you.
6|Projected Ward|115|Use your reaction to let your ward protect a creature within 30 feet.
10|Improved Abjuration|115|Add your proficiency bonus to ability checks for abjuration spells, such as counterspell.
14|Spell Resistance|116|You have advantage on saves against spells, and you take half damage from them.`) },
      conjuration: { up: rows(`
${savant(116, 'Conjuration', 'conjuration')}
2|Minor Conjuration|116|Use your action to create a simple object that you have seen. It lasts for 1 hour.
6|Benign Transposition|116|Teleport up to 30 feet, or change places with a willing creature. You can do this again after a long rest or after a conjuration spell.
10|Focused Conjuration|116|Damage does not end your concentration on a conjuration spell.
14|Durable Summons|116|Creatures that you summon have 30 temporary hit points.`) },
      divination: { up: rows(`
${savant(116, 'Divination', 'divination')}
2|Portent|116|After a long rest, roll two d20 and write them down. You can use each number in place of a roll by you or a creature that you see.
6|Expert Divination|116|When you cast a divination spell of level 2 or higher, you get back a lower spell slot, up to level 5.
10|The Third Eye|116|Use your action to see in the dark, see other planes, read all languages or see invisible things until you rest.
14|Greater Portent|117|You roll three d20 for Portent.`) },
      enchantment: { up: rows(`
${savant(117, 'Enchantment', 'enchantment')}
2|Hypnotic Gaze|117|Use your action to charm a creature next to you. It cannot move or act until your next turn ends, unless it succeeds on a Wisdom save.
6|Instinctive Charm|117|When a creature within 30 feet attacks you, use your reaction to turn the attack to another target, unless it succeeds on a Wisdom save.
10|Split Enchantment|117|An enchantment spell with one target can have a second target.
14|Alter Memories|117|A creature does not notice that you charmed it, and you can make it forget some hours.`) },
      evocation: { up: rows(`
${savant(117, 'Evocation', 'evocation')}
2|Sculpt Spells|117|Choose friends in the area of your evocation spell: 1 plus the level of the spell. They take no damage.
6|Potent Cantrip|117|A creature that saves against your cantrip still takes half damage.
10|Empowered Evocation|117|Add your Intelligence modifier to one damage roll of a wizard evocation spell.
14|Overchannel|118|A wizard spell of level 1 to 5 deals its highest damage. After the first time, this hurts you until you take a long rest.`) },
      illusion: { up: rows(`
${savant(118, 'Illusion', 'illusion')}
2|Improved Minor Illusion|118|You know minor illusion, and it can make a sound and a picture at the same time.
6|Malleable Illusions|118|Use your action to change an illusion that is still working.
10|Illusory Self|118|Use your reaction to create a copy of yourself, so that an attack misses. You can do this once, and again after a short or long rest.
14|Illusory Reality|118|Make one object in your illusion real for 1 minute. It cannot hurt anybody.`), always: { 2: 'minor-illusion' } },
      necromancy: { up: rows(`
${savant(118, 'Necromancy', 'necromancy')}
2|Grim Harvest|118|When your spell kills a creature, you get back hit points: two times the level of the spell, or three times for a necromancy spell.
6|Undead Thralls|119|Animate dead is in your book. It creates one more undead, and your undead are stronger.
10|Inured to Undeath|119|You take half damage from necrotic attacks, and nothing can lower your highest hit points.
14|Command Undead|119|Use your action to take control of one undead within 60 feet, unless it succeeds on a Charisma save.`, { 'Inured to Undeath': { resist: ['necrotic'] } }) },
      transmutation: { up: rows(`
${savant(119, 'Transmutation', 'transmutation')}
2|Minor Alchemy|119|Change one material, such as wood, stone or iron, into another one for up to 1 hour.
6|Transmuter’s Stone|119|Spend 8 hours to make a stone that gives its owner darkvision, speed, good Constitution saves or protection against one energy.
10|Shapechanger|119|Polymorph is in your book. You can cast it on yourself without a slot, to become a beast of challenge rating 1 or lower. You can do this again after a rest.
14|Master Transmuter|119|Destroy your stone to change an object, heal somebody completely, bring back a dead person or make someone younger.`) },
    },
  },
};
