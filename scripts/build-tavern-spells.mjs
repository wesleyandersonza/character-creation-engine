// Builds the spell list of the app: the 361 spells of the Player's Handbook (2014) with short summaries, class lists and pages.
// The facts come from the open rules (SRD 5.1), and the summaries were written for this app. Run with: node scripts/build-tavern-spells.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url), read = (p) => readFileSync(new URL(p, root), 'utf8');
const slug = (s) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const curl = (s) => s.replace(/'/g, '’'), old = new Map(JSON.parse(read('src/rules/spells/spells.json')).map((s) => [s.id, s])), srd = JSON.parse(read('data/srd/spells.json')), pages = JSON.parse(read('data/phb-pages.json')), problems = [], out = [];
const summary = new Map(['data/summaries-0-2.txt', 'data/summaries-3-9.txt'].flatMap((f) => read(f).split('\n').filter((l) => l.includes('|')).map((l) => [l.slice(0, l.indexOf('|')), l.slice(l.indexOf('|') + 1)])));
const add = (s, classes) => { const [page, name] = pages[s.id] ?? []; if (!page) problems.push(`No page: ${s.id}`); if (!s.text) problems.push(`No summary: ${s.id}`); if (!classes.length) problems.push(`No class: ${s.id}`); out.push({ id: s.id, name: name ?? s.name, level: s.level, school: s.school, time: s.time, range: s.range, comps: s.comps, duration: s.duration, ...(s.conc && { conc: true }), ...(s.ritual && { ritual: true }), ...(s.save && { save: s.save[0] }), ...(s.attack && { attack: true }), text: s.text, page, classes: [...classes].sort() }); };
for (const s of srd) {
  const id = slug(s.name), mine = old.get(id), text = curl(summary.get(s.name) ?? '');
  // The facts always come from the open rules, because the first app changed a few spells for its own setting.
  add({ id, name: curl(s.name), level: s.level, school: s.school.name, time: s.casting_time, range: s.range + (s.range === 'Self' && s.area_of_effect ? ` (${s.area_of_effect.size}-foot ${s.area_of_effect.type})` : ''), comps: s.components.join(', ') + (s.material ? ` (${curl(s.material.replace(/\.$/, '').replace(/^[A-Z](?=[a-z ])/, (c) => c.toLowerCase()))})` : ''), duration: s.concentration ? `Concentration, ${s.duration.replace(/^U/, 'u')}` : s.duration, conc: s.concentration, ritual: s.ritual, save: s.dc && [s.dc.dc_type.index], attack: s.attack_type, text: text || mine?.text }, s.classes.map((c) => c.index));
}
for (const l of read('data/phb-spells.txt').split('\n').filter((q) => q && q[0] !== '#')) {
  const [name, classes, level, school, time, range, comps, duration, hit, text] = l.split('|'), id = slug(name);
  if (level === undefined) { const s = old.get(id); if (!s) problems.push(`Unknown: ${name}`); else add(s, classes.split(' ')); }
  else add({ id, name, level: Number(level), school, time, range, comps, duration, conc: duration.startsWith('Concentration'), save: hit ? [hit.split(' ')[0]] : undefined, text: curl(text) }, classes.split(' '));
}
out.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
if (new Set(out.map((s) => s.id)).size !== out.length) problems.push('Two spells have the same id');
writeFileSync(new URL('src/tavern/rules/spells.json', root), `[\n${out.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`);
const n = {}; for (const s of out) for (const c of s.classes) n[c] = (n[c] ?? 0) + 1; console.log(out.length, 'spells', n); if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
