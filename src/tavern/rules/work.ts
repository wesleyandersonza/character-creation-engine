/** Works out a character: which choices are still open, every number of the sheet, and where each number comes from. */
import type { Stat } from '../../rules/engine';
import type { Weapon } from '../../rules/equipment';
import { getClass, getRace, getSub, subFor } from '../basics';
import { backgroundChoices, BACKGROUNDS, getBackground, IDEAS } from './backgrounds';
import { CLASS_RULES } from './classes';
import { featChoices, FEATS, getFeat, needs } from './feats';
import { getThing, itemName, pile, THINGS, WILD, type Thing } from './gear';
import { ABILITIES, ABILITY_NAMES, ALIGNMENTS, ALL_SKILLS, LANGS, nameOf, SKILLS, toolIds, TOOLS, type Ability, type Build, type ChoiceDef, type Feature, type Fx, type Item, type Method, type Opt, type Scores } from './model';
import { raceRules } from './races';
import { LEVELS, type Row as LevelRow } from './levels';
import { givenSpells, magicOf, sharedSlots, SPELLS, spellChoices, type Magic, type Spell } from './magic';
import { GAIN, gainChoices, slicesOf, totalOf, type Slice } from './multi';

export type Step = 'race' | 'class' | 'background' | 'equipment' | 'spells';
export interface Row { id: string; name: string; text?: string; spell?: Spell; /** Why nobody can choose this now. */ taken?: string }
export interface Choice extends ChoiceDef { step: Step; rows: Row[]; picked: string[]; open: number }
interface Source { step: Step; name: string; /** The class that gives this, for a character with more than one. */ at?: Slice; skills: string[]; tools: string[]; langs: string[]; features: (Feature & { level: number })[]; choices: ChoiceDef[] }

/** The levels at which a class makes a score higher or takes a feat. */
export const asiLevels = (cls: string, level: number) => (LEVELS[cls]?.asi ?? [4, 8, 12, 16, 19]).filter((l) => l <= level);
const ARMS: Opt[] = THINGS.filter((t) => t.weapon).map((t) => ({ id: t.id, name: t.name, fx: { weapons: [t.id] } }));
const featOpts: Opt[] = FEATS.map((f) => ({ id: f.id, name: f.name, text: `${needs(f) ? `Needs ${needs(f)}. ` : ''}${f.text}`, fx: f.fx }));
const feat = (id: string, name: string, picks: Record<string, string[]>): ChoiceDef[] => { const x = getFeat(picks[id]?.[0]); return [{ id, kind: 'other', name, count: 1, page: 165, options: featOpts }, ...(x ? featChoices(x, `${id}.f`, picks, ARMS) : [])]; };
/** "asi.4" is the improvement of level 4: one score +2, two scores +1, or a feat. */
function improvements(b: Slice): ChoiceDef[] {
  return asiLevels(b.cls, b.level).flatMap((l): ChoiceDef[] => { const id = `asi.${l}`, how = b.picks[id]?.[0]; return [
    { id, kind: 'other', name: `Improvement of level ${l}`, count: 1, page: 15, options: [{ id: '2', name: 'One score, 2 higher' }, { id: '11', name: 'Two scores, 1 higher' }, { id: 'feat', name: 'A feat', text: 'Feats are an optional rule. Ask your Game Master.' }] },
    ...(how === '2' || how === '11' ? [{ id: `${id}.a`, kind: 'ability' as const, name: how === '2' ? `Level ${l}: the score that is 2 higher` : `Level ${l}: the two scores that are 1 higher`, count: how === '2' ? 1 : 2, from: [...ABILITIES] }] : how === 'feat' ? feat(`${id}.feat`, `Feat of level ${l}`, b.picks) : [])]; });
}
function sources(b: Build): Source[] {
  const out: Source[] = [], add = (step: Step, name: string, features: Source['features'], choices: ChoiceDef[] = [], more: Fx = {}, at?: Slice) => { const all = (k: 'skills' | 'tools' | 'langs') => [...(more[k] ?? []), ...features.flatMap((f) => f.fx?.[k] ?? [])]; out.push({ step, name, at, features, choices, skills: all('skills'), tools: all('tools'), langs: all('langs') }); };
  const first = (l: Feature[] = []) => l.map((f) => ({ ...f, level: 1 })), later = (l: LevelRow[] = [], level: number) => l.filter((f) => f.level <= level).map((f) => ({ ...f, fx: typeof f.fx === 'function' ? f.fx(level) : f.fx }));
  const r = raceRules(b.race), g = getBackground(b.background), all = slicesOf(b);
  if (r) add('race', getRace(b.race)?.name ?? '', first(r.features), [...(r.choices ?? []), ...(b.race === 'human/variant' ? feat('race.feat', 'Feat', b.picks) : [])], { langs: r.langs });
  for (const q of all) {
    const c = CLASS_RULES[q.cls], up = LEVELS[q.cls], info = getClass(q.cls)!, s = q.sub ? c.subs?.[q.sub] : undefined, more = q.sub ? up?.subs[q.sub] : undefined, skills: ChoiceDef[] = q.pre ? gainChoices(q.cls) : [{ id: 'class.skill', kind: 'skill', name: 'Skills of your class', count: c.skills.count, from: c.skills.from, page: info.page }];
    // Another class gives fewer proficiencies. Its names go in front of the names of its choices.
    const mine = (l: ChoiceDef[]) => (q.pre ? l.map((d) => ({ ...d, id: q.pre + d.id, name: `${info.name}: ${d.name}` })) : l), start = (c.choices ?? []).filter((d) => !q.pre || d.kind !== 'tool');
    add('class', info.name, [...first(c.features), ...later(up?.up, q.level)], mine([...skills, ...start, ...(up?.choices?.(q.level, q.sub) ?? []), ...improvements(q)]), q.pre ? { tools: GAIN[q.cls].tools } : {}, q);
    if (q.sub) add('class', getSub(q.cls, q.sub)!.name, [...first(s?.features), ...later(more?.up, q.level)], mine([...(s?.choices ?? []), ...(more?.choices?.(q.level) ?? [])]), {}, q);
  }
  if (g) add('background', g.name, first([g.feature]), backgroundChoices(g, b.picks), { skills: g.skills, tools: g.tools });
  return out;
}

export interface Known { skills: Map<string, string>; tools: Map<string, string>; langs: Map<string, string>; twice: Map<string, string>; choices: Choice[]; sources: Source[]; /** All spells of the character, and where each one comes from. */ spells: Map<string, string>; /** The magic of each class. */ magics: { name: string; cls: string; level: number; sub?: string; magic: Magic }[]; /** The slots of all classes together, without those of a pact. */ slots: number[] }
/**
 * Goes through everything that gives a skill, a tool or a language. Nobody can get the same one two times.
 * If a background gives something that the character already has, the player can choose another one (Player's Handbook, page 125).
 */
export function known(b: Build): Known {
  const src = sources(b), k: Known = { skills: new Map(), tools: new Map(), langs: new Map(), twice: new Map(), choices: [], sources: src, spells: new Map(), magics: [], slots: [] }, all = slicesOf(b);
  const map = { skill: k.skills, tool: k.tools, lang: k.langs } as const, everything = { skill: ALL_SKILLS, tool: TOOLS.map((t) => t.id), lang: LANGS };
  /** The spells that each class has learned. Two classes can learn the same spell. */
  const learned = new Map<string, Map<string, string>>();
  const ask = (d: ChoiceDef, step: Step, from: string, at: Slice = all[0]) => {
    const got = learned.get(at?.pre ?? '') ?? new Map<string, string>(); learned.set(at?.pre ?? '', got);
    const kind = d.kind; let rows: Row[]; const own = (id: string) => (ALL_SKILLS.includes(id) ? k.skills : k.tools);
    if (kind === 'skill' || kind === 'tool' || kind === 'lang') rows = (d.from ?? everything[kind]).map((id) => ({ id, name: nameOf(kind, id), text: kind === 'skill' ? SKILLS.find((s) => s.id === id)?.text : undefined, taken: map[kind].get(id) }));
    else if (kind === 'both') rows = [...ALL_SKILLS, ...(d.from ?? [])].map((id) => ({ id, name: nameOf('both', id), taken: own(id).get(id) }));
    else if (kind === 'spell') { const q = d.spells!, only = q.only ? new Set(b.picks[q.only] ?? []) : undefined; rows = SPELLS.filter((s) => s.level >= q.min && s.level <= q.max && (!q.attack || s.attack) && (only ? only.has(s.id) : q.more?.includes(s.id) || s.classes.some((c) => q.lists.includes(c)))).map((s) => ({ id: s.id, name: s.name, spell: s, taken: given.get(s.id) ?? (only ? undefined : got.get(s.id)) })); }
    else if (kind === 'ability') rows = d.from!.map((id) => ({ id, name: ABILITY_NAMES[id as Ability] })); else if (kind === 'expert') rows = [...[...k.skills.keys()].sort((x, y) => nameOf('skill', x).localeCompare(nameOf('skill', y))), ...(k.tools.has('thieves-tools') ? ['thieves-tools'] : [])].map((id) => ({ id, name: nameOf('expert', id), taken: k.twice.get(id) }));
    else rows = (d.options ?? []).map((o) => ({ id: o.id, name: o.name, text: o.text, taken: why(d, o, at) }));
    const picked = [...new Set(b.picks[d.id] ?? [])].filter((id) => rows.some((r) => r.id === id && !r.taken)).slice(0, d.count), free = rows.filter((r) => !r.taken).length;
    for (const id of picked) { if (kind === 'skill' || kind === 'tool' || kind === 'lang') map[kind].set(id, from); if (d.twice || kind === 'expert') k.twice.set(id, from); if (kind === 'both') own(id).set(id, from); if (kind === 'spell' && !d.spells!.only) { got.set(id, d.name); k.spells.set(id, k.spells.has(id) ? `${k.spells.get(id)}. ${d.name}` : d.name); } const fx = kind === 'other' ? d.options?.find((o) => o.id === id)?.fx : undefined; fx?.skills?.forEach((q) => { if (!k.skills.has(q)) k.skills.set(q, d.name); }); }
    k.choices.push({ ...d, step, rows, picked, open: Math.min(d.count, free) - picked.length });
  };
  /** Why an answer is not possible yet, for example because it needs a higher level. */
  const why = (d: ChoiceDef, o: Opt, at?: Slice): string | undefined => {
    const picks = at?.picks ?? b.picks, level = at?.level ?? b.level, pact = picks['class.pact']?.[0];
    if (o.min && level < o.min) return `from level ${o.min}`; if (o.need === 'eldritch-blast' && !(picks['spell.c'] ?? []).includes('eldritch-blast')) return 'needs the cantrip eldritch blast'; if (o.need && ['blade', 'chain', 'tome'].includes(o.need) && pact !== o.need) return `needs the Pact of the ${o.need[0].toUpperCase()}${o.need.slice(1)}`;
    if (d.id.endsWith('.style') && k.choices.some((c) => c.id !== d.id && c.id.endsWith('.style') && c.picked.includes(o.id))) return 'you have this style'; if (!d.id.endsWith('feat')) return undefined;
    if (k.choices.some((c) => c.id !== d.id && c.id.endsWith('feat') && c.picked.includes(o.id)) && o.id !== 'elemental-adept') return 'you have this feat'; const x = getFeat(o.id)!, s = scoresNow(b);
    if (x.score && !x.score[0].some((a) => s[a] >= x.score![1])) return `needs ${needs(x)}`; if (x.armor && !profs(b, k).armor.has(x.armor)) return `needs ${needs(x)}`; if (x.magic && !given.size && !all.some((q) => magicOf(q.cls, q.sub, q.level, () => 0))) return `needs ${needs(x)}`; return undefined;
  };
  const given = new Map([...givenSpells(b.race, '', undefined, totalOf(b), {}), ...all.flatMap((q) => givenSpells('', q.cls, q.sub, q.level, q.picks))].map((s) => [s.id, s.from])); given.forEach((from, id) => k.spells.set(id, from));
  const give = (s: Source) => { for (const [kind, list] of [['skill', s.skills], ['tool', s.tools], ['lang', s.langs]] as const) { let again = 0; for (const id of list) if (map[kind].has(id)) again++; else map[kind].set(id, s.name); if (again && s.step === 'background') ask({ id: `bg.swap.${kind}`, kind, name: kind === 'skill' ? 'Another skill' : 'Another tool', count: again, help: `You already have ${again > 1 ? 'some' : 'one'} of the ${kind}s of this background. Choose ${again > 1 ? `${again} others` : 'another one'}.`, page: 125 }, 'background', s.name); } };
  // What the race and the class always give comes first, so that nobody chooses it by accident.
  const early = src.filter((s) => s.step !== 'background'), late = src.filter((s) => s.step === 'background');
  early.forEach(give); for (const s of early) for (const d of s.choices) if (d.kind !== 'expert') ask(d, s.step, s.name, s.at); for (const s of late) { give(s); for (const d of s.choices) ask(d, s.step, s.name); }
  for (const q of early) for (const d of q.choices) if (d.kind === 'expert') ask(d, q.step, q.name, q.at);
  // Spells come last, because the number of prepared spells needs the final ability scores.
  if (b.cls) {
    const now = scoresNow(b); if (b.race === 'elf/high') ask({ id: 'spell.race', kind: 'spell', name: 'High Elf Cantrip', count: 1, page: 23, spells: { lists: ['wizard'], min: 0, max: 0 } }, 'spells', 'High elf');
    for (const q of all) { const info = getClass(q.cls)!, magic = magicOf(q.cls, q.sub, q.level, (a) => modOf(now[a])); if (!magic) continue; k.magics.push({ name: info.name, cls: q.cls, level: q.level, sub: q.sub, magic }); for (const d of spellChoices(q.cls, q.sub, q.level, magic, q.picks)) ask({ ...d, id: q.pre + d.id, name: all.length > 1 ? `${info.name}: ${d.name}` : d.name, page: info.page, spells: { ...d.spells!, ...(d.spells!.only ? { only: q.pre + d.spells!.only } : {}) } }, 'spells', info.name, q); }
    k.slots = sharedSlots(k.magics);
  }
  return k;
}
/** The effects of all features, and of the answers that have an effect, such as a fighting style. */
const effects = (k: Known): { fx: Fx; name: string; at?: Slice }[] => [...k.sources.flatMap((s) => s.features.filter((f) => f.fx).map((f) => ({ fx: f.fx!, name: f.name, at: s.at }))).filter((e, i, l) => e.name !== 'Unarmoured Defence' || l.findIndex((q) => q.name === e.name) === i), ...k.choices.flatMap((c) => (c.options ?? []).filter((o) => o.fx && c.picked.includes(o.id)).map((o) => ({ fx: o.fx!, name: c.id === 'race.dragon' ? 'Damage Resistance' : o.name }))), ...k.choices.filter((c) => c.id.endsWith('feat.f.up') && c.name.startsWith('Resilient')).map((c) => ({ fx: { saves: c.picked as Ability[] }, name: 'Resilient' }))];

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
/** All bonuses to the ability scores: from the race, from the improvements and from feats. */
export function gains(b: Build): { label: string; a: Ability; n: number }[] {
  const r = raceRules(b.race), race = getRace(b.race)?.name ?? 'Race', out: { label: string; a: Ability; n: number }[] = Object.entries(r?.ability ?? {}).map(([a, n]) => ({ label: race, a: a as Ability, n: n! })), put = (label: string, n: number, d: { from?: string[]; count: number } | undefined, id: string) => { for (const a of [...new Set(b.picks[id] ?? [])].filter((q) => d?.from?.includes(q)).slice(0, d?.count)) out.push({ label, a: a as Ability, n }); };
  put(race, 1, r?.choices?.find((c) => c.id === 'race.ability'), 'race.ability'); const half = (id: string) => { const x = getFeat(b.picks[id]?.[0]); if (x?.up) put(x.name, 1, { from: x.up, count: 1 }, `${id}.f.up`); }; if (b.race === 'human/variant') half('race.feat');
  for (const q of slicesOf(b)) for (const l of asiLevels(q.cls, q.level)) { const id = `${q.pre}asi.${l}`, how = b.picks[id]?.[0], name = q.pre ? `${getClass(q.cls)!.name} level ${l}` : `Level ${l}`; if (how === '2') put(name, 2, { from: ABILITIES, count: 1 }, `${id}.a`); else if (how === '11') put(name, 1, { from: ABILITIES, count: 2 }, `${id}.a`); else if (how === 'feat') half(`${id}.feat`); }
  return out;
}
export const raises = (b: Build): Partial<Scores> => { const out: Partial<Scores> = {}; for (const g of gains(b)) out[g.a] = (out[g.a] ?? 0) + g.n; return out; };
/** The highest level of a barbarian gives 4 more, and only there a score can be 24. */
const champion = (b: Build, a: Ability) => b.cls === 'barbarian' && b.level >= 20 && (a === 'str' || a === 'con');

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
export const scoresNow = (b: Build): Scores => { const base = b.base ?? scoresOf([10, 10, 10, 10, 10, 10]), up = raises(b); return Object.fromEntries(ABILITIES.map((a) => [a, Math.min(20, base[a] + (up[a] ?? 0)) + (champion(b, a) ? 4 : 0)])) as Scores; };
function profs(b: Build, k = known(b)) {
  const c = CLASS_RULES[b.cls], armor = new Set(c?.armor), weapons = new Set(c?.weapons); for (const m of slicesOf(b).slice(1)) { GAIN[m.cls].armor.forEach((a) => armor.add(a)); GAIN[m.cls].weapons.forEach((a) => weapons.add(a)); } for (const { fx } of effects(k)) { fx.armor?.forEach((a) => armor.add(a)); fx.weapons?.forEach((a) => weapons.add(a)); } return { armor, weapons };
}

// ---- The complete sheet ----
export interface Attack { id: string; name: string; hit: Stat; damage: string; type: string; notes: string[]; good: boolean }
export interface Work extends Known {
  armor: Set<string>; weapons: Set<string>; prof: number; score: Record<Ability, Stat>; mod: Scores; saves: Record<Ability, Stat>; saveProf: Ability[]; skill: Record<string, Stat>;
  ac: Stat; hp: Stat; init: Stat; speed: Stat; passive: Stat; attacks: Attack[]; resist: string[]; senses: string[]; size: string;
  /** The numbers for the spells of each class. */ casts: { name: string; cls: string; ability: Ability; dc: Stat; hit: Stat }[]; /** Numbers that grow with the class, such as Sneak Attack. */ table: [string, string][]; warnings: string[]; todo: Todo[];
}
export interface Todo { step: string; text: string }
const stat = (key: string, parts: { label: string; value: number }[], note?: string): Stat => { const used = parts.filter((p, i) => p.value !== 0 || i === 0), value = parts.reduce((n, p) => n + p.value, 0); return { key, value, worked: value, parts: used, changed: false, note }; };

export function work(b: Build): Work {
  const k = known(b), fx = effects(k), p = profs(b, k), c = CLASS_RULES[b.cls], info = getClass(b.cls), r = raceRules(b.race), up = raises(b), all = gains(b), slices = slicesOf(b), total = totalOf(b), prof = 2 + Math.floor((total - 1) / 4), P = { label: 'Proficiency bonus', value: prof };
  const race = getRace(b.race)?.name ?? 'Race', score = Object.fromEntries(ABILITIES.map((a) => { const x = b.base?.[a] ?? 10, cut = Math.min(0, 20 - x - (up[a] ?? 0)); return [a, stat(`score.${a}`, [{ label: b.base ? 'Your number' : 'Not chosen yet', value: x }, ...all.filter((g) => g.a === a).map((g) => ({ label: g.label, value: g.n })), { label: 'The highest score is 20', value: cut }, { label: 'Primal Champion', value: champion(b, a) ? 4 : 0 }])]; })) as Record<Ability, Stat>;
  const mod = Object.fromEntries(ABILITIES.map((a) => [a, modOf(score[a].value)])) as Scores, M = (a: Ability) => ({ label: `${ABILITY_NAMES[a]} modifier`, value: mod[a] }), saveProf = [...new Set([...(c?.saves ?? []), ...fx.flatMap((e) => e.fx.saves ?? [])])], aura = fx.some((e) => e.fx.aura) ? Math.max(1, mod.cha) : 0, half = (a: Ability) => { const e = fx.find((q) => q.fx.jack) ?? (['str', 'dex', 'con'].includes(a) ? fx.find((q) => q.fx.athlete) : undefined); return e ? [{ label: e.name, value: e.fx.jack ? Math.floor(prof / 2) : Math.ceil(prof / 2) }] : []; };
  const saves = Object.fromEntries(ABILITIES.map((a) => [a, stat(`save.${a}`, [M(a), ...(saveProf.includes(a) ? [P] : []), { label: 'Aura of Protection', value: aura }])])) as Record<Ability, Stat>;
  const skill = Object.fromEntries(SKILLS.map((s) => [s.id, stat(`skill.${s.id}`, [M(s.ability), ...(k.skills.has(s.id) ? [{ ...P, label: `Proficiency bonus (${k.skills.get(s.id)})` }] : half(s.ability)), ...(k.twice.has(s.id) ? [{ label: `Counts double (${k.twice.get(s.id)})`, value: prof }] : [])])]));
  // Armour
  const on = b.gear.filter((i) => i.worn).map((i) => getThing(i.id)?.armor).filter((a) => !!a), body = on.find((a) => a.type !== 'Shield'), shield = on.find((a) => a.type === 'Shield'), dex = Math.max(body?.maxDex ?? 0, body?.type === 'Medium' ? Math.max(0, ...fx.map((e) => e.fx.mediumDex ?? 0)) : 0), warnings: string[] = [];
  const ways = body ? [stat('ac', [{ label: getThing(body.id)!.name, value: body.base }, ...(dex ? [{ label: dex < 9 && mod.dex > dex ? `Dexterity modifier (at most ${dex})` : 'Dexterity modifier', value: Math.min(mod.dex, dex) }] : [])])]
    : [stat('ac', [{ label: 'Without armour', value: 10 }, M('dex')]), ...fx.filter((e) => e.fx.bare && (e.fx.bare.shield || !shield)).map((e) => stat('ac', [{ label: e.name, value: e.fx.bare!.base }, ...e.fx.bare!.plus.map(M)]))];
  const best = ways.reduce((x, y) => (y.value > x.value ? y : x)), ac = stat('ac', [...best.parts, { label: 'Shield', value: shield?.base ?? 0 }, ...(body ? fx.filter((e) => e.fx.acArmor).map((e) => ({ label: e.name, value: e.fx.acArmor! })) : [])]);
  const slow = !!body?.str && score.str.value < body.str && !fx.some((e) => e.fx.steady);
  for (const a of on) if (!p.armor.has(a.type)) warnings.push(`You are not proficient with ${getThing(a.id)!.name.toLowerCase()}. While you use it, you have disadvantage on everything that needs Strength or Dexterity, and you cannot cast spells.`);
  if (slow) warnings.push(`${getThing(body!.id)!.name} needs a Strength of ${body!.str}. Without it, your speed is 10 feet lower.`); if (body?.stealth && !(body.type === 'Medium' && fx.some((e) => e.fx.mediumDex))) warnings.push(`${getThing(body.id)!.name} gives you disadvantage on Stealth checks.`);
  const die = info?.die ?? 8, extra = fx.filter((e) => e.fx.hpLevel), many = slices.length > 1, dieOf = (cls: string) => getClass(cls)!.die, rest = slices.map((q, i) => ({ q, n: q.level - (i ? 0 : 1), d: dieOf(q.cls) })).filter((q) => q.n > 0);
  const low = Math.max(0, 1 - (die + mod.con)) + rest.reduce((s, q) => s + q.n * Math.max(0, 1 - (q.d / 2 + 1 + mod.con)), 0);
  const hp = stat('hp', [{ label: `Level 1: the highest number of a d${die}`, value: die }, { label: 'Constitution modifier', value: mod.con }, ...rest.map(({ q, n, d }) => ({ label: many ? `${getClass(q.cls)!.name}, ${n === 1 ? 'one more level' : `${n} more levels`}: ${d / 2 + 1} each` : `Levels 2 to ${b.level}: ${d / 2 + 1} each`, value: (d / 2 + 1) * n })), ...(total > 1 ? [{ label: 'Constitution modifier for these levels', value: mod.con * (total - 1) }] : []), ...extra.map((e) => ({ label: e.name, value: e.fx.hpLevel! * (e.at?.level ?? total) })), { label: 'Each level gives at least 1', value: low }]);
  const speed = stat('speed', [{ label: race, value: r?.speed ?? 30 }, ...fx.filter((e) => e.fx.speed && (e.name !== 'Fast Movement' || body?.type !== 'Heavy')).map((e) => ({ label: e.name, value: e.fx.speed! })), ...(!body && !shield ? fx.filter((e) => e.fx.fast).map((e) => ({ label: e.name, value: e.fx.fast! })) : []), { label: 'Armour that is too heavy', value: slow ? -10 : 0 }]);

  // Attacks
  const fists = slices.find((q) => q.cls === 'monk')?.level ?? 0, fistDie = fists >= 17 ? 10 : fists >= 11 ? 8 : fists >= 5 ? 6 : 4, monk = fx.some((e) => e.fx.martial) && !body && !shield, bow = fx.find((e) => e.fx.rangedHit), duel = fx.find((e) => e.fx.duel), sign = (n: number) => (n ? (n > 0 ? ` + ${n}` : ` − ${-n}`) : '');
  const attack = (w: Weapon): Attack => {
    const good = p.weapons.has(w.group) || p.weapons.has(w.id), has = (q: string) => w.props.includes(q), mine = monk && !w.ranged && (w.id === 'shortsword' || (w.group === 'Simple' && !has('Heavy') && !has('Two-handed'))), a: Ability = w.ranged && !has('Finesse') ? 'dex' : has('Finesse') || mine ? (mod.dex >= mod.str ? 'dex' : 'str') : 'str';
    const one = mine && !(Number(w.dice.split('d')[1]) >= fistDie) ? `1d${fistDie}` : w.dice, plus = mod[a] + (duel && !w.ranged && !has('Two-handed') ? duel.fx.duel! : 0), dmg = w.id === 'net' ? 'No damage' : `${one}${sign(plus)}`;
    return { id: w.id, name: w.name, good, type: w.id === 'net' ? '' : w.type.toLowerCase(), damage: dmg, hit: stat(`hit.${w.id}`, [M(a), ...(good ? [P] : []), ...(bow && w.ranged ? [{ label: bow.name, value: bow.fx.rangedHit! }] : [])], good ? undefined : 'You are not proficient with this weapon.'),
      notes: [...(w.versatile ? [`With two hands: ${w.versatile}${sign(mod[a])}`] : []), ...(w.range ? [`Range ${w.range[0]}/${w.range[1]} feet`] : []), ...w.props.filter((q) => q !== 'Versatile')] };
  };
  const seen = new Set<string>(), attacks = b.gear.flatMap((i) => { const w = getThing(i.id)?.weapon; if (!w || seen.has(w.id)) return []; seen.add(w.id); return [attack(w)]; }), fist: Ability = monk && mod.dex > mod.str ? 'dex' : 'str';
  if (b.cls) attacks.push({ id: 'fist', name: 'Fist', good: true, type: 'bludgeoning', damage: monk ? `1d${fistDie}${sign(mod[fist])}` : String(Math.max(0, 1 + mod.str)), hit: stat('hit.fist', [M(fist), P]), notes: [] });
  const casts = k.magics.map(({ name, cls, magic: { ability } }) => ({ name, cls, ability, dc: stat(`spell.dc.${cls}`, [{ label: 'Always', value: 8 }, P, M(ability)]), hit: stat(`spell.hit.${cls}`, [P, M(ability)]) }));
  // Two classes can have a number with the same name, for example for Channel Divinity. Then the name of the class makes it clear.
  const rows = slices.flatMap((q) => { const l = LEVELS[q.cls]; return [...(l.table?.(q.level) ?? []), ...(q.sub ? l.subs[q.sub]?.table?.(q.level) ?? [] : [])].map(([key, v]) => ({ q, key, v })); }), table = rows.map(({ q, key, v }): [string, string] => [rows.filter((o) => o.key === key).length > 1 ? `${key} (${getClass(q.cls)!.name})` : key, v]);

  const todo: Todo[] = []; for (const [step, list] of [['race', b.race], ['class', b.cls]]) if (!list) todo.push({ step, text: `Choose a ${step}` });
  const open = (q: Choice) => { if (q.open > 0) todo.push({ step: q.step, text: `${q.name}: choose ${q.open === 1 ? 'one' : q.open}` }); }; k.choices.filter((q) => q.step === 'race' || q.step === 'class').forEach(open);
  for (const q of slices) { const c2 = getClass(q.cls)!; if (q.level >= c2.subAt && !q.sub) todo.push({ step: 'class', text: q.pre ? `Choose a subclass of the ${c2.name.toLowerCase()} (${c2.subWord})` : `Choose a subclass (${c2.subWord})` }); } if (!b.base) todo.push({ step: 'scores', text: 'Place your ability scores' }); else if (b.method === 'points' && spent(b.base) < POINTS) todo.push({ step: 'scores', text: `${POINTS - spent(b.base)} points are left for your ability scores` });
  if (!b.background) todo.push({ step: 'background', text: 'Choose a background' }); k.choices.filter((q) => q.step === 'background').forEach(open); k.choices.filter((q) => q.step === 'spells').forEach(open);
  return { ...k, ...p, prof, score, mod, saves, saveProf, skill, ac, hp, init: stat('init', [M('dex'), ...half('dex'), ...fx.filter((e) => e.fx.init).map((e) => ({ label: e.name, value: e.fx.init! }))]), speed, passive: stat('passive', [{ label: 'Always', value: 10 }, ...skill.perception.parts, ...fx.filter((e) => e.fx.passive).map((e) => ({ label: e.name, value: e.fx.passive! }))]), attacks, casts, table, warnings, todo,
    resist: [...new Set(fx.flatMap((e) => e.fx.resist ?? []))], senses: [...new Set(fx.flatMap((e) => e.fx.senses ?? []))], size: r?.size ?? '' };
}
/** Open choices about the first equipment. They matter only before the character exists. */
export const kitTodo = (b: Build): Todo[] => (b.funds === 'gold' ? (b.gear.length ? [] : [{ step: 'equipment', text: 'Buy your equipment' }]) : kitChoices(b, profs(b)).filter((q) => q.open > 0).map((q) => ({ step: 'equipment', text: `Equipment, ${q.name.toLowerCase()}` })));

// ---- The barkeep decides ----
/** Spells that are useful for most characters. The barkeep prefers them. */
const STAPLES = new Set('fire-bolt sacred-flame eldritch-blast vicious-mockery produce-flame mage-hand light guidance minor-illusion prestidigitation bless cure-wounds healing-word shield mage-armor magic-missile sleep detect-magic hex hunters-mark faerie-fire thunderwave armor-of-agathys goodberry entangle command guiding-bolt misty-step hold-person invisibility spiritual-weapon lesser-restoration pass-without-trace suggestion scorching-ray fireball counterspell dispel-magic fly haste revivify spirit-guardians hypnotic-pattern call-lightning aid polymorph banishment greater-invisibility dimension-door raise-dead mass-cure-wounds wall-of-force hold-monster heal disintegrate teleport'.split(' '));
/** Fills everything that is still open with choices that fit the class. Choices of the player stay as they are. */
export function fillOpen(b: Build, rnd: () => number = Math.random): Build {
  const c = CLASS_RULES[b.cls]; if (!c || !b.race) return b; const one = <T>(l: readonly T[]) => l[Math.min(l.length - 1, Math.floor(rnd() * l.length))], info = getClass(b.cls)!; let n: Build = { ...b, picks: { ...b.picks } };
  if (n.level >= info.subAt && !subFor(n.cls, n.sub, n.level)) n.sub = one(info.subs).id; n.more = (n.more ?? []).map((m) => { const c2 = getClass(m.cls)!; return m.level >= c2.subAt && !subFor(m.cls, m.sub, m.level) ? { ...m, sub: one(c2.subs).id } : m; }); if (!n.base) { n.method = 'array'; n.base = place(ARRAY, n.cls); }
  if (n.method === 'points' && n.base) for (let i = 0; i < 60; i++) { const a = c.best.find((x) => n.base![x] < 15 && spent({ ...n.base!, [x]: n.base![x] + 1 }) <= POINTS); if (!a) break; n.base = { ...n.base, [a]: n.base[a] + 1 }; }
  if (!n.background) n.background = one(c.backgrounds); if (!getBackground(n.background)) n.background = BACKGROUNDS[0].id;
  // One answer can open a new choice, so this looks again until nothing is open.
  const TOP = [...c.best]; for (let i = 0; i < 260; i++) {
    const open = [...known(n).choices, ...kitChoices(n, profs(n))].find((q) => q.open > 0); if (!open) break;
    const free = open.rows.filter((r) => !r.taken && !open.picked.includes(r.id)), rank = (id: string) => { const s = SKILLS.find((x) => x.id === id); return s ? c.best.indexOf(s.ability) + rnd() * 2.5 : rnd(); };
    let next: string; if (open.kind === 'skill' || open.kind === 'expert' || open.kind === 'both') next = [...free].map((r) => [rank(r.id), r.id] as const).sort((x, y) => x[0] - y[0])[0][1]; else if (/(^|:)asi\.\d+$/.test(open.id)) next = '2'; else if (open.kind === 'ability') { const now = scoresNow(n), add = open.id.endsWith('.a') && n.picks[open.id.slice(0, -2)]?.[0] === '2' ? 2 : 1; next = TOP.find((a) => free.some((r) => r.id === a) && now[a] + add <= 20) ?? free[0].id; }
    else if (open.kind === 'spell') next = [...free].map((q) => [rnd() - (STAPLES.has(q.id) ? 0.7 : 0), q.id] as const).sort((x, y) => x[0] - y[0])[0][1]; else if (open.kind === 'weapon') next = one(c.arms.filter((a) => free.some((r) => r.id === a)).concat(open.name === 'Musical instrument' ? n.picks['class.tool'] ?? [] : [])) ?? one(free).id; else if (open.id === 'class.style') next = one(n.cls === 'fighter' ? ['defense', 'dueling'] : free.map((r) => r.id)); else next = one(free).id;
    n = { ...n, picks: { ...n.picks, [open.id]: [...open.picked, next] } };
  }
  const good = ALIGNMENTS.slice(0, 6); return { ...n, align: n.align || one(good).id, traits: n.traits || one(IDEAS.traits), ideal: n.ideal || one(IDEAS.ideal), bond: n.bond || one(IDEAS.bond), flaw: n.flaw || one(IDEAS.flaw) };
}
