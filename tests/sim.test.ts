import { it } from 'vitest';
import { CLASSES } from '../src/tavern/basics';
import { INTENTS } from '../src/tavern/game/intent';
import { points, result, walk, LENGTH } from '../src/tavern/game/play';
it('sim', () => {
  const cnt: Record<string, number> = {}; let acts = 0, sc = 0, bad = 0; const N = 400; const th: Record<string, number> = {}, wy: Record<string, number> = {};
  for (let k = 0; k < N; k++) { const a: number[] = []; for (let i = 0; i < LENGTH; i++) { const s = walk(`r${k}`, a).at(-1)!.scene; if (s.kind === 'tale') { acts += s.acts.length; sc++; if (s.things.length < 4) bad++; s.things.forEach((t) => (th[t.id] = (th[t.id] ?? 0) + 1)); s.acts.forEach((x) => (wy[x.way!] = (wy[x.way!] ?? 0) + 1)); } a.push(Math.floor(((k * 7919 + i * 104729 + (k * i) % 97) % 1000) / 1000 * s.acts.length)); } const r = result(walk(`r${k}`, a)); cnt[r.cls] = (cnt[r.cls] ?? 0) + 1; }
  console.log('random', cnt, 'acts/scene', acts / sc, 'few', bad / sc); console.log(Object.entries(th).sort((a, b) => a[1] - b[1]).slice(0, 8), 'ways used', Object.keys(wy).length);
  for (const c of CLASSES) { let ok = 0; for (let k = 0; k < 25; k++) { const a: number[] = []; for (let i = 0; i < LENGTH; i++) { const s = walk(`c${k}`, a).at(-1)!.scene; const v = s.acts.map((x) => (x.intent ? INTENTS[x.intent].points[c.id] ?? 0 : 0)); a.push(v.indexOf(Math.max(...v))); } if (points(walk(`c${k}`, a))[0][0] === c.id) ok++; } console.log(c.id, ok / 25); }
  const a: number[] = []; for (let i = 0; i < LENGTH; i++) { const s = walk('q3', a).at(-1)!.scene; const n = (i * 3) % s.acts.length; console.log(`\n## ${s.title} [${s.place}]\n${s.text}`); s.acts.forEach((x, j) => console.log(`${j === n ? '>>' : '  '} ${x.thing}→${x.target} (${x.intent ?? x.gives}): ${x.text}`)); console.log(`   ${s.acts[n].end} // ${s.acts[n].reply}`); a.push(n); } console.log(result(walk('q3', a)));
}, 60000);
