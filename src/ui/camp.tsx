import { Fragment, useEffect, useRef, useState } from 'react';
import type { Profile } from '../app/store';
import { ART, CAMP, FLAKES, LINES, NOON, PACKING, PLACE, RETURN, SEASON, TALK } from './camp-art';

type Role = Profile['role'];
export const ROLES: Record<Role, string> = { gm: 'Game Master', pc: 'Player Character' };
/** The full term is cut after each first letter, so that "GM" can open into "Game Master". */
const PARTS: Record<Role, [string, string][]> = { gm: [['G', 'ame'], ['M', 'aster']], pc: [['P', 'layer'], ['C', 'haracter']] };
const Shapes = ({ of }: { of: { c: string; d: string }[] }) => <>{of.map((q) => <path key={q.c} fill={q.c} d={q.d} />)}</>;
const move = ([x, y]: readonly [number, number]) => `translate(${x} ${y})`;

const Layer = ({ of, at, className = '' }: { of: { c: string; d: string }[]; at?: readonly [number, number]; className?: string }) => (
  <svg className={`layer ${className}`} viewBox={`0 0 ${CAMP.w} ${CAMP.h}`} focusable="false">{at ? <g transform={move(at)}><Shapes of={of} /></g> : <Shapes of={of} />}</svg>
);

/** The short form that opens into the full term. A screen reader gets one plain text. */
export const RoleName = ({ r }: { r: Role }) => (
  <><span className="sr">{r.toUpperCase()}, {ROLES[r]}</span>
    <span className="role-name" aria-hidden="true">{PARTS[r].map(([a, b], k) => <Fragment key={a}>{k ? ' ' : ''}<span className="word"><span>{a}</span><span className="rest"><span>{b}</span></span></span></Fragment>)}</span></>
);
/** The clouds of the sky: which picture, how high, how many seconds they need to cross, and where they are at the start (0 to 1). */
const SKY: [number, number, number, number][] = [[1, 4, 95, 0.62], [0, 17, 70, 0.16], [2, 30, 120, 0.42], [0, 41, 84, 0.86], [1, 53, 110, 0.05], [2, 66, 76, 0.7], [0, 76, 130, 0.33]];

/** Whether the tent of the person stands. It is packed when they work in the app, and the character builds it again when they return. */
export const home = { built: false };
const YULE = SEASON === 'yule';
/** Falling snow: one small picture that repeats. The styles move it down by exactly one picture, so the movement has no end. */
const flakes = ART.flakes.map((f) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FLAKES.w} ${FLAKES.h}" shape-rendering="crispEdges">${f.map((q) => `<path fill="${q.c}" d="${q.d}"/>`).join('')}</svg>`)}")`);

/** One speech bubble above a character. The bubble is only a joke for the eyes, so a screen reader does not read it. */
const Bubble = ({ who, text, out }: { who: Role; text: string; out?: boolean }) => (
  <div className={`say ${who} ${out ? 'out' : ''}`}><p key={text}>{text}</p><svg viewBox="0 0 7 5" focusable="false"><path fill="#6b5b73" d="M0 0h7v2h-1v1h-1v1h-1v1h-2v-2h-1v-1h-1z" /><path fill="#fffdf6" d="M1 0h5v1h-1v1h-1v1h-1v1h-1v-2h-1z" /></svg></div>
);
export const STILL = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
/**
 * The conversation at the fire. At first the two characters talk to each other. They speak one after the other: when the answer appears, the bubble before it stays for a short moment and then goes away.
 * After a conversation it is quiet for a long time (QUIET). After a choice, only the character at the open tent speaks. "poke" starts the next line at once. "greet" is the character that has just come back.
 * Without movement, the lines do not change.
 */
type Talk = [Role, string][];
const reading = (text: string) => 1500 + text.length * 68;
/** How long two bubbles are on the screen together, and how long a bubble needs to go away. */
const TOGETHER = 350, LEAVE = 250;
/** How long it is quiet between two conversations or comments: the shortest and the longest time. */
const QUIET = [26_000, 40_000], quiet = () => QUIET[0] + Math.random() * (QUIET[1] - QUIET[0]);
const mixed = (list: Talk[]) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function Chatter({ role, poke, greet, noon }: { role: Role | ''; poke: number; greet?: Role; noon: boolean }) {
  const [said, setSaid] = useState<Partial<Record<Role, { text: string; out?: boolean }>>>({});
  const at = useRef({ list: greet ? [RETURN[greet], ...TALK] : TALK, mixed: false, begun: false, next: { gm: 0, pc: 0 }, poke }), still = STILL();
  useEffect(() => {
    if (still) return;
    const s = at.current; let timer = 0;
    const wait = (ms: number, then: () => void) => { timer = window.setTimeout(then, ms); };
    const play = (talk: Talk, then: () => void, i = 0) => {
      const [who, text] = talk[i], other: Role = who === 'gm' ? 'pc' : 'gm', only = { [who]: { text } }, last = i === talk.length - 1;
      setSaid((old) => ({ ...only, [other]: old[other] }));
      wait(TOGETHER, () => {
        setSaid((old) => ({ ...only, [other]: old[other] && { ...old[other], out: true } }));
        wait(LEAVE, () => {
          setSaid(only);
          wait(reading(text) - TOGETHER - LEAVE + (last ? 700 : 0), () => { if (!last) { play(talk, then, i + 1); return; } setSaid({ [who]: { text, out: true } }); wait(LEAVE, () => { setSaid({}); wait(700, then); }); });
        });
      });
    };
    const speak = () => {
      const then = () => wait(quiet(), speak); s.begun = true;
      if (role) { const list = LINES[role]; play([[role, list[s.next[role]++ % list.length]]], then); return; }
      if (!s.list.length) { s.list = mixed(TALK); s.mixed = true; }
      const talk = s.list.shift()!; if (!s.mixed && talk === TALK[0]) { s.list = mixed(s.list); s.mixed = true; }
      play(talk, then);
    };
    setSaid({}); if (noon) wait(2300, () => play(NOON, () => {})); else wait(s.poke !== poke ? 120 : role || (greet && !s.begun) ? 900 : s.begun ? quiet() : 2600, speak);
    s.poke = poke; if (s.list === TALK) s.list = [...TALK];
    return () => window.clearTimeout(timer);
  }, [role, poke, still, noon]);
  const now: typeof said = still ? (role ? { [role]: { text: LINES[role][0] } } : { gm: { text: LINES.gm[0] }, pc: { text: LINES.pc[0] } }) : said;
  return <>{(['gm', 'pc'] as const).map((who) => now[who] && <Bubble key={who} who={who} {...now[who]} />)}</>;
}

/** How long it takes to pack up and set off, and to walk back and build the camp, in milliseconds. The styles use the same times. */
export const PACK_TIME = 3400, BUILD_TIME = 4300;
const sec = (n: number) => `${n.toFixed(2)}s`;
/**
 * The character packs the camp: a cloud of dust, things that fly out of it, and a walk to the hills with a full pack.
 * "back" is the way home: the character walks from the hills to the empty place, and the things fly into the cloud.
 */
function Packing({ role, back }: { role: Role; back?: boolean }) {
  const own = PACKING[role], side = (x: number, w: number) => (role === 'gm' ? x : CAMP.w - x - w), way = role === 'gm' ? 1 : -1;
  const { dust, hero, feet } = PACKING.at, { w } = PACKING.size;
  const fly = (soft: boolean) => own.bits.filter((b) => !!b.soft === soft).map((b, i) => (
    <g key={i} transform={move([side(b.x, b.w), b.y])}>
      <g className={`bit ${b.soft ? 'soft' : ''}`} style={{ '--dx': b.dx * way, '--up': b.up, '--down': b.down, '--turn': `${b.turn * way}deg`, '--at': sec(back ? 2.3 + b.at * 0.45 : b.at), '--time': sec(back ? b.time * 0.76 : b.time) } as React.CSSProperties}>
        <g className="rise"><g className="turn"><rect width={b.w} height={b.h} fill="none" /><Shapes of={b.of} /></g></g>
      </g>
    </g>
  ));
  return (
    <svg className={`layer kit pack ${back ? 'way-home' : ''}`} viewBox={`0 0 ${CAMP.w} ${CAMP.h}`} focusable="false">
      <g transform={move([side(hero[0], 40), hero[1]])}>
        <g className="hike" style={{ '--way': way } as React.CSSProperties}><g className="hop">
          {feet.map(([x, y], i) => <g key={i} transform={move([x, y])}><g className="foot"><Shapes of={own.foot} /></g></g>)}
          <g className="face"><Shapes of={own.ready} /></g>{!back && <g className="back"><Shapes of={own.behind} /></g>}
        </g></g>
      </g>
      {back && fly(false)}
      <g transform={move([side(dust[0], w), dust[1]])}><g className="dust">{PACKING.dust.map((d, i) => <g key={i} className="flame"><Shapes of={d} /></g>)}</g></g>
      {PACKING.puffs.flatMap((p, k) => [0, 1, 2].map((i) => { const n = k * 3 + i; return <g key={n} transform={move([side(18 + n * 11, p.w), dust[1] + 24 + ((n * 17) % 34)])}><g className="puff" style={{ '--dx': (n - 2.5) * 9 * way } as React.CSSProperties}><Shapes of={p.shapes} /></g></g>; }))}
      {!back && fly(false)}{fly(true)}
    </svg>
  );
}

/**
 * The camp in pixel art, which fills the opening page. The two tents are buttons. When somebody chooses a tent, the view moves closer to it:
 * everything becomes larger, the tent opens in the centre, and the other tent turns grey at the side. The picture is in layers, and far layers move less.
 * "px" is the size of one drawn pixel. "act" is what the character "who" does: it packs the camp, or it comes back and builds it.
 * "noon" shows a short scene for a person who waits: warm light, two wide hats, and something that rolls past.
 */
export function Camp({ role, choose, controls, px, act, who = 'pc', greet, noon = false }: { role: Role | ''; choose: (r: Role) => void; controls: string; px: number; act?: 'pack' | 'build'; who?: Role; greet?: Role; noon?: boolean }) {
  const [poke, setPoke] = useState(0);
  return (
    <div className={`camp ${SEASON} ${role ? `near-${role}` : ''}`} style={{ '--px': `${px}px` } as React.CSSProperties}>
      <div className="view" aria-hidden="true">
        <Layer of={ART.stars} className="far stars" /><Layer of={ART.sun} className="far sun" />
        <div className="clouds">{SKY.map(([n, top, time, at], i) => { const c = ART.clouds[n]; return <svg key={i} className="cloud" viewBox={`0 0 ${c.w} ${c.h}`} focusable="false" style={{ '--w': c.w, '--at': at, '--time': `${time}s`, top: `${top}%` } as React.CSSProperties}><Shapes of={c.shapes} /></svg>; })}</div>
        <Layer of={ART.hills} className="hills" />{YULE && <div className="snow" style={{ backgroundImage: flakes[0] }} />}<Layer of={ART.ground} className="land" /><Layer of={ART.earth} className="fire-art" />
        {YULE && <svg className="layer fire-art" viewBox={`0 0 ${CAMP.w} ${CAMP.h}`} focusable="false"><g transform={move(PLACE.tree)}><Shapes of={ART.tree} />{ART.lights.map((l, i) => <g key={i} className="light"><Shapes of={l} /></g>)}</g><g transform={move(PLACE.star)}><Shapes of={ART.star} /></g><Shapes of={ART.gifts} /></svg>}
        {(['gm', 'pc'] as const).map((r) => (
          <div key={r} className={`tent-art ${r} ${role === r ? 'open' : role ? 'away' : ''} ${act && who === r ? 'busy' : ''}`}>
            <Layer of={ART[r].shut} at={PLACE[r]} /><Layer of={ART[r].open} at={PLACE[r]} className="open-door" />
            <svg className="layer kit" viewBox={`0 0 ${CAMP.w} ${CAMP.h}`} focusable="false">
              <Shapes of={ART.sides[r].back} /><Shapes of={ART.sides[r].who} /><g className="blink"><Shapes of={ART.sides[r].blink} /></g>{noon && <><g className="squint"><Shapes of={ART.squint[r]} /></g><g className="hat"><Shapes of={ART.hats[r]} /></g></>}{r === 'pc' && <g className="steam"><Shapes of={ART.steam} /></g>}<Shapes of={ART.sides[r].front} />
            </svg>
          </div>
        ))}
        <svg className="layer fire-art" viewBox={`0 0 ${CAMP.w} ${CAMP.h}`} focusable="false">
          <g transform={move(PLACE.flame)}>{ART.flames.map((f, i) => <g key={i} className="flame"><Shapes of={f} /></g>)}</g>
          <g transform={move(PLACE.fireplace)}><Shapes of={ART.fireplace} /></g>
        </svg>
        {noon && <div className="roller"><svg viewBox="0 0 18 18" focusable="false"><Shapes of={ART.roller} /></svg></div>}
        {YULE && <div className="snow near" style={{ backgroundImage: flakes[1] }} />}
        {act ? <Packing role={who} back={act === 'build'} /> : <Chatter role={role} poke={poke} greet={greet} noon={noon} />}
      </div>
      {(['gm', 'pc'] as const).map((r) => {
        const on = role === r;
        return (
          <button key={r} type="button" className={`tent ${r} ${on ? 'open' : role ? 'away' : ''}`} aria-pressed={on} aria-expanded={on} aria-controls={controls} onClick={() => { if (on) setPoke(poke + 1); choose(r); }}>
            <span className="sr">{r.toUpperCase()}, {ROLES[r]}</span>
          </button>
        );
      })}
    </div>
  );
}
