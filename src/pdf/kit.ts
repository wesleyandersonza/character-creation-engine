/** Tools for a PDF page: the class border, headings, and boxes that people can type in. All positions start at the top left. */
import {
  appendBezierCurve, clip, closePath, concatTransformationMatrix, endPath, lineTo, moveTo, PDFDict, PDFDocument, PDFHexString, PDFName, PDFOperator, popGraphicsState, pushGraphicsState, rgb,
  setFillingRgbColor, setLineCap, setLineJoin, setLineWidth, setStrokingRgbColor, setGraphicsState, StandardFonts, TextAlignment, type PDFFont, type PDFImage, type PDFOperatorNames, type PDFPage,
} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { parse, place, type Matrix, type Shade, type Shape } from '../theme/draw';
import { drawFrame, HEADINGS, type FrameKind } from '../theme/frames';
import type { Palette } from '../theme/palette';

/** Font files (woff) and pictures that the browser prepares. */
export interface Assets { body: Uint8Array; bold: Uint8Array; head: Uint8Array; icon?: Uint8Array; portrait?: Uint8Array }
export interface Look { pal: Palette; cls: string }
/** The library paints a white box if these are left out. */
const CLEAR = { backgroundColor: undefined, borderColor: undefined, borderWidth: 0 };
export const W = 595.28, H = 841.89;
const op = (name: string, args: (string | number)[] = []) => PDFOperator.of(name as PDFOperatorNames, args.map((a) => (typeof a === 'string' ? PDFName.of(a) : (a as never))) as never);
const part = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
const colour = (hex: string) => rgb(...part(hex));

/** Unpacks a woff file into the plain font file that a PDF needs. */
export async function unwoff(file: Uint8Array): Promise<Uint8Array> {
  const v = new DataView(file.buffer, file.byteOffset, file.byteLength);
  if (v.getUint32(0) !== 0x774f4646) return file;
  const n = v.getUint16(12), tables: { tag: number; sum: number; data: Uint8Array }[] = [];
  for (let i = 0; i < n; i++) {
    const at = 44 + i * 20, off = v.getUint32(at + 4), packed = v.getUint32(at + 8), size = v.getUint32(at + 12);
    const raw = file.slice(off, off + packed);
    const data = packed === size ? raw : new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
    tables.push({ tag: v.getUint32(at), sum: v.getUint32(at + 16), data });
  }
  const pad = (x: number) => (x + 3) & ~3, out = new Uint8Array(12 + n * 16 + tables.reduce((s, t) => s + pad(t.data.length), 0)), o = new DataView(out.buffer);
  const top = 2 ** Math.floor(Math.log2(n)) * 16;
  o.setUint32(0, v.getUint32(4)); o.setUint16(4, n); o.setUint16(6, top); o.setUint16(8, Math.log2(top / 16)); o.setUint16(10, n * 16 - top);
  let at = 12 + n * 16;
  tables.forEach((t, i) => { const r = 12 + i * 16; o.setUint32(r, t.tag); o.setUint32(r + 4, t.sum); o.setUint32(r + 8, at); o.setUint32(r + 12, t.data.length); out.set(t.data, at); at += pad(t.data.length); });
  return out;
}

export interface BoxOptions { size?: number; align?: 'left' | 'center'; label?: string; bold?: boolean; min?: number }
export class Sheet {
  page!: PDFPage;
  /** Text that did not fit in its box. It goes to extra pages at the end. */
  more: { head: string; text: string }[] = [];
  private names = new Set<string>();
  private shades = 0; private states = new Map<string, string>();
  private known!: Set<number>;
  private constructor(readonly doc: PDFDocument, readonly look: Look, readonly body: PDFFont, readonly bold: PDFFont, readonly head: PDFFont, readonly type: PDFFont, readonly icon?: PDFImage, readonly portrait?: PDFImage) { this.known = new Set(type.getCharacterSet()); }

  static async open(look: Look, a: Assets, title: string): Promise<Sheet> {
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    doc.setTitle(title, { showInWindowTitleBar: true }); doc.setLanguage('en-GB'); doc.setCreator('Azeroth Character Sheets'); doc.setProducer('Azeroth Character Sheets');
    const [body, bold, head] = await Promise.all([a.body, a.bold, a.head].map(async (f) => doc.embedFont(await unwoff(f))));
    const picture = async (b?: Uint8Array) => { if (!b) return undefined; try { return b[0] === 0x89 ? await doc.embedPng(b) : await doc.embedJpg(b); } catch { return undefined; } };
    return new Sheet(doc, look, body, bold, head, await doc.embedFont(StandardFonts.Helvetica), await picture(a.icon), await picture(a.portrait));
  }
  /** Starts a new page with a border, and gives back the space inside it. */
  start(kind: FrameKind): { x: number; y: number; w: number; bottom: number } {
    this.page = this.doc.addPage([W, H]); this.states.clear();
    const m = 13, band = kind === 'main' ? 27 : 14, k = band / (kind === 'main' ? 48 : 24);
    const f = drawFrame(this.look.cls, this.look.pal, kind, (W - 2 * m) / k, (H - 2 * m) / k);
    // The first group is the coloured paper. A printed page stays white.
    for (const g of f.groups.slice(1)) this.shapes(g.shapes, g.at, [k, 0, 0, -k, m, H - m]);
    if (this.icon) for (const [x, y] of f.seats) { const r = f.seatSize * k; this.page.drawImage(this.icon, { x: m + x * k - r, y: H - m - y * k - r, width: 2 * r, height: 2 * r }); }
    const pad = m + band + (kind === 'main' ? 7 : 8);
    return { x: pad, y: pad, w: W - 2 * pad, bottom: H - pad };
  }
  private state(o: number): string {
    const key = String(o);
    if (!this.states.has(key)) this.states.set(key, this.page.node.newExtGState('Soft', this.doc.context.obj({ Type: 'ExtGState', ca: o, CA: o })).asString().slice(1));
    return this.states.get(key)!;
  }
  private shading(s: Shade): string {
    const c = this.doc.context, name = `Shade${++this.shades}`, step = (a: string, b: string) => ({ FunctionType: 2, Domain: [0, 1], C0: part(a), C1: part(b), N: 1 });
    const steps = s.stops.slice(1).map((b, i) => step(s.stops[i], b));
    const fn = steps.length === 1 ? steps[0] : { FunctionType: 3, Domain: [0, 1], Functions: steps, Bounds: steps.slice(1).map((_, i) => (i + 1) / steps.length), Encode: steps.flatMap(() => [0, 1]) };
    const dict = c.obj({ ShadingType: 2, ColorSpace: 'DeviceRGB', Coords: [0, s.y1, 0, s.y2], Function: fn, Extend: [true, true] });
    const res = this.page.node.Resources()!, key = PDFName.of('Shading');
    if (!(res.get(key) instanceof PDFDict)) res.set(key, c.obj({}));
    (res.get(key) as PDFDict).set(PDFName.of(name), dict);
    return name;
  }
  private trace(d: string) { for (const [o, ...v] of parse(d)) this.page.pushOperators(o === 'M' ? moveTo(v[0], v[1]) : o === 'L' ? lineTo(v[0], v[1]) : o === 'C' ? appendBezierCurve(v[0], v[1], v[2], v[3], v[4], v[5]) : closePath()); }
  shapes(list: Shape[], ...at: Matrix[]) {
    const p = this.page;
    p.pushOperators(pushGraphicsState(), ...at.reverse().map((m) => concatTransformationMatrix(...m)));
    for (const s of list) {
      const shaded = typeof s.fill === 'object' ? s.fill : undefined, fill = typeof s.fill === 'string' ? s.fill : undefined;
      p.pushOperators(pushGraphicsState());
      if (s.o !== undefined) p.pushOperators(setGraphicsState(this.state(s.o)));
      if (shaded) { p.pushOperators(pushGraphicsState()); this.trace(s.d); p.pushOperators(clip(), endPath(), op('sh', [this.shading(shaded)]), popGraphicsState()); }
      if (fill) p.pushOperators(setFillingRgbColor(...part(fill)));
      if (s.stroke) p.pushOperators(setStrokingRgbColor(...part(s.stroke)), setLineWidth(s.w ?? 1), ...(s.round ? [setLineCap(1), setLineJoin(1)] : []));
      if (fill || s.stroke) { this.trace(s.d); p.pushOperators(op(fill && s.stroke ? (s.even ? 'B*' : 'B') : fill ? (s.even ? 'f*' : 'f') : 'S')); }
      p.pushOperators(popGraphicsState());
    }
    p.pushOperators(popGraphicsState());
  }
  /** One shape with positions on the page. */
  shape(d: string, paint: Omit<Shape, 'd'>, m: Matrix = [1, 0, 0, 1, 0, 0]) { this.shapes([{ ...paint, d: place(d, m) }], [1, 0, 0, -1, 0, H]); }
  rect(x: number, y: number, w: number, h: number, paint: Omit<Shape, 'd'>) { this.shape(`M${x} ${y}H${x + w}V${y + h}H${x}Z`, paint); }
  /** Printed text. "y" is the top of the line. */
  text(s: string, x: number, y: number, size: number, o: { font?: PDFFont; hex?: string; w?: number; center?: boolean } = {}) {
    const font = o.font ?? this.body; let z = size;
    if (o.w) while (z > 5 && font.widthOfTextAtSize(s, z) > o.w) z -= 0.25;
    this.page.drawText(s, { x: o.center && o.w ? x + (o.w - font.widthOfTextAtSize(s, z)) / 2 : x, y: H - y - size * 0.8, size: z, font, color: colour(o.hex ?? this.look.pal.ink) });
  }
  /** A heading in the shape and font of the class. Returns the place under it. */
  heading(title: string, x: number, y: number): number {
    const h = 17, size = 11, w = this.head.widthOfTextAtSize(title, size) + 30, css = HEADINGS[this.look.cls] ?? 'none', { pal } = this.look;
    if (css === 'none') { const r = this.look.cls === 'monk' ? h / 2 : 4; this.shape(`M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`, { fill: pal.main }); }
    else {
      const px = 0.55, val = (t: string, full: number) => { const m = /^calc\(([\d.]+)% - ([\d.]+)px\)$/.exec(t); return m ? (full * Number(m[1])) / 100 - Number(m[2]) * px : t.endsWith('%') ? (full * parseFloat(t)) / 100 : parseFloat(t) * px; };
      const points = css.slice(8, -1).split(',').map((q) => q.match(/calc\([^)]*\)|\S+/g)!);
      this.shape(`M${points.map(([a, b]) => `${x + val(a, w)} ${y + val(b, h)}`).join('L')}Z`, { fill: pal.main });
    }
    this.text(title, x, y + (h - size) / 2 + 0.6, size, { font: this.head, hex: pal.onMain, w, center: true });
    return y + h + 5;
  }
  /** Changes text so that every PDF reader can show it in a box. */
  clean(s: string): string {
    return [...s.replace(/[−–—]/g, '-').replace(/[\u00a0\u202f]/g, ' ').replace(/\t/g, ' ').replace(/\r\n?/g, '\n')].map((c) => (c === '\n' || this.known.has(c.codePointAt(0)!) ? c : [...c.normalize('NFD')].filter((q) => this.known.has(q.codePointAt(0)!)).join('') || '?')).join('');
  }
  private name(want: string): string { const base = want.replace(/[.]/g, ' ').trim(); let n = base, i = 2; while (this.names.has(n)) n = `${base} ${i++}`; this.names.add(n); return n; }
  private describe(dict: PDFDict, label: string) { dict.set(PDFName.of('TU'), PDFHexString.fromText(label)); }
  private ground(x: number, y: number, w: number, h: number) { const { pal } = this.look; this.rect(x, y, w, h, { fill: pal.field, stroke: pal.line, w: 0.7 }); }
  /** A box for one line of text or a number. */
  box(name: string, value: string | number, x: number, y: number, w: number, h: number, o: BoxOptions = {}) {
    const id = this.name(name), f = this.doc.getForm().createTextField(id), s = this.clean(String(value)).replace(/\n+/g, ' ');
    let size = o.size ?? 10;
    while (size > (o.min ?? 6) && this.type.widthOfTextAtSize(s, size) > w - 9) size -= 0.5;
    f.setText(s || undefined); f.setAlignment(o.align === 'center' ? TextAlignment.Center : TextAlignment.Left);
    // The coloured box is part of the page. The field is a little smaller, so that text does not touch the edge.
    this.ground(x, y, w, h);
    f.addToPage(this.page, { x: x + 2.5, y: H - y - h + 0.5, width: w - 5, height: h - 1, font: this.type, textColor: colour(this.look.pal.ink), ...CLEAR });
    f.setFontSize(size); this.describe(f.acroField.dict, o.label ?? name);
  }
  labelled(label: string, value: string | number, x: number, y: number, w: number, h = 18, o: BoxOptions = {}) { this.text(label, x, y, 8, { w, hex: this.look.pal.soft, center: o.align === 'center' }); this.box(label, value, x, y + 10.5, w, h, o); return y + 10.5 + h + 5; }
  tick(name: string, on: boolean, x: number, y: number, size = 10) {
    const c = this.doc.getForm().createCheckBox(this.name(name));
    const { pal } = this.look;
    c.addToPage(this.page, { x, y: H - y - size, width: size, height: size, textColor: colour(pal.accentInk), backgroundColor: colour(pal.field), borderColor: colour(pal.line), borderWidth: 0.7 });
    if (on) c.check();
    this.describe(c.acroField.dict, name);
  }
  private lines(s: string, w: number, size: number): string[] {
    const out: string[] = [];
    for (const p of s.split('\n')) {
      let row = '';
      for (const word of p.split(' ')) { const next = row ? `${row} ${word}` : word; if (row && this.type.widthOfTextAtSize(next, size) > w - 14) { out.push(row); row = word; } else row = next; }
      out.push(row);
    }
    return out;
  }
  /** How many lines of text fit in a box, with a little room for PDF readers that use more space. */
  private room(h: number, size: number) { return Math.max(1, Math.floor((h - 9) / (size * 1.17))); }
  height(s: string, w: number, size = 9) { return this.lines(this.clean(s), w, size).length * size * 1.17 + 11; }
  /** A large box. Text that does not fit moves to a page at the end. */
  area(name: string, value: string, x: number, y: number, w: number, h: number, size = 9) {
    const all = this.lines(this.clean(value).trim(), w, size), n = this.room(h, size), fits = all.length <= n;
    const kept = fits ? all : all.slice(0, n - 1);
    if (!fits) this.more.push({ head: name, text: all.slice(n - 1).join(' ').trim() });
    this.block(name, fits ? this.clean(value).trim() : `${kept.join('\n')}\n(See the last page.)`, x, y, w, h, size);
  }
  private block(name: string, s: string, x: number, y: number, w: number, h: number, size: number) {
    const f = this.doc.getForm().createTextField(this.name(name));
    f.enableMultiline(); f.setText(s || undefined);
    this.ground(x, y, w, h);
    f.addToPage(this.page, { x: x + 4, y: H - y - h + 3, width: w - 8, height: h - 6, font: this.type, textColor: colour(this.look.pal.ink), ...CLEAR });
    f.setFontSize(size); this.describe(f.acroField.dict, name);
  }
  /** Long explanations in two columns, on as many pages as they need. */
  flow(title: string, blocks: { head: string; text: string }[], size = 9) {
    const gap = 10, w = (W - 70 - gap) / 2, h = H - 70 - 24, n = this.room(h, size), columns: string[][] = [[]];
    const units = blocks.map((b) => [this.clean(b.head).toUpperCase(), ...this.lines(this.clean(b.text), w, size)]);
    for (const u of units) {
      let rest = u;
      while (rest.length) {
        const col = columns.at(-1)!, space = n - col.length - (col.length ? 1 : 0);
        if (rest.length <= space) { if (col.length) col.push(''); col.push(...rest); rest = []; }
        else if (u.length > n || space > 12) { if (space > 3) { if (col.length) col.push(''); col.push(...rest.slice(0, space)); rest = rest.slice(space); } columns.push([]); }
        else columns.push([]);
      }
    }
    const last = columns.filter((c) => c.length);
    for (let i = 0; i < last.length; i += 2) {
      const p = this.start('panel'), y = this.heading(i ? `${title}, continued` : title, p.x, p.y), high = p.bottom - y;
      // The last page is only as tall as its text, with some empty space for notes.
      [last[i], last[i + 1]].forEach((c, k) => c && this.block(`${title} ${i + k + 1}`, c.join('\n'), p.x + k * (w + gap), y, w, high, size));
      if (!last[i + 1]) this.block('Notes for this page', '', p.x + w + gap, y, w, high, size);
    }
  }
  async bytes(): Promise<Uint8Array> { if (this.more.length) { const rest = this.more; this.more = []; this.flow('More text', rest); } return this.doc.save(); }
}
