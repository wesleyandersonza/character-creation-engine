/** The people of the tavern. Race, class and a few details from the name of the character make each one look different. */
import { dice, hex, mix, Pic, ramp, type Ramp, type RGB } from './px';

export interface Looks { id: string; race: string; cls: string }
export type View = 'front' | 'back' | 'side';
/** The size of the picture of one person. The feet stand on the line FEET, in the middle. */
export const PW = 44, PH = 60, FEET = 57, MID = 22;
const INK = hex('#241528');

const SKIN = ['#e8b48c', '#d49a6c', '#b87a50', '#8a5636', '#f0c8a4', '#6b412c'], HAIR = ['#3a2420', '#6b3f22', '#a8642c', '#d8a850', '#8a8684', '#1f1a24', '#8c3420'];
interface Body { leg: number; tor: number; sh: number; skin?: string[]; hair?: string[]; ears?: 'long' | 'half'; beard?: boolean; horns?: 'curl' | 'back'; tusks?: boolean; snout?: boolean; bald?: boolean; curly?: boolean }
const RACE: Record<string, Body> = {
  dwarf: { leg: 7, tor: 12, sh: 8, beard: true }, elf: { leg: 16, tor: 13, sh: 5, ears: 'long', hair: ['#e6cc84', '#d9d6cc', '#8c5a34', '#4a3a5c', '#c87a3c'] }, halfling: { leg: 6, tor: 10, sh: 5, curly: true },
  human: { leg: 14, tor: 13, sh: 6 }, dragonborn: { leg: 15, tor: 14, sh: 8, snout: true, bald: true, skin: ['#a8503c', '#4f7a5c', '#5a78a0', '#b08a3c', '#8c8a94'] }, gnome: { leg: 5, tor: 9, sh: 5, ears: 'half', hair: ['#e8e0d0', '#d86a3c', '#6aa0a8', '#d8a850'] },
  'half-elf': { leg: 15, tor: 13, sh: 6, ears: 'half' }, 'half-orc': { leg: 14, tor: 15, sh: 9, tusks: true, skin: ['#8a9a5c', '#768a68', '#94906a'], hair: ['#1f1a24', '#3a2420'] }, tiefling: { leg: 15, tor: 13, sh: 6, horns: 'curl', skin: ['#b8505c', '#9a5a94', '#7a6ab0', '#c8704c'], hair: ['#1f1a24', '#4a2440', '#d9d6cc'] },
};
interface Wear { main: string; trim: string; under: string; robe?: boolean; plate?: boolean; bare?: boolean; hat?: 'wizard' | 'hood' | 'cap' | 'helm' | 'leaves' | 'band'; cloak?: string; item?: 'staff' | 'axe' | 'sword' | 'bow' | 'lute' | 'mace' | 'hammer' | 'book' | 'orb'; shield?: boolean }
const WEAR: Record<string, Wear> = {
  barbarian: { main: '#8a5a34', trim: '#c8a070', under: '#5a4030', bare: true, item: 'axe', cloak: '#6a4a38' }, bard: { main: '#b0405a', trim: '#e8b84c', under: '#4a5a80', hat: 'cap', item: 'lute', cloak: '#4a6a8c' },
  cleric: { main: '#e0d4b8', trim: '#d8a63c', under: '#a08c70', robe: true, item: 'mace' }, druid: { main: '#5c7a40', trim: '#a87c44', under: '#4a4030', robe: true, hat: 'leaves', item: 'staff' },
  fighter: { main: '#8c98a8', trim: '#b04438', under: '#5a5468', plate: true, item: 'sword', shield: true }, monk: { main: '#d88438', trim: '#8c4028', under: '#c8a878', hat: 'band' },
  paladin: { main: '#c4ccd4', trim: '#3c62a0', under: '#7c8494', plate: true, item: 'hammer', cloak: '#3c62a0' }, ranger: { main: '#6a5a38', trim: '#a88850', under: '#4a4434', hat: 'hood', cloak: '#3f6848', item: 'bow' },
  rogue: { main: '#4a4454', trim: '#8c4048', under: '#38343f', hat: 'hood', cloak: '#3c3648' }, sorcerer: { main: '#a83c38', trim: '#f0b040', under: '#5c2c3c', robe: true, item: 'orb' },
  warlock: { main: '#5c3c78', trim: '#74c088', under: '#38284c', robe: true, hat: 'hood', cloak: '#44305c', item: 'book' }, wizard: { main: '#3c5494', trim: '#e0c060', under: '#2c3c6c', robe: true, hat: 'wizard', item: 'staff' },
};
interface Plan { b: Body; w: Wear; skin: Ramp; hair: Ramp; main: Ramp; trim: Ramp; under: Ramp; cloak?: Ramp; long: boolean; style: number }
function plan(h: Looks): Plan {
  const rnd = dice(h.id), b = RACE[h.race.split('/')[0]] ?? RACE.human, w = WEAR[h.cls] ?? WEAR.fighter, one = (l: string[]) => l[Math.floor(rnd() * l.length)];
  const skins = h.race === 'elf/drow' ? ['#6a6480', '#54506c'] : b.skin ?? SKIN, hairs = h.race === 'elf/drow' ? ['#ece8f0'] : b.hair ?? HAIR;
  const tint = (c: string) => { const m = mix(hex(c), hex(one(['#c05a3c', '#3c70a0', '#5c8a4c', '#c8a050', '#7c5090', '#807060'])), rnd() * 0.24); return ramp(`#${m.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`); };
  return { b, w, skin: ramp(one(skins)), hair: ramp(one(hairs)), main: tint(w.main), trim: ramp(w.trim), under: ramp(w.under), cloak: w.cloak ? tint(w.cloak) : undefined, long: rnd() > 0.5, style: Math.floor(rnd() * 3) };
}

const wood = ramp('#7a5030'), steel = ramp('#a8b0bc'), gold = ramp('#d8a63c'), leather = ramp('#5c3c28');
/** The things that a person carries. "x" and "y" are the place of the hand. */
function item(p: Pic, q: Plan, x: number, y: number, back: boolean) {
  const kind = q.w.item, up = (n: number, c: Ramp, w = 2) => p.body(x - 0.5, y - n, w, n, c);
  if (kind === 'staff') { p.body(x, y - 24, 2, FEET - y + 23, wood); if (q.w.hat === 'wizard') { p.ball(x + 0.5, y - 27, 2.6, 2.6, ramp('#6cc0e0'), 3); p.set(x - 2, y - 24, gold[2]); p.set(x + 3, y - 24, gold[1]); } else { p.ball(x - 1, y - 25, 2, 2, ramp('#7aa84c')); p.ball(x + 2.5, y - 27, 2, 2.4, ramp('#8cb858')); p.line(x + 2, y - 24, x + 3, y - 21, wood[2]); } }
  else if (kind === 'axe') { up(26, wood); p.body(x - 6, y - 26, 5, 9, steel, 3); p.body(x + 2, y - 25, 4, 7, steel, 2); p.cut(x - 6, y - 26); p.cut(x - 6, y - 18); }
  else if (kind === 'hammer') { up(20, wood); p.body(x - 4, y - 24, 9, 6, steel, 3); p.rect(x - 1, y - 24, 3, 6, gold[2]); }
  else if (kind === 'mace') { up(13, wood); p.ball(x + 0.5, y - 15, 3, 3, gold, 3); }
  else if (kind === 'sword') { p.body(x, y - 20, 2, 18, steel, 3); p.rect(x - 2, y - 3, 6, 1, gold[2]); p.rect(x, y - 2, 2, 4, leather[2]); }
  else if (kind === 'bow') { for (let i = -14; i <= 14; i++) { const o = Math.round(4 * (1 - (i / 14) ** 2)); p.rect(x + (back ? o : -o), y + i, 2, 1, wood[i < 0 ? 3 : 2]); if (Math.abs(i) < 14) p.set(x + 1, y + i, hex('#d8d0b8')); } }
  else if (kind === 'lute') { p.body(x + 1, y - 12, 2, 10, wood, 1); p.ball(x, y + 1, 4, 5, ramp('#c08444'), 2); p.rect(x, y, 2, 2, wood[0]); }
  else if (kind === 'book') { p.body(x - 3, y - 4, 7, 8, ramp('#6a3c54'), 2); p.rect(x - 1, y - 1, 2, 2, q.trim[3]); }
  else if (kind === 'orb') { p.ball(x, y - 4, 2.4, 2.4, ramp('#f08838'), 3); p.set(x, y - 7, hex('#ffd070')); p.set(x + 1, y - 8, hex('#f0a040')); }
}

const drawn = new Map<string, Pic>();
/** The picture of a person. "step" is a part of the walk, from 0 to 7. "sit" leaves out the legs. */
export function person(h: Looks, view: View, step = 0, sit = false): Pic {
  const key = `${h.id}|${h.race}|${h.cls}|${view}|${step}|${sit}`, old = drawn.get(key); if (old) return old;
  const q = plan(h), { b, w } = q, p = new Pic(PW, PH), side = view === 'side', back = view === 'back';
  const walk = side ? step : -1, swing = walk < 0 ? 0 : Math.sin((walk / 8) * Math.PI * 2), bob = walk < 0 ? 0 : Math.abs(Math.round(Math.cos((walk / 8) * Math.PI * 2))) ? 0 : 1;
  const hip = FEET - b.leg - bob, neck = hip - b.tor, sh = side ? Math.ceil(b.sh * 0.68) : b.sh, hy = neck - 5, small = b.leg < 9, robe = w.robe;
  const arm = w.bare ? q.skin : w.plate ? steel : q.main;
  // Cloak and long hair behind the body
  if (q.cloak && !back) for (let y = neck; y < hip + b.leg * 0.72; y++) { const t = (y - neck) / (b.tor + b.leg * 0.72), a = side ? MID - sh - 1 - Math.round(t * (3 + swing * 2)) : MID - sh - 1 - Math.round(t * 3), e = side ? MID : MID + sh + 1 + Math.round(t * 3); for (let x = a; x <= e; x++) p.set(x, y, q.cloak[x < a + 2 ? 2 : 1]); }
  if (q.long && !b.bald && w.hat !== 'hood' && !back) p.body(side ? MID - 5 : MID - 5, hy, side ? 5 : 11, 11, q.hair, 1);
  if (side && w.item && (w.item === 'bow' || w.item === 'axe' || w.item === 'hammer' || w.item === 'lute')) item(p, q, MID - sh - 2, neck + 8, true);
  if (!sit) {
    // Legs
    const boot = leather;
    if (side) for (const s of [-1, 1]) {
      const f = swing * s, fx = Math.round(f * (small ? 2.4 : 4.4)), lift = Math.max(0, Math.round(Math.cos((walk / 8) * Math.PI * 2) * s * (small ? 1 : 2.4))), r = robe ? q.under : q.under, tone = s < 0 ? 1 : 2;
      for (let y = 0; y < b.leg + bob; y++) { const t = y / b.leg, x = MID - 2 + Math.round(fx * t), yy = hip + y - Math.round(lift * t); p.rect(x, yy, 4, 1, (t > 0.55 ? boot : r)[tone]); if (s > 0) p.set(x, yy, (t > 0.55 ? boot : r)[tone + 1]); }
      p.rect(MID - 2 + fx, FEET - lift - 1, 6, 2, boot[tone]);
    } else for (const s of [-1, 1]) { const x = s < 0 ? MID - Math.min(5, sh) : MID + 1; p.body(x, hip, Math.min(5, sh), b.leg, q.under, back ? 1 : 2); p.body(x - (s < 0 ? 1 : 0), FEET - Math.max(3, Math.round(b.leg * 0.4)), Math.min(5, sh) + 1, Math.max(3, Math.round(b.leg * 0.4)), boot); }
  }
  // The arm on the far side
  if (side) p.body(MID - 1 + Math.round(-swing * 3) + 2, neck + 3, 3, b.tor - 4, arm, 1);
  // Body
  if (robe) for (let y = neck; y < FEET - (sit ? b.leg : 2); y++) { const t = (y - neck) / (FEET - neck), wide = Math.round(sh * (0.86 + t * 0.42)) + (side && y > hip ? Math.round(Math.abs(swing) * 2 * t) : 0), a = MID - wide, e = MID + wide - (side ? 0 : 0); for (let x = a; x <= e; x++) { const fold = y > hip - 2 && (x - MID) % 4 === 0; p.set(x, y, q.main[x < a + 2 ? 3 : x > e - 3 || fold ? 1 : 2]); } if (y >= FEET - 4) for (let x = a; x <= e; x++) p.set(x, y, q.trim[x > e - 3 ? 1 : 2]); }
  else p.body(MID - sh, neck, sh * 2 + 1, b.tor + 1, w.bare ? q.skin : w.plate ? steel : q.main);
  if (w.bare) { p.line(MID - sh, neck + 1, MID + sh - 1, neck + b.tor - 3, leather[2], 2); p.body(MID - sh - 1, neck - 1, sh * 2 + 3, 3, ramp('#9a8068'), 2); p.body(MID - sh, hip - 1, sh * 2 + 1, 5, q.main); }
  if (w.plate) { p.rect(MID - sh, neck + 5, sh * 2 + 1, 1, steel[1]); if (!back) { p.body(MID - 2, neck + 2, side ? 4 : 5, b.tor + (sit ? 0 : 4), q.trim); if (!side) p.set(MID, neck + 5, gold[3]); } }
  if (!robe && !w.bare && !w.plate && !back) { p.rect(side ? MID + sh - 2 : MID, neck + 1, 1, b.tor - 2, q.main[1]); p.rect(MID - 1, neck, 3, 2, q.under[3]); }
  p.rect(MID - sh, hip - 2, sh * 2 + 1, 2, (robe ? q.trim : leather)[1]); if (!back) p.rect(MID - 1, hip - 2, 2, 2, gold[3]);
  if (robe && !back && !side) { p.rect(MID, neck + 1, 1, b.tor - 4, q.trim[2]); }
  if (q.cloak && back) for (let y = neck; y < hip + b.leg * 0.72; y++) { const t = (y - neck) / (b.tor + b.leg * 0.7), a = MID - sh - 1 - Math.round(t * 3), e = MID + sh + 1 + Math.round(t * 3); for (let x = a; x <= e; x++) p.set(x, y, q.cloak[x < a + 2 ? 3 : (x + y * 0.1) % 5 < 1 || x > e - 3 ? 1 : 2]); }
  // Arms and the thing in the hand
  const hand = neck + b.tor - 1;
  if (side) {
    const ax = MID - 2 + Math.round(swing * 3);
    if (w.item === 'staff' || w.item === 'orb' || w.item === 'book' || w.item === 'mace' || w.item === 'sword') { if (w.item === 'sword') { p.line(MID - sh - 5, hip + 6, MID - 1, hip - 2, steel[2], 2); p.rect(MID - 1, hip - 3, 3, 2, gold[2]); } else item(p, q, MID + 6, hand - 2, false); p.line(MID - 1, neck + 3, MID + 4, hand - 3, arm[2], 3); p.rect(MID + 5, hand - 3, 3, 3, q.skin[2]); }
    else { p.line(MID - 1, neck + 2, ax, hand - 2, arm[2], 3); p.line(MID - 1, neck + 2, ax, hand - 2, arm[3], 1); p.rect(ax, hand - 1, 3, 3, q.skin[2]); }
  } else {
    for (const s of [-1, 1]) { const x = s < 0 ? MID - sh - 3 : MID + sh + 1; p.body(x, neck + 1, 3, b.tor - 2, arm, s < 0 ? 2 : 1); p.rect(x, hand - 1, 3, 3, q.skin[s < 0 ? 3 : 2]); if (w.plate) p.ball(x + 1, neck + 2, 2.6, 2.4, steel, 3); }
    if (!sit) { if (w.shield) { p.ball(MID - sh - 3, hand - 3, 5, 6.4, q.trim); p.ball(MID - sh - 3, hand - 3, 1.6, 1.6, gold, 3); } item(p, q, MID + sh + 2, hand, back); }
  }
  // Head
  const hx = side ? MID + 1 : MID, hw = b.sh > 7 ? 5 : 4.6;
  p.rect(MID - 1, neck - 1, 3, 2, q.skin[1]);
  if (b.ears) { const L = b.ears === 'long' ? 5 : 3; if (side) p.line(hx - 1, hy, hx - 1 - L, hy - 3, q.skin[3], 2); else for (const s of [-1, 1]) { p.line(hx + s * 4, hy, hx + s * (4 + L), hy - (L > 3 ? 3 : 1), q.skin[s < 0 ? 3 : 2]); p.line(hx + s * 4, hy + 1, hx + s * (2 + L), hy, q.skin[1]); } }
  p.ball(hx, hy, hw, 5.4, q.skin); if (!b.ears && !side && !back) { p.rect(hx - 5, hy, 1, 2, q.skin[2]); p.rect(hx + 5, hy, 1, 2, q.skin[1]); }
  if (b.snout) { if (side) { p.body(hx + 3, hy, 5, 4, q.skin, 3); p.set(hx + 7, hy, q.skin[0]); } else if (!back) { p.body(hx - 2, hy + 1, 5, 4, q.skin, 3); p.set(hx - 1, hy + 2, q.skin[0]); p.set(hx + 1, hy + 2, q.skin[0]); } for (const s of side ? [-1] : [-1, 1]) { p.line(hx + s * 3, hy - 4, hx + s * 7, hy - 8, ramp('#d8c8a0')[2], 2); p.line(hx + s * 4, hy - 1, hx + s * 7, hy - 2, ramp('#d8c8a0')[1]); } p.rect(hx, hy - 6, 1, 3, q.skin[1]); }
  if (!back) {
    const eye = INK, white: RGB = hex('#f4ead8');
    if (side) { p.rect(hx + 2, hy - 1, 1, 2, eye); if (!b.snout) { p.set(hx + 5, hy + 1, q.skin[2]); p.set(hx + 5, hy, q.skin[3]); } }
    else for (const s of [-1, 1]) { p.rect(hx + s * 2, hy - 1, 1, 2, eye); p.set(hx + s * 2 + (s < 0 ? -1 : 1), hy - 1, white); p.rect(hx + s * 2 - (s < 0 ? 1 : 0), hy - 3, 2, 1, (b.bald ? q.skin : q.hair)[1]); }
    if (!side && !b.snout) { p.set(hx, hy + 1, q.skin[1]); p.rect(hx - 1, hy + 3, 2, 1, q.skin[0]); }
    if (b.tusks) { if (side) p.rect(hx + 3, hy + 2, 1, 2, white); else for (const s of [-1, 1]) p.rect(hx + s * 2, hy + 2, 1, 2, white); }
  }
  // Hair, beard and horns
  const roof = w.hat === 'wizard' || w.hat === 'hood' || w.hat === 'cap';
  if (!b.bald && w.hat !== 'hood') {
    const r = q.hair;
    if (back) p.ball(hx, hy - 1, hw + 0.6, 5.8, r); else {
      for (let x = -5; x <= 5; x++) for (let y = -7; y <= -1; y++) { const inside = (x / 5.5) ** 2 + ((y + 0.4) / 6.4) ** 2 <= 1, face = side ? x > 0 - (q.style === 1 ? 1 : 0) && y > -4 : Math.abs(x) < 4 - (q.style === 2 && x < 0 ? 1 : 0) && y > -4 + (q.style === 0 && x < 1 ? 1 : 0); if (inside && !face) p.set(hx + x, hy + y, r[y < -5 && x < 2 ? 3 : x > 2 ? 1 : 2]); }
      if (q.long && !side) { p.rect(hx - 5, hy - 2, 2, 9, r[2]); p.rect(hx + 4, hy - 2, 2, 9, r[1]); }
      if (side) p.body(hx - 5, hy - 3, 3, q.long ? 9 : 5, r);
    }
    if (b.curly && !roof) for (let i = 0; i < 7; i++) p.ball(hx - 5 + i * 1.7, hy - 4 - Math.sin((i / 6) * Math.PI) * 3, 2, 2, r, 2 + (i % 2));
    if (q.long && back) p.body(hx - 5, hy, 11, 9, r);
  }
  if (b.beard && !back) { p.ball(hx + (side ? 2 : 0), hy + 6, side ? 4 : 5, 5.6, q.hair); p.body(hx + (side ? 0 : -2), hy + 9, side ? 4 : 5, 5, q.hair, 1); p.rect(hx + (side ? 2 : -3), hy + 2, side ? 4 : 7, 2, q.hair[3]); if (!side) p.rect(hx - 1, hy + 4, 3, 1, q.skin[0]); }
  if (b.horns) { const r = ramp('#4c3a44'); for (const s of side ? [-1] : [-1, 1]) { p.line(hx + s * 3, hy - 5, hx + s * 7, hy - 7, r[3], 2); p.line(hx + s * 7, hy - 7, hx + s * 9, hy - 4, r[2], 2); p.line(hx + s * 9, hy - 3, hx + s * 8, hy - 1, r[2]); } if (side && !sit) p.line(MID - sh - 1, hip + 2, MID - sh - 7, hip + 7 - Math.round(swing * 2), q.skin[1], 2); }
  // Hats
  if (w.hat === 'hood') { const r = q.cloak ?? q.main; if (back) p.ball(hx, hy - 1, 6.4, 7, r); else { for (let y = -8; y <= 6; y++) for (let x = -7; x <= 7; x++) if ((x / 6.8) ** 2 + ((y + 0.5) / 7.6) ** 2 <= 1 && !(side ? x > -1 && Math.abs(y - 0.5) < 5 : (x / 4.4) ** 2 + ((y - 0.6) / 5.2) ** 2 < 1)) p.set(hx + x, hy + y, r[x < -2 ? 3 : x > 3 ? 1 : 2]); if (side) p.line(hx - 6, hy - 3, hx - 9, hy, r[2], 2); if (!side) p.rect(hx - 3, hy - 4, 7, 1, q.skin[0]); } }
  if (w.hat === 'wizard') { const r = q.main; p.ball(hx, hy - 4.5, 10, 2.4, r); for (let y = 0; y < 14; y++) { const t = y / 14, cx = hx - (t > 0.55 ? Math.round((t - 0.55) * 10) : 0), k = Math.round(5.2 * (1 - t)); for (let x = -k; x <= k; x++) p.set(cx + x, hy - 6 - y, r[x < -k * 0.3 ? 3 : x > k * 0.4 ? 1 : 2]); } p.rect(hx - 5, hy - 7, 11, 2, q.trim[2]); if (!back) { p.set(hx + 1, hy - 11, q.trim[4]); p.set(hx - 1, hy - 13, q.trim[3]); } }
  if (w.hat === 'cap') { const r = q.main; p.ball(hx, hy - 5, 6.6, 3.2, r); p.rect(hx - 6, hy - 3, 13, 1, r[0]); p.line(hx - 4, hy - 6, hx - 9, hy - 12, q.trim[3], 2); p.line(hx - 9, hy - 12, hx - 11, hy - 11, q.trim[2]); }
  if (w.hat === 'leaves') for (let i = 0; i < 6; i++) p.ball(hx - 5 + i * 2, hy - 4 - (i % 2), 1.4, 1.4, ramp(i % 2 ? '#7aa84c' : '#5c8a3c'), 3);
  if (w.hat === 'band') p.rect(hx - 5, hy - 4, 11, 2, q.trim[2]);
  if (sit && !back) { const cup = ramp('#a8783c'); p.rect(MID - sh - 2, hand - 2, 4, 3, q.skin[2]); if (q.style) { p.body(MID + sh - 2, hand - 5, 5, 5, cup); p.rect(MID + sh - 2, hand - 6, 5, 1, hex('#f4ead8')); } }
  p.edge(INK); drawn.set(key, p); return p;
}

export interface Keep { name: string; about: string; skin: string; hair: string; wear: string; build: 'broad' | 'slim' | 'small'; face?: 'moustache' | 'beard' | 'tusks' | 'snout'; top: 'short' | 'bun' | 'braids' | 'long' | 'curls' | 'knot' | 'bald'; ears?: boolean; horns?: boolean; glasses?: boolean }
/** The barkeeps. Each floor has its own. The first one works on the ground floor. */
export const KEEPS: Keep[] = [
  { name: 'Bram', about: 'a human with a proud moustache', skin: '#d8986c', hair: '#9c5a30', wear: '#6a4048', build: 'broad', face: 'moustache', top: 'short' },
  { name: 'Hilde', about: 'a dwarf woman with long braids', skin: '#e0a888', hair: '#c8642c', wear: '#3c5c4c', build: 'small', top: 'braids' },
  { name: 'Sorin', about: 'an elf man with silver hair', skin: '#c89878', hair: '#d8d4e0', wear: '#4a5c8c', build: 'slim', top: 'long', ears: true },
  { name: 'Ozra', about: 'a half-orc woman who never loses at cards', skin: '#7c9660', hair: '#241c28', wear: '#8a4c34', build: 'broad', face: 'tusks', top: 'knot' },
  { name: 'Zefira', about: 'a tiefling woman with a quick smile', skin: '#b05868', hair: '#2c1c34', wear: '#6a4a80', build: 'slim', top: 'long', horns: true },
  { name: 'Pip', about: 'a halfling man who stands on a box', skin: '#e8b48c', hair: '#7a4a28', wear: '#a87c34', build: 'small', top: 'curls' },
  { name: 'Vask', about: 'a dragonborn with a deep voice', skin: '#4f8a7c', hair: '#4f8a7c', wear: '#7a4438', build: 'broad', face: 'snout', top: 'bald' },
  { name: 'Berta', about: 'an old human woman who has seen everything', skin: '#a8704c', hair: '#d0ccc4', wear: '#4c6a78', build: 'slim', top: 'bun', glasses: true },
  { name: 'Fizz', about: 'a gnome man with a white beard and many inventions', skin: '#e8b898', hair: '#ece6da', wear: '#5c6c9c', build: 'small', face: 'beard', top: 'short', ears: true, glasses: true },
  { name: 'Ilse', about: 'a half-elf who sings while they work', skin: '#8a5a3c', hair: '#4a2c20', wear: '#3c7470', build: 'slim', top: 'curls', ears: true },
];
/** A barkeep. "f" is a part of the movement: they clean a mug, and sometimes they blink. */
export function barkeep(f: number, who = 0): Pic {
  const key = `barkeep|${who}|${f}`, old = drawn.get(key); if (old) return old; const k = KEEPS[who] ?? KEEPS[0];
  const p = new Pic(PW, PH), skin = ramp(k.skin), hair = ramp(k.hair), shirt = ramp('#ddd0b0'), vest = ramp(k.wear), apron = ramp('#e8e0cc'), low = k.build === 'small' ? 5 : 0, cy = 18 + low, w = f % 4, dx = w === 1 ? 1 : w === 3 ? -1 : 0, b = k.build === 'slim' ? 8 : 10, r = k.build === 'slim' ? 6 : 7, top = 26 + low;
  // Hair behind the head
  if (k.top === 'long') p.body(MID - r - 1, cy - 4, r * 2 + 3, 20, hair, 1); if (k.top === 'braids') for (const s of [-1, 1]) for (let i = 0; i < 6; i++) p.ball(MID + s * (r + 1 + (i > 2 ? 1 : 0)), cy + 3 + i * 3.4, 2.4, 2, hair, 2 + (i % 2)); if (k.top === 'bun') p.ball(MID, cy - 10, 4.4, 4, hair, 2); if (k.top === 'knot') { p.ball(MID, cy - 11, 3, 4, hair); p.rect(MID - 2, cy - 9, 5, 2, ramp('#d8b04c')[2]); }
  p.body(MID - b, top, b * 2 + 1, 26, shirt); p.body(MID - b, top + 1, 6, 24, vest); p.body(MID + b - 5, top + 1, 6, 24, vest, 1); p.body(MID - 5, top + 7, 11, 20, apron); p.rect(MID - 5, top + 6, 11, 1, vest[0]); p.line(MID - 5, top + 6, MID - 3, top, apron[1]); p.line(MID + 5, top + 6, MID + 3, top, apron[1]);
  p.line(MID - b - 2, top + 2, MID - b - 3, 38, shirt[3], 4); p.line(MID - b - 2, 38, MID - 4, 42, shirt[2], 4); p.line(MID + b, top + 2, MID + b + 1, 37, shirt[1], 4); p.line(MID + b, 38, MID + 3 + dx, 42, shirt[1], 4);
  p.body(MID - 4, 38, 7, 8, ramp('#b8803c')); p.rect(MID - 4, 40, 7, 1, steel[1]); p.rect(MID - 4, 44, 7, 1, steel[1]); p.rect(MID - 6, 40, 3, 4, skin[2]); p.rect(MID + 1 + dx, 39 + (w % 2), 5, 5, apron[3]); p.rect(MID + 4 + dx, 40, 3, 4, skin[2]);
  // Head
  if (k.ears) for (const s of [-1, 1]) { p.line(MID + s * r, cy, MID + s * (r + 6), cy - 4, skin[s < 0 ? 3 : 2], 2); p.line(MID + s * r, cy + 2, MID + s * (r + 4), cy - 1, skin[1]); } else if (k.face !== 'snout') { p.rect(MID - r - 1, cy, 1, 3, skin[2]); p.rect(MID + r + 1, cy, 1, 3, skin[1]); }
  p.ball(MID, cy, r, 7.6, skin);
  if (k.top !== 'bald') for (let x = -r; x <= r; x++) for (let y = -9; y <= 0; y++) if ((x / (r + 0.8)) ** 2 + (y / 8.6) ** 2 <= 1 && (y < -4 - (k.top === 'long' && Math.abs(x) < 2 ? 2 : 0) || Math.abs(x) > r - 2)) p.set(MID + x, cy + y, hair[y < -6 && x < 2 ? 3 : x > 3 ? 1 : 2]);
  if (k.top === 'curls') for (let i = 0; i < 9; i++) p.ball(MID - r - 1 + i * ((r * 2 + 2) / 8), cy - 4 - Math.sin((i / 8) * Math.PI) * 5, 2.6, 2.4, hair, 2 + (i % 2)); if (who === 0) p.ball(MID - 1, cy - 9, 3, 2.6, hair);
  if (k.horns) for (const s of [-1, 1]) { const h = ramp('#5c4650'); p.line(MID + s * 4, cy - 7, MID + s * 9, cy - 11, h[3], 3); p.line(MID + s * 9, cy - 11, MID + s * 12, cy - 6, h[2], 2); }
  if (k.face === 'snout') { p.body(MID - 3, cy + 2, 7, 6, skin, 3); p.set(MID - 2, cy + 3, skin[0]); p.set(MID + 2, cy + 3, skin[0]); p.rect(MID - 3, cy + 6, 7, 1, skin[0]); for (const s of [-1, 1]) p.line(MID + s * 4, cy - 6, MID + s * 11, cy - 12, ramp('#d8c8a0')[2], 2); p.rect(MID, cy - 8, 1, 5, skin[1]); }
  for (const s of [-1, 1]) { if (f >= 8) p.rect(MID + s * 3 - 1, cy, 2, 1, skin[0]); else { p.rect(MID + s * 3, cy - 1, 1, 2, INK); p.set(MID + s * 3 - 1, cy - 1, hex('#f4ead8')); } if (k.face !== 'snout') { p.rect(MID + s * 3 - 1, cy - 3, 3, 1, hair[1]); p.set(MID + s * 5, cy + 2, skin[3]); } if (k.glasses) { const g = hex('#4c4450'); p.rect(MID + s * 3 - 2, cy - 2, 5, 1, g); p.rect(MID + s * 3 - 2, cy + 1, 5, 1, g); p.rect(MID + s * 3 - 2, cy - 1, 1, 2, g); p.rect(MID + s * 3 + 2, cy - 1, 1, 2, g); } }
  if (k.face !== 'snout') { p.ball(MID, cy + 2, 1.8, 1.6, skin, 3); p.rect(MID - 1, cy + 5, 3, 1, k.face === 'tusks' ? skin[0] : ramp('#b85c50')[1]); }
  if (k.face === 'moustache') { p.ball(MID - 3.4, cy + 4.6, 4, 1.8, hair, 3); p.ball(MID + 3.4, cy + 4.6, 4, 1.8, hair, 2); p.set(MID - 8, cy + 3, hair[3]); p.set(MID + 8, cy + 3, hair[2]); p.rect(MID - 1, cy + 7, 3, 1, skin[0]); }
  if (k.face === 'beard') { p.ball(MID, cy + 8, 6.4, 6, hair); p.body(MID - 2, cy + 11, 5, 6, hair, 1); p.rect(MID - 4, cy + 4, 9, 2, hair[3]); p.rect(MID - 1, cy + 6, 3, 1, skin[0]); } if (k.face === 'tusks') for (const s of [-1, 1]) p.rect(MID + s * 3, cy + 4, 1, 3, hex('#f4ead8'));
  p.edge(INK); drawn.set(key, p); return p;
}
