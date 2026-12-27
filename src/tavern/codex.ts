/** The codex: every entry that a player can read, and the search that ponders a question. It takes its facts from the same rules as the character maker. */
import { CLASSES, RACES, SUB_LINE } from './basics';
import { BACKGROUNDS } from './rules/backgrounds';
import { CLASS_RULES } from './rules/classes';
import { FEATS, needs } from './rules/feats';
import { KIND_NAMES, money, THINGS, type Thing } from './rules/gear';
import { RULES, type Group } from './rules/howto';
import { LEVELS } from './rules/levels';
import { abilityRolls, spellRolls, type Line } from './rules/dice';
import { SPELLS } from './rules/magic';
import { ABILITY_NAMES, ABILITY_TEXT, ABILITIES, nameOf, SKILLS, TOOLS, type ChoiceDef, type Feature } from './rules/model';
import { raceRules } from './rules/races';
import { GAIN, gainChoices, needText } from './rules/multi';
import { armorText, thingText, weaponText } from './steps';

export type Cat = 'rules' | 'fight' | 'conditions' | 'world' | 'magic' | 'races' | 'classes' | 'backgrounds' | 'feats' | 'spells' | 'gear';
export interface Part { name?: string; page?: number; text: string; level?: number; /** What to roll. */ rolls?: Line[] }
export interface Entry { id: string; cat: Cat; name: string; page?: number; /** A short line for lists. */ line: string; facts: [string, string][]; parts: Part[]; list?: string[]; /** More words for the search. */ words: string; cut?: string; group?: string }
export const CATS: { id: Cat; name: string; text: string }[] = [
  { id: 'rules', name: 'How to play', text: 'Dice, checks and characters' }, { id: 'fight', name: 'Fights', text: 'Turns, attacks and wounds' }, { id: 'conditions', name: 'Conditions', text: 'Blinded, poisoned and more' }, { id: 'world', name: 'The world', text: 'Travel, rest and money' }, { id: 'magic', name: 'How magic works', text: 'Slots, rituals and concentration' }, { id: 'spells', name: 'Spells', text: 'All spells of the book' },
  { id: 'races', name: 'Races', text: 'The people of the world' }, { id: 'classes', name: 'Classes', text: 'Classes and subclasses' }, { id: 'backgrounds', name: 'Backgrounds', text: 'Life before the adventure' }, { id: 'feats', name: 'Feats', text: 'Special talents' }, { id: 'gear', name: 'Equipment', text: 'Weapons, armour and tools' },
];
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const part = (f: Pick<Feature, 'name' | 'page' | 'text'> & { level?: number }): Part => ({ name: f.name, page: f.page, text: f.text, level: f.level, rolls: abilityRolls(f.name) });
const choice = (c: ChoiceDef): Part[] => (c.kind === 'other' ? (c.options ?? []).filter((o) => o.text).map((o) => ({ name: `${c.name}: ${o.name}`, text: o.text!, page: c.page, rolls: abilityRolls(o.name) })) : []);
/** The choices of a class grow with the level, so level 20 shows all of them. */
const unique = (l: ChoiceDef[]) => l.filter((c, i) => l.findIndex((d) => d.name === c.name && d.options === c.options) === i);
const secondText = (cls: string) => { const g = GAIN[cls]; return [g.armor.length && armorText(g.armor), g.weapons.length && weaponText(g.weapons), ...(g.tools ?? []).map((t) => nameOf('tool', t).toLowerCase()), ...gainChoices(cls).map((c) => (c.kind === 'skill' ? 'one skill' : 'one musical instrument'))].filter(Boolean).join(', ') || 'no armour or weapons'; };
const first = (t: string, s = t.replace(/^(\d+\. |\* )/, '')) => /^.*?[.!?](?= |$)/.exec(s)?.[0] ?? s;

function make(): Entry[] {
  const out: Entry[] = [], add = (cat: Cat, name: string, e: Partial<Entry> & { id?: string }) => { const parts = e.parts ?? []; out.push({ cat, name, id: e.id ?? slug(name), line: e.line ?? first(parts[0]?.text ?? ''), facts: (e.facts ?? []).filter(([, v]) => v), parts, words: e.words ?? '', page: e.page, list: e.list, cut: e.cut, group: e.group }); };
  const place: Record<Group, Cat> = { rules: 'rules', hero: 'rules', fight: 'fight', conditions: 'conditions', world: 'world', magic: 'magic' };
  for (const r of RULES) add(place[r.group], r.name, { page: r.page, words: r.words, parts: r.text.map((text) => ({ text })), line: first(r.text[0]), group: r.group === 'hero' ? 'Your character' : r.group === 'rules' ? 'Rolling dice' : undefined });
  for (const a of ABILITIES) add('rules', ABILITY_NAMES[a], { page: { str: 175, dex: 176, con: 177, int: 177, wis: 178, cha: 178 }[a], group: 'Abilities and skills', words: 'ability score', parts: [{ text: ABILITY_TEXT[a] }], list: SKILLS.filter((s) => s.ability === a).map((s) => `rules/${slug(s.name)}`) });
  for (const s of SKILLS) add('rules', s.name, { page: 174, group: 'Abilities and skills', words: 'skill check', facts: [['Ability', ABILITY_NAMES[s.ability]]], parts: [{ text: s.text }] });
  for (const r of RACES) for (const k of r.kinds?.length ? [undefined, ...r.kinds] : [undefined]) {
    // A race with several kinds has one page for what they share, and one page for each kind.
    const mine = raceRules(k ? `${r.id}/${k.id}` : r.kinds?.length ? `${r.id}/${r.kinds[0].id}` : r.id); if (!mine) continue;
    const others = r.kinds?.map((q) => raceRules(`${r.id}/${q.id}`)!) ?? [], shared = (f: Feature) => others.length === 0 || others.every((o) => o.features.some((q) => q.name === f.name && q.text === f.text)), features = k ? mine.features : mine.features.filter(shared);
    add('races', k?.name ?? r.name, { page: k?.page ?? r.page, line: k ? `A kind of ${r.name.toLowerCase()}.` : r.line, cut: r.id, words: `race people ${r.name}`, facts: [['Scores', k || !others.length ? Object.entries(mine.ability).map(([a, n]) => `${ABILITY_NAMES[a as keyof typeof ABILITY_NAMES]} +${n}`).join(', ') : 'They depend on the kind'], ['Size', mine.size], ['Speed', `${mine.speed} feet`], ['Languages', mine.langs.join(', ')]], parts: [{ text: r.line }, ...features.map(part), ...(k || !others.length ? (mine.choices ?? []).flatMap(choice) : [])], list: k ? undefined : r.kinds?.map((q) => `races/${slug(q.name)}`) });
  }
  for (const c of CLASSES) {
    const r = CLASS_RULES[c.id], up = LEVELS[c.id], one = (f: Feature) => ({ ...part(f), level: 1 });
    add('classes', c.name, { page: c.page, line: c.line, cut: c.id, words: 'class', facts: [['Hit Die', `d${c.die}`], ['Saving throws', r.saves.map((a) => ABILITY_NAMES[a]).join(', ')], ['Armour', armorText(r.armor)], ['Weapons', weaponText(r.weapons)], ['Skills', `${r.skills.count} of these: ${r.skills.from.map((s) => nameOf('skill', s)).join(', ')}`], ['Subclass', `at level ${c.subAt}`], ['As a second class, it needs', needText(c.id)], ['As a second class, it gives', secondText(c.id)]], parts: [{ text: c.line }, ...r.features.map(one), ...(up?.up ?? []).map(part), ...unique([...(r.choices ?? []), ...(up?.choices?.(20) ?? [])]).flatMap(choice)], list: c.subs.map((s) => `classes/${slug(s.name)}`) });
    for (const s of c.subs) { const a = r.subs?.[s.id], b = up?.subs[s.id], always = Object.entries(b?.always ?? {}), names = (ids: string) => ids.split(/[ ,]+/).filter(Boolean).map((id) => SPELLS.find((q) => q.id === id)?.name ?? id).join(', '); add('classes', s.name, { page: s.page, line: SUB_LINE[s.id], cut: `sub-${s.id}`, words: `subclass ${c.name} ${c.subWord}`, facts: [['Class', c.name], ['From level', String(c.subAt)]], parts: [...(a?.features ?? []).map(one), ...(b?.up ?? []).map(part), ...unique([...(a?.choices ?? []), ...(b?.choices?.(20) ?? [])]).flatMap(choice), ...always.map(([l, ids]) => ({ name: 'Spells that you always have', level: Number(l), text: `${names(ids)}.` }))] }); }
  }
  for (const b of BACKGROUNDS) add('backgrounds', b.name, { page: b.page, cut: `bg-${b.id}`, line: b.line, words: 'background', facts: [['Skills', b.skills.map((s) => nameOf('skill', s)).join(', ')], ['Tools', b.tools.map((t) => nameOf('tool', t)).join(', ')], ['You can choose', b.choices.map((c) => `${c.count} × ${c.name.toLowerCase()}`).join(', ')], ['Gold', `${b.gp} gp`]], parts: [{ text: b.line }, part(b.feature), ...(b.variants ? [{ name: 'Other forms', text: b.variants }] : [])] });
  for (const f of FEATS) add('feats', f.name, { page: f.page, words: 'feat talent', facts: [['You need', needs(f)], ['Scores', f.up ? `+1 to ${f.up.map((a) => ABILITY_NAMES[a]).join(' or ')}` : '']], parts: [{ text: f.text ?? '', rolls: abilityRolls(f.name) }] });
  const save = (s?: string) => (s ? ABILITY_NAMES[s as keyof typeof ABILITY_NAMES] : ''), named = (id: string) => CLASSES.find((c) => c.id === id)?.name ?? id;
  for (const s of SPELLS) add('spells', s.name, { id: s.id, page: s.page, group: s.level ? `Level ${s.level}` : 'Cantrips', words: `spell ${s.level ? `level ${s.level}` : 'cantrip'} ${s.school} ${s.classes.join(' ')} ${s.conc ? 'concentration' : ''} ${s.ritual ? 'ritual' : ''} ${/\b(regain|heal|hit points? back|gets? \S* ?hit points)/i.test(s.text) ? 'healing' : ''}`, facts: [['Level', s.level ? String(s.level) : 'Cantrip'], ['School', s.school], ['Casting time', s.time], ['Range', s.range], ['Components', s.comps], ['Duration', s.duration], ['Concentration', s.conc ? 'yes' : ''], ['Ritual', s.ritual ? 'yes' : ''], ['Saving throw', save(s.save)], ['Classes', s.classes.map(named).join(', ')]], parts: [{ text: s.text, rolls: spellRolls(s) }] });
  const at = (t: Thing) => ({ weapon: 149, armor: 145, tool: 154, pack: 151, gear: 150 })[t.kind];
  for (const t of THINGS) add('gear', t.name, { id: t.id, page: at(t), group: KIND_NAMES[t.kind], words: `${KIND_NAMES[t.kind]} ${t.weapon ? `${t.weapon.group} weapon ${t.weapon.ranged ? 'ranged' : 'melee'}` : ''} ${t.armor ? 'armor' : ''} price buy`, facts: [['Price', money(t.cp)], ['Weight', t.lb ? `${t.lb} lb` : ''], ['Damage', t.weapon && t.weapon.dice !== '0' ? `${t.weapon.dice} ${t.weapon.type.toLowerCase()}` : ''], ['Kind', t.weapon ? `${t.weapon.group}, ${t.weapon.ranged ? 'ranged' : 'melee'}` : ''], ['Properties', t.weapon?.props.join(', ') ?? ''], ['Disadvantage on Stealth', t.armor?.stealth ? 'yes' : '']], parts: [{ text: t.weapon ? `${thingText(t)}.` : t.armor ? `${thingText(t)}.` : t.text || (t.contains ? `This pack contains: ${t.contains.join(', ')}.` : TOOLS.some((q) => q.id === t.id) ? 'If you are proficient with this tool, you add your proficiency bonus when you use it.' : 'A simple object. Its use is clear from its name.') }] });
  // Two entries of one part never share an address.
  const seen = new Map<string, number>(); for (const e of out) { const k = `${e.cat}/${e.id}`, n = seen.get(k) ?? 0; seen.set(k, n + 1); if (n) e.id = `${e.id}-${n + 1}`; }
  return out;
}
let all: Entry[] | undefined;
export const entries = () => (all ??= make());
export const inCat = (cat: string) => entries().filter((e) => e.cat === cat);
export const getEntry = (path: string) => entries().find((e) => `${e.cat}/${e.id}` === path);

// ---- Ponder: the search ----
const STOP = new Set('a an and are as at be been but by can could do does did for from get gets give has have how i if in into is it its me my of on or our please should so tell that the their them then there these they this to us was we what whats when where which who why will with would you your about explain mean means work works happens happen many much need use using want find show some any make'.split(' '));
/** Words that players use, and the words of the codex. */
const LIKE: Record<string, string> = { heal: 'healing', cure: 'healing', hp: 'hit points', health: 'hit points', crit: 'critical', critical: 'critical hit', ac: 'armour class', armor: 'armour', dying: 'death saving', die: 'death saving', dead: 'death', killed: 'death', xp: 'experience', sleep: 'long rest', sleeping: 'long rest', camp: 'long rest', tired: 'exhaustion', money: 'coins', gold: 'coins', run: 'dash', flee: 'disengage', escape: 'disengage grapple', wrestle: 'grapple', punch: 'unarmed', dual: 'two weapons', dc: 'difficulty', stats: 'ability scores', invisible: 'invisible unseen', dark: 'darkness', night: 'darkness', horse: 'mount', ride: 'mount', drown: 'breath', multiclass: 'more than one class', asi: 'improvement', paralyzed: 'paralysed', fireballs: 'fireball', sneak: 'stealth hide', sneaking: 'stealth hide', stealing: 'sleight', steal: 'sleight', lockpick: 'thieves', lock: 'thieves', hungry: 'food', thirsty: 'water', potion: 'potion healing', gm: 'game master', wild: 'wild', shapeshift: 'wild shape', pet: 'companion familiar', summon: 'conjure', undead: 'undead', flying: 'fly', teleport: 'teleport' };
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '');
const stem = (w: string) => (w.length > 5 && w.endsWith('ing') ? w.slice(0, -3) : w.length > 4 && w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.length > 4 && w.endsWith('ed') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w).replace(/([^aeiouls])\1$/, '$1').replace(/e$/, '');
const cutUp = (s: string) => plain(s).split(/[^a-z0-9]+/).filter(Boolean);
/** How many letters differ. It stops when there are more than "max". */
function apart(a: string, b: string, max: number): number { if (Math.abs(a.length - b.length) > max) return max + 1; let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; if (Math.min(...row) > max) return max + 1; } return row[b.length]; }
interface Doc { e: Entry; name: string; words: Map<string, number> }
let index: { docs: Doc[]; rare: Map<string, number> } | undefined;
function prepare() {
  if (index) return index; const rare = new Map<string, number>();
  const docs = entries().map((e): Doc => { const words = new Map<string, number>(), put = (s: string, n: number) => { for (const w of cutUp(s)) { const k = stem(w); if (!STOP.has(w)) words.set(k, Math.max(words.get(k) ?? 0, n)); } }; e.parts.forEach((p) => { put(p.text, 1); put(p.name ?? '', 3); }); e.facts.forEach(([k, v]) => { put(k, 1); put(v, 1.5); }); put(e.words, 3.5); put(e.name, 8); for (const k of words.keys()) rare.set(k, (rare.get(k) ?? 0) + 1); return { e, name: plain(e.name), words }; });
  return (index = { docs, rare });
}
export interface Found { entry: Entry; score: number; /** The part of the entry that answers the question best. */ part?: Part }
/** Understands whole questions, everyday words and small spelling mistakes. The best answer comes first. */
export function ponder(question: string, most = 24): Found[] {
  const { docs, rare } = prepare(), raw = cutUp(question), said = raw.filter((w) => !STOP.has(w)), use = said.length ? said : raw; if (!use.length) return [];
  const flat = plain(question).replace(/[^a-z0-9]+/g, ' ').trim(), N = docs.length, known = [...rare.keys()];
  const terms = use.slice(0, 12).map((w) => { const k = stem(w), out = new Map<string, number>(); if (rare.has(k)) out.set(k, 1); for (const l of cutUp(LIKE[w] ?? '')) if (!STOP.has(l) && rare.has(stem(l))) out.set(stem(l), Math.max(out.get(stem(l)) ?? 0, 0.9)); if (k.length > 2) for (const q of known) if (q !== k && q.startsWith(k)) out.set(q, Math.max(out.get(q) ?? 0, 0.55)); if (!rare.has(k) && k.length > 3) { const max = k.length > 6 ? 2 : 1; for (const q of known) { const n = q.length > 3 ? apart(k, q, max) : 9; if (n <= max) out.set(q, Math.max(out.get(q) ?? 0, 0.8 - n * 0.2)); } } return out; });
  const list = docs.map((d) => {
    let score = 0, hit = 0; for (const t of terms) { let best = 0; for (const [k, n] of t) { const v = d.words.get(k); if (v) best = Math.max(best, v * n * Math.log(1 + N / rare.get(k)!)); } if (best) hit++; score += best; }
    if (!hit) return null; score *= (hit / terms.length) ** 1.5; const only = said.join(' '), rule = ['rules', 'fight', 'conditions', 'world', 'magic'].includes(d.e.cat), asks = /\b(how|what|when|can|do|does|why|happens?)\b/.test(flat); if (d.name === flat || (d.name === only && (rule || !asks))) score += 90; else if (` ${flat} `.includes(` ${d.name} `)) score += 28 + d.name.length; else if (d.name.startsWith(only) && only.length > 2) score += 22;
    // The rules answer a question better than one spell or one object that uses the same words.
    if (rule) score *= asks ? 1.6 : 1.15; return { d, score };
  }).filter((q): q is { d: Doc; score: number } => !!q).sort((a, b) => b.score - a.score), top = list[0]?.score ?? 0;
  const keys = new Set(terms.flatMap((t) => [...t.keys()]));
  return list.filter((q) => q.score > top * 0.22).slice(0, most).map(({ d, score }) => { const best = d.e.parts.filter((p) => p.name).map((p) => ({ p, n: new Set(cutUp(p.name!).map(stem).filter((w) => keys.has(w))).size * 2 + new Set(cutUp(p.text).map(stem).filter((w) => keys.has(w))).size })).sort((a, b) => b.n - a.n)[0]; return { entry: d.e, score, part: best && best.n > 2 ? best.p : undefined }; });
}
