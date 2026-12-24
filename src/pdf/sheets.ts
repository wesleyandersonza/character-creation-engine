import { derive, describeClasses, describeRace, modOf, signed, type FeatureRow } from '../rules/engine';
import type { Character, Coins, Npc, StoryKey } from '../rules/character';
import { getBackground } from '../rules/backgrounds';
import { CONDITIONS } from '../rules/glossary';
import { ABILITIES } from '../rules/types';
import { ABILITY_NAMES, SKILLS } from '../rules/skills';
import { getSpell, levelName, type Spell } from '../rules/spells';
import { EMBLEMS } from '../theme/frames';
import { palette } from '../theme/palette';
import { Sheet, type Assets } from './kit';

const KIND: Record<string, string> = { action: 'Action', bonus: 'Bonus action', reaction: 'Reaction', passive: 'Always on', special: 'Special timing', choice: 'Choice' };
const nice = (s: string) => s.replace(/([+-])(\d+)$/, ' $1 $2');
const conditionNames = (ids: string[]) => ids.map((i) => CONDITIONS.find((c) => c.id === i)?.name ?? i).join(', ');

function header(s: Sheet, x: number, y: number, w: number, label: string, name: string, second: [string, string]) {
  if (s.icon) s.page.drawImage(s.icon, { x: x - 1, y: 841.89 - y - 46, width: 46, height: 49.68 });
  const left = x + (s.icon ? 54 : 0), room = w - (left - x);
  s.labelled(label, name, left, y, room * 0.62 - 8, 26, { size: 17 });
  s.labelled(second[0], second[1], left + room * 0.62, y, room * 0.38, 26, { size: 13 });
}
/** The row of important numbers. The first one sits in the emblem of the class. */
function vitals(s: Sheet, cls: string, x: number, y: number, w: number, list: [string, string | number | boolean][]) {
  const gap = 7, bw = (w - gap * (list.length - 1)) / list.length, { pal } = s.look;
  list.forEach(([label, v], i) => {
    const bx = x + i * (bw + gap);
    if (i === 0) s.shape(EMBLEMS[cls] ?? EMBLEMS.warrior, { fill: pal.panel, stroke: pal.accentLine, w: 1.8, round: true }, [bw / 104, 0, 0, 61 / 108, bx + bw * 0.02, y - 3]);
    else s.rect(bx, y, bw, 54, { fill: pal.panel, stroke: pal.line, w: 0.8 });
    if (typeof v === 'boolean') s.tick(label, v, bx + bw / 2 - 9, y + 9, 18);
    else s.box(label, v, bx + (i ? 7 : bw * 0.24), y + (i ? 6 : 9), bw - (i ? 14 : bw * 0.48), 24, { size: 16, align: 'center' });
    const words = label.split(' '), two = words.length > 1 && s.body.widthOfTextAtSize(label, 8) > bw - (i ? 6 : 26);
    const rows = two ? [words.slice(0, -1).join(' '), words.at(-1)!] : [label];
    rows.forEach((r, k) => s.text(r, bx + 3, y + (two ? 33 : 37) + k * 9, 8, { w: bw - 6, center: true }));
  });
  return y + 64;
}

/** A complete character sheet. Every value is in a box that the reader can change. */
export async function heroPdf(c: Character, assets: Assets, long = true): Promise<Uint8Array> {
  const d = derive(c), main = c.classes[0], pal = palette(main.id, main.sub, 'light');
  const s = await Sheet.open({ pal, cls: main.id }, assets, `${c.name || 'Character'}, character sheet`);
  let { x, y, w, bottom } = s.start('main');
  // ---- Page 1: everything that a player needs in the game ----
  header(s, x, y, w, 'Character name', c.name, ['Player', c.player]);
  y += 45;
  const quarter = (w - 24) / 4;
  ([['Class and level', describeClasses(c)], ['Race', describeRace(c)], ['Background', getBackground(c.background).name], ['Alignment', c.alignment]] as const).forEach(([l, v], i) => s.labelled(l, v, x + i * (quarter + 8), y, quarter, 18));
  y = vitals(s, main.id, x, y + 39, w, [['Armour Class', d.ac.value], ['Initiative', signed(d.init.value)], ['Speed', `${d.speed.value} ft`], ['Proficiency bonus', signed(d.prof)], ['Passive Perception', d.passive.value], [c.useHeroPoints ? 'Hero Point' : 'Inspiration', c.inspired]]);
  const lw = 160, top = y;
  y = s.heading('Abilities', x, y);
  s.text('Score', x + 88, y, 7.5, { hex: pal.soft }); s.text('Bonus', x + 124, y, 7.5, { hex: pal.soft }); y += 9.5;
  for (const a of ABILITIES) { s.text(ABILITY_NAMES[a], x, y + 4, 9.5, { font: s.bold }); s.box(`${ABILITY_NAMES[a]} score`, d.scores[a].value, x + 86, y, 30, 16, { align: 'center' }); s.box(`${ABILITY_NAMES[a]} bonus`, signed(d.mod[a]), x + 122, y, lw - 122, 16, { align: 'center', size: 11.5 }); y += 18; }
  const row = (label: string, name: string, on: boolean, twice: boolean, v: number, h: number) => { s.tick(`${name}: proficient`, on, x, y + 1.5, 9.5); s.text(twice ? `${label} (twice)` : label, x + 15, y + 2.6, 9, { w: 104 }); s.box(name, signed(v), x + 122, y, lw - 122, h - 1.8, { align: 'center', size: 9.5 }); y += h; };
  y = s.heading('Saving throws', x, y + 3);
  for (const a of ABILITIES) row(ABILITY_NAMES[a], `${ABILITY_NAMES[a]} saving throw`, d.saves[a].proficient, false, d.saves[a].value, 14.6);
  y = s.heading('Skills', x, y + 3);
  const each = Math.min(17.4, (bottom - y) / SKILLS.length);
  for (const k of SKILLS) row(k.name, k.name, d.skills[k.id].rank > 0, d.skills[k.id].rank > 1, d.skills[k.id].value, each);

  const rx = x + lw + 14, rw = w - lw - 14;
  y = s.heading('Hit points', rx, top);
  const quart = (rw - 21) / 4;
  ([['Hit point maximum', d.hpMax.value], ['Hit points now', d.hp], ['Temporary', c.tempHp || ''], ['Hit Dice left', d.hitDice.map((h) => `${h.total - h.used}d${h.die}`).join(', ')]] as const).forEach(([l, v], i) => s.labelled(l, v, rx + i * (quart + 7), y, quart, 22, { size: 14, align: 'center' }));
  y += 39;
  s.text('Death saves', rx, y + 1, 9, { font: s.bold }); s.text('Successes', rx + 62, y + 1, 8.5); s.text('Failures', rx + 158, y + 1, 8.5);
  for (const i of [0, 1, 2]) { s.tick(`Death save success ${i + 1}`, c.death.ok > i, rx + 107 + i * 14, y, 11); s.tick(`Death save failure ${i + 1}`, c.death.fail > i, rx + 194 + i * 14, y, 11); }
  s.text('Exhaustion', rx + 246, y + 1, 8.5, { w: rw - 246 - 30 }); s.box('Exhaustion', c.exhaustion || '', rx + rw - 27, y - 2, 27, 15, { align: 'center' });
  y = s.heading(d.attacksPerAction > 1 ? `Attacks (${d.attacksPerAction} with one action)` : 'Attacks', rx, y + 20);
  const cols = [0, 0.31, 0.44, 0.72, 1].map((q) => q * rw);
  ['Name', 'To hit', 'Damage', 'Range and notes'].forEach((t, i) => s.text(t, rx + cols[i] + 1, y, 7.5, { hex: pal.soft })); y += 9.5;
  const attacks = d.attacks.slice(0, 7);
  for (let i = 0; i < Math.max(5, attacks.length + 1); i++) {
    const a = attacks[i];
    [a?.name ?? '', a ? signed(a.hit) : '', a ? (a.dice ? `${nice(a.dice)} ${a.type.toLowerCase()}` : 'None') : '', a ? `${a.range}${a.two ? `, two hands ${nice(a.two)}` : ''}` : ''].forEach((v, k) => s.box(`Attack ${i + 1} ${['name', 'to hit', 'damage', 'range and notes'][k]}`, v, rx + cols[k], y, cols[k + 1] - cols[k] - (k < 3 ? 3 : 0), 15, { size: 9, align: k === 1 ? 'center' : 'left' }));
    y += 17;
  }
  const powers = [...d.resources.map((r) => [r.name, `${r.max - r.used} of ${r.max}`, r.reset === 'short' ? 'Short or long rest' : 'Long rest']), ...d.features.filter((f) => f.uses).map((f) => [f.name, `${f.uses!.max - f.uses!.used} of ${f.uses!.max}`, f.uses!.reset === 'short' ? 'Short or long rest' : 'Long rest'])];
  y = s.heading('Powers with limited uses', rx, y + 5);
  ['Name', 'Uses left', 'Returns after'].forEach((t, i) => s.text(t, rx + [0, 0.5, 0.68][i] * rw + 1, y, 7.5, { hex: pal.soft })); y += 9.5;
  const some = powers.slice(0, 7);
  for (let i = 0; i < Math.max(3, some.length); i++) { const p = some[i] ?? ['', '', '']; [[0, 0.5], [0.5, 0.68], [0.68, 1]].forEach(([a, b], k) => s.box(`Power ${i + 1} ${['name', 'uses left', 'returns after'][k]}`, p[k], rx + a * rw, y, (b - a) * rw - (k < 2 ? 3 : 0), 14, { size: 9, align: k === 1 ? 'center' : 'left' })); y += 16; }
  if (powers.length > some.length) s.more.push({ head: 'More powers with limited uses', text: powers.slice(some.length).map((p) => `${p[0]}: ${p[1]}. Returns after: ${p[2].toLowerCase()}.`).join('\n') });
  y = s.heading('On your turn', rx, y + 5);
  const names = (k: FeatureRow['kind']) => d.features.filter((f) => f.kind === k).map((f) => f.name + (f.cost ? ` (${f.cost.text})` : '')).join(', ');
  const turn = [['Actions', ['Attack', ...(d.casters.length ? ['Cast a spell'] : []), 'Dash', 'Disengage', 'Dodge', 'Help', 'Hide', 'Ready', names('action')].filter(Boolean).join(', ')], ['Bonus actions', names('bonus')], ['Reactions', ['Opportunity attack', names('reaction')].filter(Boolean).join(', ')], ['Special', names('special')]].filter(([, t]) => t).map(([h, t]) => `${h}: ${t}.`).join('\n');
  const now = [c.conditions.length ? `Conditions: ${conditionNames(c.conditions)}.` : '', c.concentration ? `You concentrate on ${c.concentration}.` : ''].filter(Boolean).join(' ');
  const say = [turn, now].filter(Boolean).join('\n'), need = Math.max(70, s.height(say, rw) + 4), spare = bottom - y - need;
  s.area('On your turn', say, rx, y, rw, spare > 75 ? need : bottom - y, 9);
  if (spare > 75) { y = s.heading('Notes for the game', rx, y + need + 6); s.area('Notes for the game', '', rx, y, rw, bottom - y); }

  // ---- Page 2: training, equipment and story ----
  ({ x, y, w, bottom } = s.start('panel'));
  const half = (w - 12) / 2, x2 = x + half + 12;
  const start = y;
  y = s.heading('Training and languages', x, y);
  const list = (t: string, l: string[]) => (l.length ? `${t}: ${l.join(', ')}.` : '');
  s.area('Training and languages', [list('Armour', d.profs.armor), list('Weapons', d.profs.weapons), list('Tools', d.profs.tools), list('Other', c.extraProfs.split(/[\n,]/).map((q) => q.trim()).filter(Boolean)), list('Languages', d.languages), list('Senses', d.senses), list('Half damage from', d.resist), list('Saving throws', d.adv)].filter(Boolean).join('\n'), x, y, half, 130); y += 136;
  y = s.heading('Money', x, y);
  const coin = (half - 24) / 5;
  ([['pp', 'Platinum'], ['gp', 'Gold'], ['ep', 'Electrum'], ['sp', 'Silver'], ['cp', 'Copper']] as [keyof Coins, string][]).forEach(([k, l], i) => s.labelled(l, c.coins[k] || '', x + i * (coin + 6), y, coin, 17, { align: 'center' })); y += 36;
  y = s.heading('Equipment', x, y);
  s.area('Equipment', c.items.map((i) => `${i.qty !== 1 ? `${i.qty} x ` : ''}${i.name || 'My item'}${i.bonus ? ` +${i.bonus}` : ''}${i.on && i.kind !== 'gear' ? ' (in use)' : ''}${i.note ? `. ${i.note}` : ''}`).join('\n'), x, y, half, bottom - y - 20);
  s.text('Weight that you carry', x, bottom - 12, 8.5); s.box('Weight carried', `${d.weight} of ${d.capacity} lb`, x + 92, bottom - 15, half - 92, 15, { size: 9 });
  y = s.heading('Personality', x2, start);
  const story = (title: string, k: StoryKey, h: number, pw = half, px = x2) => { s.text(title, px, y, 8, { hex: pal.soft }); s.area(title, c.story[k], px, y + 10, pw, h, 8.5); };
  for (const [t, k] of [['Personality traits', 'trait'], ['Ideals', 'ideal'], ['Bonds', 'bond'], ['Flaws', 'flaw']] as [string, StoryKey][]) { story(t, k, 40); y += 54; }
  y = s.heading('Appearance', x2, y + 2);
  let ax = x2, aw = half;
  if (s.portrait) { const k = Math.min(82 / s.portrait.width, 100 / s.portrait.height), pw = s.portrait.width * k, ph = s.portrait.height * k; s.page.drawImage(s.portrait, { x: x2, y: 841.89 - y - ph, width: pw, height: ph }); s.rect(x2, y, pw, ph, { stroke: pal.accentLine, w: 1.2 }); ax += pw + 8; aw -= pw + 8; }
  const third = (aw - 12) / 3;
  ([['Age', 'age'], ['Height', 'height'], ['Weight', 'weight'], ['Eyes', 'eyes'], ['Skin', 'skin'], ['Hair', 'hair']] as [string, StoryKey][]).forEach(([l, k], i) => s.labelled(l, c.story[k], ax + (i % 3) * (third + 6), y + Math.floor(i / 3) * 31, third, 16, { size: 9 }));
  const ay = y; y += 63; story('Description', 'appearance', 38, aw, ax); y = Math.max(y + 52, ay + (s.portrait ? 106 : 0));
  const free = (bottom - y - 4 * 17) / 4;
  y = s.heading('Story', x2, y + 2); 
  const left = [['Background story', 'backstory'], ['Friends and allies', 'allies'], ['Treasure', 'treasure'], ['Notes', 'notes']] as [string, StoryKey][];
  left.forEach(([t, k], i) => { const h = i === 3 ? bottom - y - 10 : free; story(t, k, h); y += h + 14; });

  // ---- Page 3: spells ----
  const seen = new Set<string>(), spells: { s: Spell; ready: boolean; from: string }[] = [];
  const put = (q: Spell | undefined, ready: boolean, from: string) => { if (!q) return; const old = spells.find((r) => r.s.id === q.id); if (old) { old.ready ||= ready; return; } seen.add(q.id); spells.push({ s: q, ready, from }); };
  d.granted.forEach((g) => put(getSpell(g.spell), true, g.from)); d.casters.forEach((k) => k.extra.forEach((e) => put(getSpell(e), true, k.name))); c.spells.forEach((q) => { const sp = getSpell(q.id); put(sp, q.prepared || sp?.level === 0, d.casters.find((k) => k.cls === q.cls)?.name ?? ''); });
  spells.sort((a, b) => a.s.level - b.s.level || a.s.name.localeCompare(b.s.name));
  if (spells.length || d.casters.length || c.customSpells.length) {
    ({ x, y, w, bottom } = s.start('panel'));
    y = s.heading('Magic', x, y);
    for (const k of d.casters) { const q = (w - 24) / 4; ([['Magic class', k.name], ['Spell ability', ABILITY_NAMES[k.ability]], ['Spell save DC', k.dc.value], ['Spell attack', signed(k.attack.value)]] as const).forEach(([l, v], i) => s.labelled(l, v, x + i * (q + 8), y, q, 18, { size: 11, align: i > 1 ? 'center' : 'left' })); y += 35; }
    const cells: { label: string; max: number; used: number }[] = c.useMana && d.mana ? [] : d.slots.map((n, i) => ({ label: `Level ${i + 1}`, max: n, used: Math.min(n, c.slotsUsed[i] ?? 0) })).filter((q) => q.max > 0);
    if (d.pact.count) cells.push({ label: `Shadow, level ${d.pact.level}`, max: d.pact.count, used: Math.min(d.pact.count, c.pactUsed) });
    if (c.useMana && d.mana) { s.labelled('Mana left', `${d.mana - c.manaUsed} of ${d.mana}`, x, y, 90, 18, { align: 'center' }); y += 36; }
    if (cells.length) {
      s.text('Spell slots. Mark a box when you use a slot.', x, y, 8.5, { hex: pal.soft }); y += 12;
      const cw = Math.max(54, Math.min(88, w / Math.max(5, cells.length)));
      cells.forEach((q, i) => { const cx = x + i * cw; s.text(q.label, cx, y, 8.5, { font: s.bold, w: cw - 4 }); for (let n = 0; n < q.max; n++) s.tick(`${q.label} slot ${n + 1} used`, n < q.used, cx + n * 13, y + 11, 11); }); y += 30;
    }
    const at = [0, 0.05, 0.33, 0.49, 0.64, 0.83, 1].map((q) => q * w), heads = ['', 'Spell', 'Casting time', 'Range', 'Lasts', 'Needs'];
    const top2 = () => { heads.forEach((t, i) => t && s.text(t, x + at[i] + 1, y, 7.5, { hex: pal.soft })); y += 10; };
    y = s.heading('Spells', x, y + 2); s.text('Mark the box when a spell is ready to cast.', x + 90, y - 17, 8.5, { hex: pal.soft }); top2();
    let level = -1, n = 0;
    const line = (r: { s?: Spell; ready: boolean; name?: string; level?: number }) => {
      const lv = r.s?.level ?? r.level ?? 0;
      if (y + (lv !== level ? 29 : 16) > bottom) { ({ x, y, w, bottom } = s.start('panel')); y = s.heading('Spells, continued', x, y); top2(); level = -1; }
      if (lv !== level && (r.s || r.name)) { level = lv; s.text(lv ? levelName(lv) : 'Cantrips', x, y + 1, 9.5, { font: s.bold, hex: pal.accentInk }); y += 13; }
      n++; s.tick(`Spell ${n} ready`, r.ready, x + 2, y + 1.5, 11);
      const v = r.s ? [r.s.name, r.s.time.replace(/^(1 reaction),.*/, '$1'), r.s.range, r.s.duration.replace(/^Concentration, (\w)/i, (_, q: string) => q.toUpperCase()), [r.s.comps.replace(/\s*\(.*\)/, ''), r.s.conc ? 'concentration' : '', r.s.ritual ? 'ritual' : ''].filter(Boolean).join(', ')] : [r.name ?? '', '', '', '', ''];
      v.forEach((t, i) => s.box(`Spell ${n} ${['name', 'casting time', 'range', 'lasts', 'needs'][i]}`, t, x + at[i + 1], y, at[i + 2] - at[i + 1] - (i < 4 ? 3 : 0), 14.4, { size: 8.5, min: 5.5 })); y += 16.2;
    };
    [...spells.map((r) => ({ s: r.s, ready: r.ready, level: r.s.level, name: r.s.name })), ...c.customSpells.map((q) => ({ s: undefined, ready: true, level: q.level, name: q.name }))].sort((a, b) => a.level - b.level).forEach(line);
    for (let i = 0; i < 10 && y + 16 < bottom; i++) line({ ready: false, level });
  }
  // ---- Explanations ----
  if (long) {
    const uses = (f: FeatureRow) => [KIND[f.kind], f.source, f.cost?.text, f.uses ? `${f.uses.max} ${f.uses.max === 1 ? 'use' : 'uses'}, ${f.uses.reset === 'short' ? 'short or long rest' : 'long rest'}` : ''].filter(Boolean).join('. ');
    s.flow('Features', [...d.features.map((f) => ({ head: f.name, text: `${uses(f)}.\n${f.text}` })), ...d.forms.map((f) => ({ head: f.name, text: `${f.size}. Armour Class ${f.ac}. Speed ${f.speed}.${f.dc ? ` Save DC ${f.dc}.` : ''}\n${f.text}\n${f.attacks.map((a) => `${a.name}: ${signed(a.hit)} to hit, ${nice(a.dice)} ${a.type.toLowerCase()}.`).join('\n')}` })), ...(c.extraFeatures ? [{ head: 'Added by you', text: c.extraFeatures }] : [])]);
    if (spells.length || c.customSpells.length) s.flow('What your spells do', [...spells.map((r) => ({ head: r.s.name, text: `${levelName(r.s.level)}. ${r.s.time}. Range: ${r.s.range}. ${r.s.duration}.${r.s.conc ? ' Concentration.' : ''}\n${r.s.text}` })), ...c.customSpells.map((q) => ({ head: q.name, text: q.text }))]);
  } else if (c.extraFeatures) s.more.push({ head: 'Added by you', text: c.extraFeatures });
  return s.bytes();
}

/** One page for a person or creature that the GM plays. */
export async function npcPdf(n: Npc, assets: Assets): Promise<Uint8Array> {
  const [cls, sub] = (n.style || 'warrior').split('/'), pal = palette(cls, sub, 'light');
  const s = await Sheet.open({ pal, cls }, assets, `${n.name || 'NPC'}, NPC sheet`);
  let { x, y, w, bottom } = s.start('main');
  header(s, x, y, w, 'Name', n.name, ['Role', n.role]); y += 45;
  const half = (w - 10) / 2;
  ([['Size and type', `${n.size} ${n.type.toLowerCase()}`], ['Group', n.faction]] as const).forEach(([l, v], i) => s.labelled(l, v, x + i * (half + 10), y, half, 18));
  y = vitals(s, cls, x, y + 39, w, [['Armour Class', n.ac], ['Hit points now', n.hpNow], ['Hit point maximum', n.hp], ['Speed', n.speed.split(',')[0]], ['Initiative', signed(modOf(n.scores.dex))], ['Passive Perception', 10 + (n.skills.perception ?? modOf(n.scores.wis))], ['Challenge', n.cr]]);
  y = s.heading('Abilities', x, y);
  const cw = (w - 25) / 6;
  ABILITIES.forEach((a, i) => {
    const cx = x + i * (cw + 5), m = modOf(n.scores[a]), third2 = (cw - 6) / 3;
    s.text(ABILITY_NAMES[a], cx, y, 9.5, { font: s.bold, w: cw, center: true });
    ([['Score', n.scores[a]], ['Check', signed(m)], ['Save', signed(n.saves[a] ?? m)]] as const).forEach(([l, v], k) => { s.text(l, cx + k * (third2 + 3), y + 12, 7, { hex: pal.soft, w: third2, center: true }); s.box(`${ABILITY_NAMES[a]} ${l.toLowerCase()}`, v, cx + k * (third2 + 3), y + 20.5, third2, 17, { align: 'center', size: 10 }); });
  });
  y += 46;
  // A long text gets the full width of the page, and a short one gets half of it.
  const rows = [...(n.speed.includes(',') ? [['All speeds', n.speed]] : []), ['Senses', n.senses], ['Languages', n.languages], ['Skills', SKILLS.filter((k) => n.skills[k.id] !== undefined).map((k) => `${k.name} ${signed(n.skills[k.id])}`).join(', ')], ['Half damage from', n.resist], ['No damage from', n.immune], ['Double damage from', n.vulnerable], ['Conditions', conditionNames(n.conditions)], ['Temporary hit points', n.tempHp ? String(n.tempHp) : '']];
  const isLong = ([, v]: string[]) => s.type.widthOfTextAtSize(s.clean(v), 8.5) > half - 88 - 10, short = rows.filter((r) => !isLong(r));
  const put = ([l, v]: string[], cx: number, cw2: number) => { s.text(l, cx, y + 4, 8.5, { font: s.bold, w: 84 }); s.box(l, v, cx + 88, y, cw2 - 88, 16, { size: 9 }); };
  rows.filter(isLong).forEach((r) => { put(r, x, w); y += 19; });
  short.forEach((r, i) => { put(r, x + (i % 2) * (half + 10), i === short.length - 1 && i % 2 === 0 ? w : half); if (i % 2 || i === short.length - 1) y += 19; });
  const words = (k: string, t: string) => { const l = n.actions.filter((a) => a.kind === k); return l.length ? [`${t.toUpperCase()}`, ...l.map((a) => `${a.name}.${a.hit !== undefined ? ` To hit ${signed(a.hit)}.` : ''}${a.dice ? ` Damage ${nice(a.dice)}${a.type ? ` ${a.type.toLowerCase()}` : ''}.` : ''} ${a.text}`)].join('\n') : ''; };
  const acts = [words('action', 'Actions'), words('bonus', 'Bonus actions'), words('reaction', 'Reactions'), words('special', 'Special')].filter(Boolean).join('\n\n'), traits = n.traits.map((t) => `${t.name}. ${t.text}`).join('\n');
  const lw = w * 0.6 - 6, rx = x + w * 0.6 + 6, rw = w * 0.4 - 6, under = y + 4;
  y = s.heading('What it can do', x, under); s.area('What it can do', acts, x, y, lw, bottom - y, 9.5);
  y = s.heading('Traits', rx, under);
  const th = Math.min(Math.max(70, s.height(traits, rw) + 12), (bottom - y) * 0.6);
  s.area('Traits', traits, rx, y, rw, th); y = s.heading('Notes', rx, y + th + 6); s.area('Notes', n.notes, rx, y, rw, bottom - y);
  return s.bytes();
}
