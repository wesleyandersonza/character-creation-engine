/** Works out a character: which choices are still open, every number of the sheet, and where each number comes from. */
import type { Stat } from '../../rules/engine';
import type { Weapon } from '../../rules/equipment';
import { getClass, getRace, getSub, subFor } from '../basics';
import { backgroundChoices, BACKGROUNDS, getBackground, IDEAS } from './backgrounds';
import { CLASS_RULES } from './classes';
import { getThing, itemName, pile, THINGS, WILD, type Thing } from './gear';
import { ABILITIES, ABILITY_NAMES, ALIGNMENTS, ALL_SKILLS, LANGS, nameOf, SKILLS, toolIds, TOOLS, type Ability, type Build, type ChoiceDef, type Feature, type Fx, type Item, type Method, type Scores } from './model';
import { raceRules } from './races';

export type Step = 'race' | 'class' | 'background' | 'equipment';
export interface Row { id: string; name: string; text?: string; /** Why nobody can choose this now. */ taken?: string }
export interface Choice extends ChoiceDef { step: Step; rows: Row[]; picked: string[]; open: number }
interface Source { step: Step; name: string; skills: string[]; tools: string[]; langs: string[]; features: Feature[]; choices: ChoiceDef[] }

function sources(b: Build): Source[] {
  const out: Source[] = [], add = (step: Step, name: string, features: Feature[], choices: ChoiceDef[] = [], more: Fx = {}) => { const all = (k: 'skills' | 'tools' | 'langs') => [...(more[k] ?? []), ...features.flatMap((f) => f.fx?.[k] ?? [])]; out.push({ step, name, features, choices, skills: all('skills'), tools: all('tools'), langs: all('langs') }); };
  const r = raceRules(b.race), c = CLASS_RULES[b.cls], sub = subFor(b.cls, b.sub, b.level), s = sub ? c?.subs?.[sub] : undefined, g = getBackground(b.background);
  if (r) add('race', getRace(b.race)?.name ?? '', r.features, r.choices, { langs: r.langs });
  if (c) add('class', getClass(b.cls)!.name, c.features, [...(c.choices ?? []).filter((q) => q.kind !== 'expert'), { id: 'class.skill', kind: 'skill', name: 'Skills of your class', count: c.skills.count, from: c.skills.from, page: getClass(b.cls)!.page }]);
  if (s) add('class', getSub(b.cls, sub)!.name, s.features, s.choices);
  if (g) add('background', g.name, [g.feature], backgroundChoices(g, b.picks), { skills: g.skills, tools: g.tools });
  return out;
}

export interface Known { skills: Map<string, string>; tools: Map<string, string>; langs: Map<string, string>; twice: Map<string, string>; choices: Choice[]; sources: Source[] }
/**
 * Goes through everything that gives a skill, a tool or a language. Nobody can get the same one two times.
 * If a background gives something that the character already has, the player can choose another one (Player's Handbook, page 125).
 */
export function known(b: Build): Known {
  const src = sources(b), k: Known = { skills: new Map(), tools: new Map(), langs: new Map(), twice: new Map(), choices: [], sources: src };
  const map = { skill: k.skills, tool: k.tools, lang: k.langs } as const, everything = { skill: ALL_SKILLS, tool: TOOLS.map((t) => t.id), lang: LANGS };
  const ask = (d: ChoiceDef, step: Step, from: string) => {
    const kind = d.kind; let rows: Row[];
    if (kind === 'skill' || kind === 'tool' || kind === 'lang') rows = (d.from ?? everything[kind]).map((id) => ({ id, name: nameOf(kind, id), text: kind === 'skill' ? SKILLS.find((s) => s.id === id)?.text : undefined, taken: map[kind].get(id) }));
    else if (kind === 'ability') rows = d.from!.map((id) => ({ id, name: ABILITY_NAMES[id as Ability] })); else if (kind === 'expert') rows = [...[...k.skills.keys()].sort((x, y) => nameOf('skill', x).localeCompare(nameOf('skill', y))), ...(k.tools.has('thieves-tools') ? ['thieves-tools'] : [])].map((id) => ({ id, name: nameOf('expert', id), taken: k.twice.get(id) }));
    else rows = (d.options ?? []).map((o) => ({ id: o.id, name: o.name, text: o.text }));
    const picked = [...new Set(b.picks[d.id] ?? [])].filter((id) => rows.some((r) => r.id === id && !r.taken)).slice(0, d.count), free = rows.filter((r) => !r.taken).length;
    for (const id of picked) { if (kind === 'skill' || kind === 'tool' || kind === 'lang') map[kind].set(id, from); if (d.twice || kind === 'expert') k.twice.set(id, from); }
    k.choices.push({ ...d, step, rows, picked, open: Math.min(d.count, free) - picked.length });
  };
  const give = (s: Source) => { for (const [kind, list] of [['skill', s.skills], ['tool', s.tools], ['lang', s.langs]] as const) { let again = 0; for (const id of list) if (map[kind].has(id)) again++; else map[kind].set(id, s.name); if (again && s.step === 'background') ask({ id: `bg.swap.${kind}`, kind, name: kind === 'skill' ? 'Another skill' : 'Another tool', count: again, help: `You already have ${again > 1 ? 'some' : 'one'} of the ${kind}s of this background. Choose ${again > 1 ? `${again} others` : 'another one'}.`, page: 125 }, 'background', s.name); } };
  // What the race and the class always give comes first, so that nobody chooses it by accident.
  const early = src.filter((s) => s.step !== 'background'), late = src.filter((s) => s.step === 'background');
  early.forEach(give); for (const s of early) for (const d of s.choices) ask(d, s.step, s.name); for (const s of late) { give(s); for (const d of s.choices) ask(d, s.step, s.name); }
  const c = CLASS_RULES[b.cls]; for (const d of c?.choices ?? []) if (d.kind === 'expert') ask(d, 'class', getClass(b.cls)!.name);
  return k;
}
/** The effects of all features, and of the answers that have an effect, such as a fighting style. */
const effects = (k: Known): { fx: Fx; name: string }[] => [...k.sources.flatMap((s) => s.features.filter((f) => f.fx).map((f) => ({ fx: f.fx!, name: f.name }))), ...k.choices.flatMap((c) => (c.options ?? []).filter((o) => o.fx && c.picked.includes(o.id)).map((o) => ({ fx: o.fx!, name: c.id === 'race.dragon' ? 'Damage Resistance' : o.name })))];

// ---- Ability scores ----
export const ARRAY = [15, 14, 13, 12, 10, 8], COST: Record<number, number> = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }, POINTS = 27;
const scoresOf = (n: number[], order: Ability[] = ABILITIES) => Object.fromEntries(ABILITIES.map((a) => [a, n[order.indexOf(a)]])) as Scores;
export const spent = (s: Scores) => ABILITIES.reduce((n, a) => n + (COST[s[a]] ?? 0), 0);
/** Gives the highest number to the ability that is most useful for the class. */
export const place = (n: number[], cls: string) => scoresOf([...n].sort((a, b) => b - a), CLASS_RULES[cls]?.best);
export const rollScore = (rnd: () => number = Math.random) => { const d = Array.from({ length: 4 }, () => 1 + Math.floor(rnd() * 6)).sort((a, b) => b - a); return d[0] + d[1] + d[2]; };
export const startScores = (m: Method, cls: string, rnd?: () => number): Scores => (m === 'array' ? place(ARRAY, cls) : m === 'points' ? scoresOf([8, 8, 8, 8, 8, 8]) : m === 'dice' ? place(ABILITIES.map(() => rollScore(rnd)), cls) : scoresOf([10, 10, 10, 10, 10, 10]));
/** Gives a number to an ability. The ability that had this number gets the old one, so every number is used once. */
export function swap(s: Scores, a: Ability, n: number): Scores { const other = ABILITIES.find((x) => x !== a && s[x] === n); return other ? { ...s, [a]: n, [other]: s[a] } : s; }
export const modOf = (n: number) => Math.floor((n - 10) / 2);
export const raises = (b: Build): Partial<Scores> => { const r = raceRules(b.race), out: Partial<Scores> = { ...r?.ability }; for (const a of (r?.choices ?? []).some((c) => c.id === 'race.ability') ? (b.picks['race.ability'] ?? []).slice(0, 2) : []) if (a !== 'cha') out[a as Ability] = (out[a as Ability] ?? 0) + 1; return out; };

// ---- The first equipment ----
/** The things behind one word of the equipment list. */
const things = (word: string, tool?: string): Item[] => { if (word === '@tool') return tool ? [{ id: tool, n: 1 }] : []; if (word[0] === '=') return [{ id: 'own', n: 1, name: word.slice(1) }]; const [id, n] = word.replace('!', '').split('*'); return [{ id, n: Number(n ?? 1) }]; };
const say = (words: string[]) => words.map((w) => (WILD[w] ? `${/^[aeiou]/i.test(WILD[w].name) ? 'an' : 'a'} ${WILD[w].name.toLowerCase()} of your choice` : w === '?instrument' ? 'a musical instrument of your choice' : things(w).map((i) => `${i.n > 1 ? `${i.n} × ` : ''}${itemName(i)}`).join())).join(', ');
export function kitChoices(b: Build, w: Pick<Work, 'armor' | 'weapons'>): Choice[] {
  const c = CLASS_RULES[b.cls]; if (!c || b.funds === 'gold') return []; const out: Choice[] = [];
  c.kit.forEach((group, i) => {
    // An exclamation mark means: only for a character who can use it well.
    const fits = group.map((words, n) => ({ words, n })).filter(({ words }) => words.every((q) => !q.endsWith('!') || able(getThing(q.slice(0, -1))!, w))), id = `kit.${i}`, only = fits.length === 1;
    const picked = only ? [String(fits[0].n)] : (b.picks[id] ?? []).filter((p) => fits.some((q) => String(q.n) === p)).slice(0, 1); if (!only) out.push({ id, kind: 'other', name: `Choice ${out.filter((q) => q.kind === 'other').length + 1}`, count: 1, step: 'equipment', rows: fits.map(({ words, n }) => { const t = say(words); return { id: String(n), name: t[0].toUpperCase() + t.slice(1) }; }), picked, open: 1 - picked.length });
    const words = group[Number(picked[0])] ?? []; words.forEach((q, j) => { if (q[0] !== '?') return; const rows = q === '?instrument' ? toolIds('instrument').map((t) => ({ id: t, name: nameOf('tool', t) })) : [...getWeapons(WILD[q].fits)], wid = `kit.${i}.${j}`, p = (b.picks[wid] ?? []).filter((x) => rows.some((r) => r.id === x)).slice(0, 1); out.push({ id: wid, kind: 'weapon', name: q === '?instrument' ? 'Musical instrument' : WILD[q].name, count: 1, step: 'equipment', rows, picked: p, open: 1 - p.length }); });
  });
  return out;
}
const getWeapons = (fits: (w: Weapon) => boolean): Row[] => THINGS.filter((t) => t.weapon && fits(t.weapon)).map((t) => ({ id: t.id, name: t.name, text: `${t.weapon!.dice} ${t.weapon!.type.toLowerCase()}` }));
export const able = (t: Thing, w: Pick<Work, 'armor' | 'weapons'>) => (t.armor ? w.armor.has(t.armor.type) : t.weapon ? w.weapons.has(t.weapon.group) || w.weapons.has(t.id) : true);
/** The first equipment of a character, already put on. */
export function kitOf(b: Build): { gear: Item[]; purse: number } {
  if (b.funds === 'gold') return { gear: wear(pile(b.gear), b), purse: b.purse };
  const w = profs(b), c = CLASS_RULES[b.cls], g = getBackground(b.background), all = kitChoices(b, w), pick = (id: string) => all.find((q) => q.id === id)?.picked[0], gear: Item[] = [];
  c?.kit.forEach((group, i) => { const n = pick(`kit.${i}`) ?? (all.some((q) => q.id === `kit.${i}`) ? undefined : '0'); (group[Number(n)] ?? []).forEach((q, j) => { if (q[0] !== '?') gear.push(...things(q)); else { const p = pick(`kit.${i}.${j}`); if (p) gear.push({ id: p, n: 1 }); } }); });
  const tool = known(b).choices.find((q) => q.id === 'bg.tool')?.picked[0]; g?.kit.forEach((q) => gear.push(...things(q, tool)));
  return { gear: wear(pile(gear), b), purse: (g?.gp ?? 0) * 100 };
}
/** Puts on the best armour that the character can use well. */
export function wear(list: Item[], b: Build): Item[] {
  const w = profs(b), s = scoresNow(b), ac = (t: Thing) => t.armor!.base + Math.min(t.armor!.maxDex, modOf(s.dex)), good = list.map((i) => getThing(i.id)).filter((t): t is Thing => !!t?.armor && able(t, w)), body = good.filter((t) => t.armor!.type !== 'Shield').sort((x, y) => ac(y) - ac(x))[0], shield = good.find((t) => t.armor!.type === 'Shield');
  const bare = Math.max(10 + modOf(s.dex), ...effects(known(b)).filter((e) => e.fx.bare).map((e) => e.fx.bare!.base + e.fx.bare!.plus.reduce((n, a) => n + modOf(s[a]), 0))), on = body && ac(body) > bare ? body.id : '';
  return list.map((i) => (getThing(i.id)?.armor ? { ...i, worn: i.id === on || i.id === shield?.id } : i));
}
const scoresNow = (b: Build): Scores => { const base = b.base ?? scoresOf([10, 10, 10, 10, 10, 10]), up = raises(b); return Object.fromEntries(ABILITIES.map((a) => [a, Math.min(20, base[a] + (up[a] ?? 0))])) as Scores; };
function profs(b: Build, k = known(b)) {
  const c = CLASS_RULES[b.cls], armor = new Set(c?.armor), weapons = new Set(c?.weapons); for (const { fx } of effects(k)) { fx.armor?.forEach((a) => armor.add(a)); fx.weapons?.forEach((a) => weapons.add(a)); } return { armor, weapons };
}

// ---- The complete sheet ----
export interface Attack { id: string; name: string; hit: Stat; damage: string; type: string; notes: string[]; good: boolean }
export interface Work extends Known {
  armor: Set<string>; weapons: Set<string>; prof: number; score: Record<Ability, Stat>; mod: Scores; saves: Record<Ability, Stat>; saveProf: Ability[]; skill: Record<string, Stat>;
  ac: Stat; hp: Stat; init: Stat; speed: Stat; passive: Stat; attacks: Attack[]; resist: string[]; senses: string[]; size: string;
  spell?: { ability: Ability; dc: Stat; hit: Stat; cantrips?: number; spells?: number; book?: number; how: string; slots?: number; rest: string }; warnings: string[]; todo: Todo[];
}
export interface Todo { step: string; text: string }
const stat = (key: string, parts: { label: string; value: number }[], note?: string): Stat => { const used = parts.filter((p, i) => p.value !== 0 || i === 0), value = parts.reduce((n, p) => n + p.value, 0); return { key, value, worked: value, parts: used, changed: false, note }; };

export function work(b: Build): Work {
  const k = known(b), fx = effects(k), p = profs(b, k), c = CLASS_RULES[b.cls], info = getClass(b.cls), r = raceRules(b.race), up = raises(b), prof = 2 + Math.floor((b.level - 1) / 4), P = { label: 'Proficiency bonus', value: prof };
  const race = getRace(b.race)?.name ?? 'Race', score = Object.fromEntries(ABILITIES.map((a) => { const x = b.base?.[a] ?? 10, u = up[a] ?? 0, cut = Math.min(0, 20 - x - u); return [a, stat(`score.${a}`, [{ label: b.base ? 'Your number' : 'Not chosen yet', value: x }, { label: race, value: u }, { label: 'The highest score is 20', value: cut }])]; })) as Record<Ability, Stat>;
  const mod = Object.fromEntries(ABILITIES.map((a) => [a, modOf(score[a].value)])) as Scores, M = (a: Ability) => ({ label: `${ABILITY_NAMES[a]} modifier`, value: mod[a] }), saveProf = c?.saves ?? [];
  const saves = Object.fromEntries(ABILITIES.map((a) => [a, stat(`save.${a}`, [M(a), ...(saveProf.includes(a) ? [P] : [])])])) as Record<Ability, Stat>;
  const skill = Object.fromEntries(SKILLS.map((s) => [s.id, stat(`skill.${s.id}`, [M(s.ability), ...(k.skills.has(s.id) ? [{ ...P, label: `Proficiency bonus (${k.skills.get(s.id)})` }] : []), ...(k.twice.has(s.id) ? [{ label: `Counts double (${k.twice.get(s.id)})`, value: prof }] : [])])]));
  // Armour
  const on = b.gear.filter((i) => i.worn).map((i) => getThing(i.id)?.armor).filter((a) => !!a), body = on.find((a) => a.type !== 'Shield'), shield = on.find((a) => a.type === 'Shield'), warnings: string[] = [];
  const ways = body ? [stat('ac', [{ label: getThing(body.id)!.name, value: body.base }, ...(body.maxDex ? [{ label: body.maxDex < 9 && mod.dex > body.maxDex ? `Dexterity modifier (at most ${body.maxDex})` : 'Dexterity modifier', value: Math.min(mod.dex, body.maxDex) }] : [])])]
    : [stat('ac', [{ label: 'Without armour', value: 10 }, M('dex')]), ...fx.filter((e) => e.fx.bare && (e.fx.bare.shield || !shield)).map((e) => stat('ac', [{ label: e.name, value: e.fx.bare!.base }, ...e.fx.bare!.plus.map(M)]))];
  const best = ways.reduce((x, y) => (y.value > x.value ? y : x)), ac = stat('ac', [...best.parts, { label: 'Shield', value: shield?.base ?? 0 }, ...(body ? fx.filter((e) => e.fx.acArmor).map((e) => ({ label: e.name, value: e.fx.acArmor! })) : [])]);
  const slow = !!body?.str && score.str.value < body.str && !fx.some((e) => e.fx.steady);
  for (const a of on) if (!p.armor.has(a.type)) warnings.push(`You are not proficient with ${getThing(a.id)!.name.toLowerCase()}. While you use it, you have disadvantage on everything that needs Strength or Dexterity, and you cannot cast spells.`);
  if (slow) warnings.push(`${getThing(body!.id)!.name} needs a Strength of ${body!.str}. Without it, your speed is 10 feet lower.`); if (body?.stealth) warnings.push(`${getThing(body.id)!.name} gives you disadvantage on Stealth checks.`);
  const die = info?.die ?? 8, extra = fx.filter((e) => e.fx.hpLevel), low = Math.max(0, 1 - (die / 2 + 1 + mod.con)) * (b.level - 1) + Math.max(0, 1 - (die + mod.con));
  const hp = stat('hp', [{ label: `Level 1: the highest number of a d${die}`, value: die }, { label: 'Constitution modifier', value: mod.con }, ...(b.level > 1 ? [{ label: `Levels 2 to ${b.level}: ${die / 2 + 1} each`, value: (die / 2 + 1) * (b.level - 1) }, { label: 'Constitution modifier for these levels', value: mod.con * (b.level - 1) }] : []), ...extra.map((e) => ({ label: e.name, value: e.fx.hpLevel! * b.level })), { label: 'Each level gives at least 1', value: low }]);
  const speed = stat('speed', [{ label: race, value: r?.speed ?? 30 }, { label: 'Armour that is too heavy', value: slow ? -10 : 0 }]);

  // Attacks
  const monk = fx.some((e) => e.fx.martial) && !body && !shield, bow = fx.find((e) => e.fx.rangedHit), duel = fx.find((e) => e.fx.duel), sign = (n: number) => (n ? (n > 0 ? ` + ${n}` : ` − ${-n}`) : '');
  const attack = (w: Weapon): Attack => {
    const good = p.weapons.has(w.group) || p.weapons.has(w.id), has = (q: string) => w.props.includes(q), mine = monk && !w.ranged && (w.id === 'shortsword' || (w.group === 'Simple' && !has('Heavy') && !has('Two-handed'))), a: Ability = w.ranged && !has('Finesse') ? 'dex' : has('Finesse') || mine ? (mod.dex >= mod.str ? 'dex' : 'str') : 'str';
    const one = mine && w.dice === '1d4' ? '1d4' : w.dice, plus = mod[a] + (duel && !w.ranged && !has('Two-handed') ? duel.fx.duel! : 0), dmg = w.id === 'net' ? 'No damage' : `${one}${sign(plus)}`;
    return { id: w.id, name: w.name, good, type: w.id === 'net' ? '' : w.type.toLowerCase(), damage: dmg, hit: stat(`hit.${w.id}`, [M(a), ...(good ? [P] : []), ...(bow && w.ranged ? [{ label: bow.name, value: bow.fx.rangedHit! }] : [])], good ? undefined : 'You are not proficient with this weapon.'),
      notes: [...(w.versatile ? [`With two hands: ${w.versatile}${sign(mod[a])}`] : []), ...(w.range ? [`Range ${w.range[0]}/${w.range[1]} feet`] : []), ...w.props.filter((q) => q !== 'Versatile')] };
  };
  const seen = new Set<string>(), attacks = b.gear.flatMap((i) => { const w = getThing(i.id)?.weapon; if (!w || seen.has(w.id)) return []; seen.add(w.id); return [attack(w)]; }), fist: Ability = monk && mod.dex > mod.str ? 'dex' : 'str';
  if (b.cls) attacks.push({ id: 'fist', name: 'Fist', good: true, type: 'bludgeoning', damage: monk ? `1d4${sign(mod[fist])}` : String(Math.max(0, 1 + mod.str)), hit: stat('hit.fist', [M(fist), P]), notes: [] });
  const cast = c?.casting, spell = cast && { ability: cast.ability, how: cast.how, rest: cast.rest, dc: stat('spell.dc', [{ label: 'Always', value: 8 }, P, M(cast.ability)]), hit: stat('spell.hit', [P, M(cast.ability)]), ...(b.level === 1 ? { cantrips: cast.cantrips, spells: cast.spells === 'mod' ? Math.max(1, mod[cast.ability] + 1) : cast.spells, book: cast.book, slots: cast.slots } : {}) };

  const todo: Todo[] = []; for (const [step, list] of [['race', b.race], ['class', b.cls]]) if (!list) todo.push({ step, text: `Choose a ${step}` });
  const open = (q: Choice) => { if (q.open > 0) todo.push({ step: q.step, text: `${q.name}: choose ${q.open === 1 ? 'one' : q.open}` }); }; k.choices.filter((q) => q.step === 'race' || q.step === 'class').forEach(open);
  if (info && b.level >= info.subAt && !subFor(b.cls, b.sub, b.level)) todo.push({ step: 'class', text: `Choose a subclass (${info.subWord})` }); if (!b.base) todo.push({ step: 'scores', text: 'Place your ability scores' }); else if (b.method === 'points' && spent(b.base) < POINTS) todo.push({ step: 'scores', text: `${POINTS - spent(b.base)} points are left for your ability scores` });
  if (!b.background) todo.push({ step: 'background', text: 'Choose a background' }); k.choices.filter((q) => q.step === 'background').forEach(open);
  return { ...k, ...p, prof, score, mod, saves, saveProf, skill, ac, hp, init: stat('init', [M('dex')]), speed, passive: stat('passive', [{ label: 'Always', value: 10 }, ...skill.perception.parts]), attacks, spell, warnings, todo,
    resist: [...new Set(fx.flatMap((e) => e.fx.resist ?? []))], senses: [...new Set(fx.flatMap((e) => e.fx.senses ?? []))], size: r?.size ?? '' };
}
/** Open choices about the first equipment. They matter only before the character exists. */
export const kitTodo = (b: Build): Todo[] => (b.funds === 'gold' ? (b.gear.length ? [] : [{ step: 'equipment', text: 'Buy your equipment' }]) : kitChoices(b, profs(b)).filter((q) => q.open > 0).map((q) => ({ step: 'equipment', text: `Equipment, ${q.name.toLowerCase()}` })));

// ---- The barkeep decides ----
/** Fills everything that is still open with choices that fit the class. Choices of the player stay as they are. */
export function fillOpen(b: Build, rnd: () => number = Math.random): Build {
  const c = CLASS_RULES[b.cls]; if (!c || !b.race) return b; const one = <T>(l: readonly T[]) => l[Math.min(l.length - 1, Math.floor(rnd() * l.length))], info = getClass(b.cls)!; let n: Build = { ...b, picks: { ...b.picks } };
  if (n.level >= info.subAt && !subFor(n.cls, n.sub, n.level)) n.sub = one(info.subs).id; if (!n.base) { n.method = 'array'; n.base = place(ARRAY, n.cls); }
  if (n.method === 'points' && n.base) for (let i = 0; i < 60; i++) { const a = c.best.find((x) => n.base![x] < 15 && spent({ ...n.base!, [x]: n.base![x] + 1 }) <= POINTS); if (!a) break; n.base = { ...n.base, [a]: n.base[a] + 1 }; }
  if (!n.background) n.background = one(c.backgrounds); if (!getBackground(n.background)) n.background = BACKGROUNDS[0].id;
  // One answer can open a new choice, so this looks again until nothing is open.
  for (let i = 0; i < 40; i++) {
    const open = [...known(n).choices, ...kitChoices(n, profs(n))].find((q) => q.open > 0); if (!open) break;
    const free = open.rows.filter((r) => !r.taken && !open.picked.includes(r.id)), rank = (id: string) => { const s = SKILLS.find((x) => x.id === id); return s ? c.best.indexOf(s.ability) + rnd() * 2.5 : rnd(); };
    let next: string; if (open.kind === 'skill' || open.kind === 'expert') next = [...free].map((r) => [rank(r.id), r.id] as const).sort((x, y) => x[0] - y[0])[0][1]; else if (open.kind === 'ability') next = c.best.find((a) => free.some((r) => r.id === a))!; else if (open.kind === 'weapon') next = one(c.arms.filter((a) => free.some((r) => r.id === a)).concat(open.name === 'Musical instrument' ? n.picks['class.tool'] ?? [] : [])) ?? one(free).id; else if (open.id === 'class.style') next = one(n.cls === 'fighter' ? ['defense', 'dueling'] : free.map((r) => r.id)); else next = one(free).id;
    n = { ...n, picks: { ...n.picks, [open.id]: [...open.picked, next] } };
  }
  const good = ALIGNMENTS.slice(0, 6); return { ...n, align: n.align || one(good).id, traits: n.traits || one(IDEAS.traits), ideal: n.ideal || one(IDEAS.ideal), bond: n.bond || one(IDEAS.bond), flaw: n.flaw || one(IDEAS.flaw) };
}
