// Joins the open-rules spell data, the summaries written for this app and the
// handbook spell lists into the files that the app loads.
// Run with: npm run data
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const lines = (p) => read(p).split('\n').filter((l) => l.trim() && !l.startsWith('#'));
const slug = (s) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const curl = (s) => s.replace(/'/g, '’');

const summaries = new Map();
for (const f of ['data/summaries-0-2.txt', 'data/summaries-3-9.txt'])
  for (const l of lines(f)) {
    const i = l.indexOf('|');
    summaries.set(l.slice(0, i), l.slice(i + 1));
  }

const spells = [];
const full = {};
const aliases = {};
const problems = [];
let checked = 0;

const BEAMS = { 'eldritch-blast': { 1: 1, 5: 2, 11: 3, 17: 4 } };
const RAYS = { 'scorching-ray': 3, 'magic-missile': 3 };

for (const s of JSON.parse(read('data/srd/spells.json'))) {
  const id = slug(s.name);
  const text = summaries.get(s.name);
  if (!text) { problems.push(`No summary: ${s.name}`); continue; }
  // Every number in a summary must also appear in the open rules text.
  const source = [...s.desc, ...(s.higher_level ?? []), s.duration, s.range, s.casting_time, s.material ?? ''].join(' ').replace(/,(\d)/g, '$1');
  for (const n of text.replace(/,(\d)/g, '$1').match(/\d+d\d+|\d+/g) ?? [])
    if (checked++, !new RegExp(`(^|[^\\d])${n}([^\\d]|$)`).test(source)) problems.push(`${s.name}: "${n}" is not in the source text`);
  const roll = (s.damage ?? []).flatMap((d, i) => {
    const at = d.damage_at_slot_level ?? d.damage_at_character_level;
    if (!at) return [];
    const clean = Object.fromEntries(Object.entries(at).map(([k, v]) => {
      const alt = String(v).split(/ OR /i);
      return [k, (i === 0 ? alt.at(-1) : alt[0]).replace(/\s+/g, '').replace(/MOD/g, 'mod')];
    }));
    return [{ type: d.damage_type?.name.toLowerCase() ?? '', by: d.damage_at_slot_level ? 'slot' : 'level', at: clean }];
  });
  if (s.heal_at_slot_level) roll.push({
    type: 'healing', by: 'slot',
    at: Object.fromEntries(Object.entries(s.heal_at_slot_level).map(([k, v]) => [k, String(v).replace(/\s+/g, '').replace(/MOD/g, 'mod')])),
  });
  if (BEAMS[id]) roll.forEach((r) => { r.at = { 1: '1d10' }; r.beams = BEAMS[id]; });
  if (RAYS[id]) roll.forEach((r) => { r.at = Object.fromEntries(Object.keys(r.at).map((k) => [k, id === 'magic-missile' ? '1d4+1' : '2d6'])); r.rays = RAYS[id]; });
  spells.push({
    id, name: curl(s.name), level: s.level, school: s.school.name, time: s.casting_time,
    range: s.range + (s.range === 'Self' && s.area_of_effect ? ` (${s.area_of_effect.size}-foot ${s.area_of_effect.type})` : ''),
    comps: s.components.join(', ') + (s.material ? ` (${curl(s.material.replace(/\.$/, '').replace(/^[A-Z](?=[a-z ])/, (c) => c.toLowerCase()))})` : ''),
    duration: s.concentration ? `Concentration, ${s.duration.replace(/^U/, 'u')}` : s.duration,
    conc: s.concentration || undefined, ritual: s.ritual || undefined,
    attack: s.attack_type, save: s.dc ? [s.dc.dc_type.index, s.dc.dc_success] : undefined,
    roll: roll.length ? roll : undefined, text: curl(text), src: 'srd',
  });
  full[id] = [...s.desc, ...(s.higher_level ?? []).map((h) => `At higher levels. ${h}`)];
}

function parseRoll(spec, level) {
  if (!spec) return undefined;
  let rest = spec, step = null, every = 1;
  const m = rest.match(/ \+(\d+(?:d\d+)?)(\/2)?( each)?$/);
  if (m) { step = m[1]; every = m[2] ? 2 : 1; rest = rest.slice(0, m.index); }
  return rest.split(' + ').map((part) => {
    const p = part.match(/^(\d+(?:d\d+)?(?:\+(?:mod|\d+))?) (.+?)( cantrip| beams)?$/);
    if (!p) { problems.push(`Cannot read roll "${spec}"`); return null; }
    const [, base, type, mode] = p;
    if (mode) {
      const [n, d] = base.split('d').map(Number);
      const mult = { 1: 1, 5: 2, 11: 3, 17: 4 };
      return mode === ' beams'
        ? { type, by: 'level', at: { 1: base }, beams: mult }
        : { type, by: 'level', at: Object.fromEntries(Object.entries(mult).map(([k, x]) => [k, `${n * x}d${d}`])) };
    }
    if (level === 0) return { type, by: 'level', at: { 1: base } };
    const at = {};
    for (let l = level; l <= 9; l++) {
      const extra = step ? Math.floor((l - level) / every) : 0;
      const [dice, plus] = base.split('+');
      if (dice.includes('d')) {
        const [n, d] = dice.split('d').map(Number);
        const add = step?.includes('d') ? Number(step.split('d')[0]) * extra : 0;
        at[l] = `${n + add}d${d}${plus ? `+${plus}` : ''}`;
      } else at[l] = String(Number(dice) + (step ? Number(step) * extra : 0));
      if (!step) break;
    }
    return { type, by: 'slot', at };
  });
}

function addExtra(file, src) {
  for (const l of lines(file)) {
    const c = l.split('|');
    const [name, lvl, school, time, range, comps, duration, hit, roll] = c;
    const text = c[10];
    if (!text) { problems.push(`Short line in ${file}: ${name}`); continue; }
    const ritual = text.startsWith('ritual ');
    const [ab, ok] = hit.split(' ');
    const id = slug(name);
    const alias = src === 'hb' ? c[11] : c[9];
    if (alias) aliases[slug(alias)] = id;
    spells.push({
      id, name: curl(name), level: Number(lvl), school, time, range, comps, duration,
      conc: duration.startsWith('Concentration') || undefined, ritual: ritual || undefined,
      attack: ok ? undefined : ab || undefined, save: ok ? [ab, ok] : undefined,
      roll: parseRoll(roll, Number(lvl)), text: curl(ritual ? text.slice(7) : text), src,
      page: src === 'hb' ? Number(c[9]) : undefined, alias: alias ? curl(alias) : undefined,
    });
  }
}
addExtra('data/handbook-spells.txt', 'hb');
addExtra('data/other-spells.txt', 'other');

// Names in the handbook lists that need tidying before they match a spell.
Object.assign(aliases, {
  'prot-from-evil-and-good': 'protection-from-evil-and-good', puppt: 'puppet',
  'tashas-hideous-laughter': 'hideous-laughter', 'tensers-floating-disk': 'floating-disk',
  'evards-black-tentacles': 'black-tentacles', 'bigbys-hand': 'arcane-hand',
  'otilukes-freezing-sphere': 'freezing-sphere', 'otilukes-resilient-sphere': 'resilient-sphere',
  'ottos-irresistible-dance': 'irresistible-dance', 'melfs-acid-arrow': 'acid-arrow',
  'guardian-of-the': 'guardian-of-the-forgotten-queen', 'forgotten-queen': 'guardian-of-the-forgotten-queen',
  'colour-spray': 'color-spray', 'thunder-step': 'thunderstep', 'binding-smite': 'blinding-smite',
});
const byId = new Map(spells.map((s) => [s.id, s]));
if (byId.size !== spells.length) problems.push('Two spells share an id');
const lists = {};
for (const [cls, levels] of Object.entries(JSON.parse(read('data/class-spell-lists.json')))) {
  const ids = new Set();
  for (const [lvl, names] of Object.entries(levels))
    for (let raw of names) {
      raw = raw.trim();
      if (!slug(raw)) continue;
      let id = slug(raw);
      if (id === 'mordenkainens') id = lvl === '4' ? 'private-sanctum' : 'magnificent-mansion';
      id = aliases[id] ?? id;
      const sp = byId.get(id);
      if (!sp) problems.push(`${cls} level ${lvl}: unknown spell "${raw}"`);
      else if (sp.level !== Number(lvl)) problems.push(`${cls}: ${raw} is listed at level ${lvl} but the spell is level ${sp.level}`);
      else ids.add(id);
    }
  lists[cls] = [...ids].sort((a, b) => byId.get(a).level - byId.get(b).level || a.localeCompare(b));
}
spells.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
if (problems.length) { console.error(problems.join('\n')); }
writeFileSync(new URL('src/rules/spells/spells.json', root), JSON.stringify(spells));
writeFileSync(new URL('src/rules/spells/full.json', root), JSON.stringify(full));
writeFileSync(new URL('src/rules/spells/lists.json', root), JSON.stringify({ lists, aliases }));
console.log(`${checked} numbers checked against the open rules. ${spells.length} spells written. ${Object.entries(lists).map(([k, v]) => `${k} ${v.length}`).join(', ')}`);
if (problems.length && process.argv.includes('--strict')) process.exit(1);
