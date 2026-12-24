import { Fragment } from 'react';
import type { Profile } from '../app/store';
import { ART, CAMP, PLACE } from './camp-art';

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

/**
 * A camp in pixel art. The two tents are buttons. When somebody chooses a tent, the view moves closer to it: everything becomes larger,
 * the tent opens in the centre, and the other tent turns grey at the side. The picture is in layers, and far layers move less.
 * "full" is for the opening page. There the scene fills the screen, and the flags are the only names. "px" is the size of one drawn pixel.
 */
export function Camp({ role, choose, controls, full, px }: { role: Role | ''; choose: (r: Role) => void; controls?: string; full?: boolean; px?: number }) {
  return (
    <div className={`camp ${full ? 'full' : ''} ${role ? `near-${role}` : ''}`} style={px ? { '--px': `${px}px` } as React.CSSProperties : undefined}>
      <div className="view" aria-hidden="true">
        <Layer of={ART.stars} className="far stars" /><Layer of={ART.sun} className="far sun" />
        <div className="clouds">{SKY.map(([n, top, time, at], i) => { const c = ART.clouds[n]; return <svg key={i} className="cloud" viewBox={`0 0 ${c.w} ${c.h}`} focusable="false" style={{ '--w': c.w, '--at': at, '--time': `${time}s`, top: `${top}%` } as React.CSSProperties}><Shapes of={c.shapes} /></svg>; })}</div>
        <Layer of={ART.hills} className="hills" /><Layer of={ART.ground} className="land" /><Layer of={ART.earth} className="fire-art" />
        {(['gm', 'pc'] as const).map((r) => (
          <div key={r} className={`tent-art ${r} ${role === r ? 'open' : role ? 'away' : ''}`}>
            <Layer of={ART[r].shut} at={PLACE[r]} /><Layer of={ART[r].open} at={PLACE[r]} className="open-door" /><Layer of={r === 'gm' ? ART.gmKit : ART.pcKit} className="kit" />
          </div>
        ))}
        <svg className="layer fire-art" viewBox={`0 0 ${CAMP.w} ${CAMP.h}`} focusable="false">
          <g transform={move(PLACE.flame)}>{ART.flames.map((f, i) => <g key={i} className="flame"><Shapes of={f} /></g>)}</g>
          <g transform={move(PLACE.fireplace)}><Shapes of={ART.fireplace} /></g>
        </svg>
      </div>
      {(['gm', 'pc'] as const).map((r) => {
        const on = role === r;
        return (
          <button key={r} type="button" className={`tent ${r} ${on ? 'open' : role ? 'away' : ''}`} aria-pressed={on} aria-expanded={controls ? on : undefined} aria-controls={controls} onClick={() => choose(r)}>
            {full ? <span className="sr">{r.toUpperCase()}, {ROLES[r]}</span> : <RoleName r={r} />}
          </button>
        );
      })}
    </div>
  );
}
