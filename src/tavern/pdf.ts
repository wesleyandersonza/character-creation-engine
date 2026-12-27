/**
 * The character sheet as a PDF that people can write in. The file also carries the complete character in a hidden part,
 * so that this app, and later the app for Game Masters, can take the character out of it again: rules, story and look.
 */
import { PDFDocument, PDFHexString, PDFName, PDFString, type PDFForm } from 'pdf-lib';
import bodyUrl from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff?url';
import boldUrl from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff?url';
import headUrl from '@fontsource/almendra/files/almendra-latin-700-normal.woff?url';
import { H, Sheet, W, type Assets } from '../pdf/kit';
import { edition } from './edition';
import { getClass, getRace } from './basics';
import { lineOf } from './names';
import { getBackground } from './rules/backgrounds';
import { itemName } from './rules/gear';
import { ABILITIES, ABILITY_NAMES, ALIGNMENTS, nameOf, SKILLS } from './rules/model';
import { abilityRolls, casterOf, inWords, spellRolls } from './rules/dice';
import { getSpell } from './rules/magic';
import { classLine, totalOf } from './rules/multi';
import { preparedOf } from './SpellBook';
import { work } from './rules/work';
import { armorText, weaponText } from './steps';
import type { Campaign, Hero } from './store';

const KEY = PDFName.of('CharacterCreationEngine');
const signed = (n: number) => (n < 0 ? `-${-n}` : `+${n}`), cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** The text boxes of the PDF that come back into the app when somebody changed them. */
const BACK = { Name: 'name', 'Personality trait': 'traits', Ideal: 'ideal', Bond: 'bond', Flaw: 'flaw', Notes: 'notes' } as const;

/** "json" is the character as a file of this app. */
export async function makeSheet(h: Hero, campaign: Campaign | undefined, json: string, a: Assets): Promise<Uint8Array> {
  const PAL = edition.pdf.pal, w = work(h), s = await Sheet.open({ pal: PAL, cls: h.cls }, a, `${h.name}, character sheet`), bg = getBackground(h.background);
  s.doc.setCreator('Character Creation Engine'); s.doc.setProducer('Character Creation Engine');
  // This app has its own border: two thin lines, as on an old map.
  s.start = () => { s.page = s.doc.addPage([W, H]); if (!edition.pdf.plain) s.rect(14, 14, W - 28, H - 28, { stroke: PAL.accentLine, w: 2 }); s.rect(18.5, 18.5, W - 37, H - 37, { stroke: PAL.line, w: 0.6 }); return { x: 28, y: 28, w: W - 56, bottom: H - 28 }; };
  const p = s.start('main'), x = p.x; let y = p.y;
  // The head of the sheet
  if (s.portrait) s.page.drawImage(s.portrait, { x, y: H - y - 74, width: (74 * s.portrait.width) / s.portrait.height, height: 74 }); const hx = s.portrait ? x + (74 * s.portrait.width) / s.portrait.height + 11.7 : x, hw = p.x + p.w - hx, col = (hw - 18) / 4;
  s.labelled('Name', h.name, hx, y, col * 2 + 6, 22, { size: 14 }); s.labelled('Class and level', classLine(h, ' / '), hx + (col + 6) * 2, y, col, 22, { size: 11 }); s.labelled('Player', '', hx + (col + 6) * 3, y, col, 22);
  y += 38; [['Race', getRace(h.race)?.name ?? ''], ['Background', bg?.name ?? ''], ['Alignment', ALIGNMENTS.find((q) => q.id === h.align)?.name ?? ''], ['Campaign', campaign?.name ?? '']].forEach(([k, v], i) => s.labelled(k, v, hx + (col + 6) * i, y, col, 18, { size: 9.5 }));
  y += 40;
  // The main numbers
  const top: [string, string | number][] = [['Armour Class', w.ac.value], ['Initiative', signed(w.init.value)], ['Speed (feet)', w.speed.value], ['Proficiency bonus', signed(w.prof)], ['Passive Perception', w.passive.value], ['Highest hit points', w.hp.value], ['Hit points now', w.hp.value], ['Temporary HP', '']], tw = (p.w - 7 * 6) / 8;
  top.forEach(([k, v], i) => s.labelled(k, v, x + i * (tw + 6), y, tw, 24, { size: 14, align: 'center' })); y += 44;
  const one = 86, two = 160, x2 = x + one + 10, x3 = x2 + two + 10, three = p.x + p.w - x3; let y1 = s.heading('Abilities', x, y), y2 = s.heading('Saving throws', x2, y), y3 = s.heading('Attacks', x3, y);
  for (const q of ABILITIES) { s.text(ABILITY_NAMES[q], x, y1, 8.5, { hex: PAL.soft }); s.box(`${ABILITY_NAMES[q]} modifier`, signed(w.mod[q]), x, y1 + 11, 48, 26, { size: 16, align: 'center' }); s.box(`${ABILITY_NAMES[q]} score`, w.score[q].value, x + 52, y1 + 16, 30, 18, { align: 'center' }); y1 += 44; }
  const row = (name: string, on: boolean, twice: boolean, v: number, label: string) => { s.tick(`${label}: proficient`, on, x2, y2 + 1.5, 9); s.box(label, signed(v), x2 + 13, y2, 26, 13, { size: 9, align: 'center' }); s.text(name + (twice ? ' (counts double)' : ''), x2 + 44, y2 + 2, 8.5, { w: two - 46 }); y2 += 15.2; };
  for (const q of ABILITIES) row(ABILITY_NAMES[q], w.saveProf.includes(q), false, w.saves[q].value, `${ABILITY_NAMES[q]} save`); y2 = s.heading('Skills', x2, y2 + 6); for (const q of SKILLS) row(q.name, w.skills.has(q.id), w.twice.has(q.id), w.skill[q.id].value, q.name);
  const aw = [three - 38 - 92, 34, 88], ax = [x3, x3 + aw[0] + 4, x3 + aw[0] + 42]; ['Name', 'Hit', 'Damage'].forEach((t, i) => s.text(t, ax[i], y3, 8, { hex: PAL.soft })); y3 += 10;
  for (let i = 0; i < 6; i++) { const q = w.attacks[i]; s.box(`Attack ${i + 1}`, q?.name ?? '', ax[0], y3, aw[0], 15, { size: 9 }); s.box(`Attack ${i + 1} bonus`, q ? signed(q.hit.value) : '', ax[1], y3, aw[1], 15, { size: 9, align: 'center' }); s.box(`Attack ${i + 1} damage`, q ? `${q.damage} ${q.type}` : '', ax[2], y3, aw[2], 15, { size: 8 }); y3 += 17.5; }
  y3 = s.heading('Hit Dice and death saves', x3, y3 + 5); s.labelled('Hit Dice', [{ cls: h.cls, level: h.level }, ...h.more].map((q) => `${q.level}d${getClass(q.cls)!.die}`).join(' + '), x3, y3, 60, 17, { align: 'center' }); s.labelled('Used', '', x3 + 66, y3, 40, 17); ['Good', 'Bad'].forEach((t, k) => { s.text(t, x3 + 120, y3 + 3 + k * 15, 8.5); for (let i = 0; i < 3; i++) s.tick(`Death save ${t.toLowerCase()} ${i + 1}`, false, x3 + 148 + i * 15, y3 + 2 + k * 15); }); y3 += 36;
  y3 = s.heading('Personality', x3, y3 + 4); const ph = (y2 - y3 - 4 * 12) / 4; for (const [k, v] of [['Personality trait', h.traits], ['Ideal', h.ideal], ['Bond', h.bond], ['Flaw', h.flaw]]) { s.text(k, x3, y3, 8, { hex: PAL.soft }); s.area(k, v, x3, y3 + 10, three, ph - 1, 8.5); y3 += ph + 12; }
  y1 += 4; s.tick('Inspiration', false, x, y1, 12); s.text('Inspiration', x + 17, y1 + 2, 9);
  let yb = Math.max(y1 + 20, y2, y3) + 6; const half = (p.w - 10) / 2, xr = x + half + 10, low = p.bottom - yb - 22;
  const profs = [['Armour', cap(armorText(w.armor))], ['Weapons', cap(weaponText(w.weapons))], ['Tools', [...w.tools.keys()].map((t) => nameOf('tool', t)).join(', ')], ['Languages', [...w.langs.keys()].join(', ')], ['Senses', w.senses.join(', ')], ['Half damage from', w.resist.join(', ')]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
  s.heading('Training and languages', x, yb); s.area('Proficiencies and languages', profs, x, yb + 22, half, low, 8.5); s.heading('Equipment', xr, yb); yb += 22;
  [['Gold', Math.floor(h.purse / 100)], ['Silver', Math.floor((h.purse % 100) / 10)], ['Copper', h.purse % 10]].forEach(([k, v], i) => { s.text(String(k), xr + i * 86, yb + 3, 8.5, { hex: PAL.soft }); s.box(String(k), v, xr + 34 + i * 86, yb, 46, 15, { size: 9, align: 'center' }); });
  s.area('Equipment', h.gear.map((i) => `${i.n > 1 ? `${i.n} x ` : ''}${itemName(i)}${i.worn ? ' (in use)' : ''}`).join(', '), xr, yb + 19, half, low - 19, 8.5);
  // The features on their own pages
  const other = w.choices.filter((q) => q.kind === 'other' && q.picked.length).flatMap((q) => q.picked.map((id) => ({ q, o: q.options?.find((k) => k.id === id) }))).filter((q) => q.o?.text);
  s.flow('Features and traits', [...(w.table.length ? [{ head: 'Numbers of the class', text: w.table.map(([k, v]) => `${k}: ${v}`).join('. ') }] : []), ...w.sources.flatMap((q) => q.features.map((f) => ({ head: `${f.name} (${q.name})`, text: [f.text, inWords(abilityRolls(f.name, { w, race: h.race, total: totalOf(h), at: q.at })), `Page ${f.page}.`].filter(Boolean).join(' ') }))), ...other.map(({ q, o }) => ({ head: `${q.name}: ${o!.name}`, text: [o!.text, inWords(abilityRolls(o!.name, { w, race: h.race, total: totalOf(h), at: w.sources.find((k) => k.choices.some((c) => c.id === q.id))?.at }))].filter(Boolean).join(' ') }))]);
  if (w.casts.length || w.spells.size) {
    const list = [...w.spells].map(([id, from]) => ({ q: getSpell(id)!, from })).filter((k) => k.q).sort((m, n) => m.q.level - n.q.level || m.q.name.localeCompare(n.q.name)), ready = preparedOf(w), pact = w.magics.find((k) => k.cls === 'warlock')?.magic;
    if (w.casts.length) { const g = s.start('panel'); let yy = s.heading('Spells', g.x, g.y); const n = (g.w - 24) / 5;
      // One row for each class with spells
      for (const q of w.casts) { const m = w.magics.find((k) => k.cls === q.cls)!.magic, more = w.casts.length > 1 ? `${q.name}: ` : ''; [[`${more}ability`, ABILITY_NAMES[q.ability]], [`${more}spell save DC`, q.dc.value], [`${more}spell attack`, signed(q.hit.value)], [`${more}cantrips`, m.cantrips], [`${more}prepared or known`, m.prepared || m.known]].forEach(([k, v], i) => s.labelled(cap(String(k)), v, g.x + i * (n + 6), yy, n, 22, { size: 12, align: 'center' })); yy += 42; }
      yy = s.heading('Spell slots', g.x, yy + 4);
      for (let i = 0; i < 9; i++) { const cx = g.x + (i % 3) * (g.w / 3), cy = yy + Math.floor(i / 3) * 20, k = (w.slots[i] ?? 0) + (pact?.max === i + 1 ? pact.slots[i] : 0); s.text(`Level ${i + 1}`, cx, cy + 3, 9); s.box(`Slots of level ${i + 1}`, k || '', cx + 42, cy, 26, 15, { size: 9, align: 'center' }); for (let j = 0; j < Math.min(5, k); j++) s.tick(`Level ${i + 1}, slot ${j + 1} used`, false, cx + 74 + j * 14, cy + 2); }
      if (pact && w.slots.length) s.text(`${pact.slots[pact.max - 1]} of the slots of level ${pact.max} belong to the pact. They come back after a short rest.`, g.x, yy + 60, 8, { hex: PAL.soft }); yy = s.heading('Your spells', g.x, yy + 72); const rows = [...new Set(list.map((k) => k.q.level))].map((l) => `${l ? `Level ${l}` : 'Cantrips'}: ${list.filter((k) => k.q.level === l).map((k) => k.q.name + (ready.has(k.q.id) ? ' (prepared)' : '')).join(', ')}`).join('\n'); s.area('Your spells', rows, g.x, yy, g.w, (g.bottom - yy) * 0.6, 9.5); yy += (g.bottom - yy) * 0.6 + 8; yy = s.heading('More spells and scrolls', g.x, yy); s.area('More spells and scrolls', '', g.x, yy, g.w, g.bottom - yy); }
    s.flow('What the spells do', list.map(({ q, from }) => ({ head: `${q.name} (${q.level ? `level ${q.level}` : 'cantrip'})`, text: [q.text, inWords(spellRolls(q, casterOf(w, h.race, totalOf(h), q, from))), `Page ${q.page}.`].filter(Boolean).join(' ') })));
  }
  const last = s.start('panel'), ly = s.heading('Notes', last.x, last.y); s.area('Notes', h.notes, last.x, ly, last.w, last.bottom - ly - 14); s.text(`${h.name}: ${lineOf(h)}. Made with the Character Creation Engine. The texts are short summaries with page numbers of the Player's Handbook.`, last.x, last.bottom - 9, 7.5, { hex: PAL.soft, w: last.w });
  const all: PDFForm = s.doc.getForm(), seen = Object.fromEntries(Object.keys(BACK).map((k) => [k, all.getTextField(k).getText() ?? '']));
  s.doc.catalog.set(KEY, PDFHexString.fromText(JSON.stringify({ format: 1, look: { seed: h.id, race: h.race, class: h.cls }, seen, file: json })));
  return s.bytes();
}
/** Takes the character out of a PDF, as the text of a character file. Changed boxes for the name, the story and the notes come back too. */
export async function readSheet(bytes: Uint8Array): Promise<string | null> {
  const doc = await PDFDocument.load(bytes), raw = doc.catalog.get(KEY), v = raw && doc.context.lookup(raw); if (!(v instanceof PDFHexString || v instanceof PDFString)) return null;
  const x = JSON.parse(v.decodeText()) as { seen: Record<string, string>; file: string }, file = JSON.parse(x.file) as { heroes: Record<string, unknown>[] }, form = doc.getForm();
  for (const [field, key] of Object.entries(BACK)) { let now: string | undefined; try { now = form.getTextField(field).getText() ?? ''; } catch { continue; } if (now !== x.seen[field] && file.heroes[0] && (key !== 'name' || now.trim())) file.heroes[0][key] = now; }
  return JSON.stringify(file);
}

const load = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error('A font did not load.'); return new Uint8Array(await r.arrayBuffer()); };
export async function sheetFile(h: Hero, campaign: Campaign | undefined, json: string): Promise<Blob> {
  const c = await edition.picture?.(h);
  const png = await new Promise<Blob | null>((done) => { if (c) c.toBlob(done, 'image/png'); else done(null); }), [body, bold, head] = await Promise.all([bodyUrl, boldUrl, edition.pdf.head ?? headUrl].map(load));
  return new Blob([(await makeSheet(h, campaign, json, { body, bold, head, portrait: png ? new Uint8Array(await png.arrayBuffer()) : undefined })) as BlobPart], { type: 'application/pdf' });
}
