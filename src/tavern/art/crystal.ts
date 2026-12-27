/** The crystal dice: a real body with twenty sides, which turns in space. Every side has its own light. */
import { dot, hex, mix, type RGB } from './px';

const F = (1 + Math.sqrt(5)) / 2, N = Math.hypot(1, F), CORNERS: number[][] = []; for (const a of [-1, 1]) for (const b of [-F, F]) CORNERS.push([0, a / N, b / N], [a / N, b / N, 0], [b / N, 0, a / N]);
const near = (a: number[], b: number[]) => Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 2 / N) < 0.01;
const SIDES: number[][] = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (near(CORNERS[i], CORNERS[j]) && near(CORNERS[j], CORNERS[k]) && near(CORNERS[i], CORNERS[k])) SIDES.push([i, j, k]);
const HUES = ['#7c5cd8', '#4c8ce0', '#48c0d0', '#c060d0', '#6c70e8'].map(hex), WHITE = hex('#ffffff'), DEEP = hex('#120a24');
/** The sides of the die as plain triangles, from back to front, for an edition that paints with a brush. */
export function edgesOf(cx: number, cy: number, r: number, [a, b, c]: [number, number, number]) {
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)], P = CORNERS.map(([x, y, z]) => { const u = x * ca + z * sa, w = -x * sa + z * ca, v = y * cb - w * sb, d = y * sb + w * cb, p = u * cc - v * sc, q = u * sc + v * cc, k = 1 + d * 0.16; return [cx + p * r * k, cy + q * r * k, d, p, q]; });
  return SIDES.map((s, n) => { const m = (i: number) => (P[s[0]][i] + P[s[1]][i] + P[s[2]][i]) / 3, l = Math.hypot(m(3), m(4), m(2)); return { n, p: s.map((i) => [P[i][0], P[i][1]] as [number, number]), z: m(2), back: m(2) < 0, light: Math.max(0, (-m(3) * 0.5 - m(4) * 0.66 + m(2) * 0.56) / l) }; }).sort((x, y) => x.z - y.z);
}
/** Paints the die into the pixels of a picture. "grey" takes its colours away, and "open" cuts holes until nothing is left. */
export function paintDie(d: ImageData, cx: number, cy: number, r: number, turn: [number, number, number], grey = 0, open = 0) {
  const [a, b, c] = turn, [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)], P = CORNERS.map(([x, y, z]) => { let u = x * ca + z * sa, w = -x * sa + z * ca; const v = y * cb - w * sb; w = y * sb + w * cb; const p = u * cc - v * sc, q = u * sc + v * cc; u = p; const k = 1 + w * 0.16; return [cx + u * r * k, cy + q * r * k, w, u, q]; });
  const W = d.width, H = d.height, D = d.data;
  const side = (s: number[], n: number, back: boolean) => {
    const [A, B, C] = s.map((i) => P[i]), area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); const nx = (A[3] + B[3] + C[3]) / 3, ny = (A[4] + B[4] + C[4]) / 3, nz = (A[2] + B[2] + C[2]) / 3, l = Math.hypot(nx, ny, nz), light = Math.max(0, (-nx * 0.5 - ny * 0.66 + nz * 0.56) / l), hue = HUES[n % 5]; if (Math.abs(area) < 1) return;
    const y1 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y2 = Math.min(H - 1, Math.ceil(Math.max(A[1], B[1], C[1]))), x1 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x2 = Math.min(W - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), size = Math.sqrt(Math.abs(area));
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) {
      const u = ((B[0] - x) * (C[1] - y) - (B[1] - y) * (C[0] - x)) / area, v = ((C[0] - x) * (A[1] - y) - (C[1] - y) * (A[0] - x)) / area, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue; const o = dot(x, y); if (open > 0 && o < open * 1.05) { D[(y * W + x) * 4 + 3] = 0; continue; }
      const edge = Math.min(u, v, w) * size, inner = Math.max(u, v, w); let t = back ? 0.14 + light * 0.24 : 0.2 + light * 0.62 + (1 - inner) * 0.16; if ((x + y * 0.6 + n * 17) % Math.max(24, r * 0.7) < Math.max(3, r * 0.07)) t += 0.13; t = Math.round(t * 8 + (o - 0.5) * 0.9) / 8;
      let q: RGB = t < 0.5 ? mix(DEEP, hue, t * 2) : mix(hue, WHITE, (t - 0.5) * 1.5); if (edge < Math.max(0.9, r * 0.012)) q = back ? mix(q, hue, 0.5) : mix(q, WHITE, 0.72); if (grey > 0) { const g = q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11; q = mix(q, [g, g, g], grey); } const i = (y * W + x) * 4, k = back ? 1 : 0.9; D[i] = D[i] * (1 - k) + q[0] * k; D[i + 1] = D[i + 1] * (1 - k) + q[1] * k; D[i + 2] = D[i + 2] * (1 - k) + q[2] * k; D[i + 3] = 255;
    }
  };
  const deep = (s: number[]) => s.reduce((n, i) => n + P[i][2], 0); SIDES.map((s, n) => ({ s, n, z: deep(s) })).sort((p, q) => p.z - q.z).forEach(({ s, n, z }) => side(s, n, z < 0));
}
