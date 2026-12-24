import { Fragment, useEffect, useRef, useState } from 'react';
import type { Profile } from '../app/store';
import { ART, CAMP, LINES, PACKING, PLACE } from './camp-art';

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

/** One speech bubble above a character. The bubble is only a joke for the eyes, so a screen reader does not read it. */
const Bubble = ({ who, text }: { who: Role; text: string }) => (
  <div className={`say ${who}`}><p key={text}>{text}</p><svg viewBox="0 0 7 5" focusable="false"><path fill="#6b5b73" d="M0 0h7v2h-1v1h-1v1h-1v1h-2v-2h-1v-1h-1z" /><path fill="#fffdf6" d="M1 0h5v1h-1v1h-1v1h-1v1h-1v-2h-1z" /></svg></div>
);
export const STILL = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
/**
 * The conversation at the fire. At first the two characters speak in turns. After a choice, only the character at the open tent speaks.
 * "poke" starts the next line at once. Without movement, the lines do not change.
 */
function Chatter({ role, poke }: { role: Role | ''; poke: number }) {
  const [now, setNow] = useState<Role | ''>(''), at = useRef({ gm: Math.floor(Math.random() * 8), pc: Math.floor(Math.random() * 8), last: 'gm' as Role, poke });
  const still = STILL();
  useEffect(() => {
    if (still) return;
    let timer = 0;
    const wait = (ms: number, then: () => void) => { timer = window.setTimeout(then, ms); };
    const speak = () => {
      const s = at.current, who: Role = role || (s.last === 'gm' ? 'pc' : 'gm');
      s.last = who; s[who] = (s[who] + 1) % LINES[who].length;
      setNow(who); wait(5200, () => { setNow(''); wait(500, speak); });
    };
    setNow(''); wait(at.current.poke !== poke ? 120 : 1000, speak); at.current.poke = poke;
    return () => window.clearTimeout(timer);
  }, [role, poke, still]);
  const list: Role[] = still ? (role ? [role] : ['gm', 'pc']) : now ? [now] : [];
  return <>{list.map((who) => <Bubble key={who} who={who} text={LINES[who][at.current[who]]} />)}</>;
}

/** How long it takes to pack up and set off, in milliseconds. The styles use the same times. */
export const PACK_TIME = 3400;
const sec = (n: number) => `${n}s`;
/** The character packs the camp: a cloud of dust, things that fly out of it, and a walk to the hills with a full pack. */
function Packing({ role }: { role: Role }) {
  const own = PACKING[role], side = (x: number, w: number) => (role === 'gm' ? x : CAMP.w - x - w), way = role === 'gm' ? 1 : -1;
  const { dust, hero, feet } = PACKING.at, { w } = PACKING.size;
  return (
    <svg className="layer kit pack" viewBox={`0 0 ${CAMP.w} ${CAMP.h}`} focusable="false">
      <g transform={move([side(hero[0], 40), hero[1]])}>
        <g className="hike" style={{ '--way': way } as React.CSSProperties}><g className="hop">
          {feet.map(([x, y], i) => <g key={i} transform={move([x, y])}><g className="foot"><Shapes of={own.foot} /></g></g>)}
          <g className="face"><Shapes of={own.ready} /></g><g className="back"><Shapes of={own.behind} /></g>
        </g></g>
      </g>
      <g transform={move([side(dust[0], w), dust[1]])}><g className="dust">{PACKING.dust.map((d, i) => <g key={i} className="flame"><Shapes of={d} /></g>)}</g></g>
      {PACKING.puffs.flatMap((p, k) => [0, 1, 2].map((i) => { const n = k * 3 + i; return <g key={n} transform={move([side(18 + n * 11, p.w), dust[1] + 24 + ((n * 17) % 34)])}><g className="puff" style={{ '--dx': (n - 2.5) * 9 * way } as React.CSSProperties}><Shapes of={p.shapes} /></g></g>; }))}
      {own.bits.map((b, i) => (
        <g key={i} transform={move([side(b.x, b.w), b.y])}>
          <g className={`bit ${b.soft ? 'soft' : ''}`} style={{ '--dx': b.dx * way, '--up': b.up, '--down': b.down, '--turn': `${b.turn * way}deg`, '--at': sec(b.at), '--time': sec(b.time) } as React.CSSProperties}>
            <g className="rise"><g className="turn"><rect width={b.w} height={b.h} fill="none" /><Shapes of={b.of} /></g></g>
          </g>
        </g>
      ))}
    </svg>
  );
}

/**
 * A camp in pixel art. The two tents are buttons. When somebody chooses a tent, the view moves closer to it: everything becomes larger,
 * the tent opens in the centre, and the other tent turns grey at the side. The picture is in layers, and far layers move less.
 * "full" is for the opening page. There the scene fills the screen, and "px" is the size of one drawn pixel. In the app, the camp is a small picture.
 */
export function Camp({ role, choose, controls, full, px, packing }: { role: Role | ''; choose: (r: Role) => void; controls?: string; full?: boolean; px?: number; packing?: boolean }) {
  const [poke, setPoke] = useState(0);
  return (
    <div className={`camp ${full ? 'full' : 'small'} ${role ? `near-${role}` : ''}`} style={px ? { '--px': `${px}px` } as React.CSSProperties : undefined}>
      <div className="view" aria-hidden="true">
        <Layer of={ART.stars} className="far stars" /><Layer of={ART.sun} className="far sun" />
        <div className="clouds">{SKY.map(([n, top, time, at], i) => { const c = ART.clouds[n]; return <svg key={i} className="cloud" viewBox={`0 0 ${c.w} ${c.h}`} focusable="false" style={{ '--w': c.w, '--at': at, '--time': `${time}s`, top: `${top}%` } as React.CSSProperties}><Shapes of={c.shapes} /></svg>; })}</div>
        <Layer of={ART.hills} className="hills" /><Layer of={ART.ground} className="land" /><Layer of={ART.earth} className="fire-art" />
        {(['gm', 'pc'] as const).map((r) => (
          <div key={r} className={`tent-art ${r} ${role === r ? 'open' : role ? 'away' : ''}`}>
            <Layer of={ART[r].shut} at={PLACE[r]} /><Layer of={ART[r].open} at={PLACE[r]} className="open-door" />
            <svg className="layer kit" viewBox={`0 0 ${CAMP.w} ${CAMP.h}`} focusable="false">
              <Shapes of={ART.sides[r].back} /><Shapes of={ART.sides[r].who} /><g className="blink"><Shapes of={ART.sides[r].blink} /></g>{r === 'pc' && <g className="steam"><Shapes of={ART.steam} /></g>}<Shapes of={ART.sides[r].front} />
            </svg>
          </div>
        ))}
        <svg className="layer fire-art" viewBox={`0 0 ${CAMP.w} ${CAMP.h}`} focusable="false">
          <g transform={move(PLACE.flame)}>{ART.flames.map((f, i) => <g key={i} className="flame"><Shapes of={f} /></g>)}</g>
          <g transform={move(PLACE.fireplace)}><Shapes of={ART.fireplace} /></g>
        </svg>
        {packing && role && <Packing role={role} />}
        {full && !packing && <Chatter role={role} poke={poke} />}
      </div>
      {(['gm', 'pc'] as const).map((r) => {
        const on = role === r;
        return (
          <button key={r} type="button" className={`tent ${r} ${on ? 'open' : role ? 'away' : ''}`} aria-pressed={on} aria-expanded={controls ? on : undefined} aria-controls={controls} onClick={() => { if (on) setPoke(poke + 1); choose(r); }}>
            <span className="sr">{r.toUpperCase()}, {ROLES[r]}</span>
          </button>
        );
      })}
    </div>
  );
}
