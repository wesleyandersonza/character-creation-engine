/** The world inside the crystal ball: a deep tunnel of green mist with old signs that turn around the light. */
import { dice, dot, hex } from './px';

const COLORS = ['#04120f', '#06211b', '#0a3429', '#0f4d3a', '#17704e', '#2a9c62', '#58cc80', '#a8f4b0', '#ecffe4'].map(hex);
/** Small signs, 5 by 5 pixels. They were drawn for this app and mean nothing. */
const SIGNS = ['.#.#.###..#...#..###.', '#...##.#.#..#..#.#.##...#', '..#...###.#.#.#..#....#..', '#####..#...###...#..#####', '.###.#...#..#..#...#.###.', '#.#.##.#.##.#.#..#....#..'].map((s) => s.padEnd(25, '.'));
const N = 64, noise = (() => { const r = dice('mist'), a = Float32Array.from({ length: N * N }, r), out = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) s += a[((y + j + N) % N) * N + ((x + i + N) % N)]; out[y * N + x] = (s / 25 - 0.5) * 3.4; } return out; })();
let map: { w: number; h: number; ring: Float32Array; deep: Float32Array; far: Float32Array; data: ImageData } | undefined;
export function drawPortal(g: CanvasRenderingContext2D, w: number, h: number, t: number, rush: number) {
  if (map?.w !== w || map.h !== h) { const ring = new Float32Array(w * h), deep = new Float32Array(w * h), far = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x - w / 2, dy = (y - h * 0.2) * 1.15, d = Math.hypot(dx, dy) + 0.5, i = y * w + x; far[i] = d / (h * 0.75); ring[i] = (Math.atan2(dy, dx) / (Math.PI * 2) + 0.5) * N; deep[i] = 520 / (d + 9); } map = { w, h, ring, deep, far, data: g.createImageData(w, h) }; }
  const { ring, deep, far, data } = map, px = data.data, one = t * 9, two = t * 5, spin = t * 1.6;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const a = ring[i] + deep[i] * 0.22, u = (Math.floor(a + spin) + N * 8) & 63, v = Math.floor(deep[i] + one) & 63, u2 = (Math.floor(a * 2 - spin * 1.7) + N * 8) & 63, v2 = Math.floor(deep[i] * 0.6 + two) & 63, q = far[i];
    const light = noise[v * N + u] * 1.5 + noise[v2 * N + u2] * 1.1 + (q < 0.34 ? (0.34 - q) * 17 : 0) + 2.9 - Math.max(0, q - 0.75) * 2.2 + rush * 1.1 + (dot(x, y) - 0.5) * 0.95, c = COLORS[light < 0 ? 0 : light > 8 ? 8 : Math.floor(light)], k = i * 4; px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = 255;
  }
  g.putImageData(data, 0, 0);
  // The signs come out of the light and move towards the edge
  for (let i = 0; i < 16; i++) { const z = (t * 0.09 + i / 16) % 1, a = i * 2.4 + t * 0.12, d = 14 + z ** 2 * w * 0.62, x = Math.round(w / 2 + Math.cos(a) * d), y = Math.round(h * 0.2 + Math.sin(a) * d * 0.72), s = z > 0.62 ? 2 : 1, sign = SIGNS[i % SIGNS.length]; g.fillStyle = z < 0.3 ? '#d8ffd8' : z < 0.6 ? '#8ce8a0' : '#4cb878'; for (let j = 0; j < 25; j++) if (sign[j] === '#') g.fillRect(x + (j % 5) * s, y + Math.floor(j / 5) * s, s, s); }
  for (let i = 0; i < 40; i++) { const z = (t * (0.12 + (i % 5) * 0.03) + i / 40) % 1, a = i * 1.9, d = 8 + z ** 1.7 * w * 0.7, n = 1 + Math.round(rush * 5 * z); g.fillStyle = i % 3 ? '#a8f4b0' : '#ffffff'; for (let j = 0; j < n; j++) g.fillRect(Math.round(w / 2 + Math.cos(a) * (d + j)), Math.round(h * 0.2 + Math.sin(a) * (d + j) * 0.8), 1, 1); }
}
