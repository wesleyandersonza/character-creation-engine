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

/**
 * A camp in pixel art. The two tents are buttons. When somebody chooses a tent, the view moves closer to it: everything becomes larger,
 * the tent opens in the centre, and the other tent turns grey at the side. The picture is in layers, and far layers move less.
 */
export function Camp({ role, choose, controls, first }: { role: Role | ''; choose: (r: Role) => void; controls?: (r: Role) => string; first?: React.Ref<HTMLButtonElement> }) {
  return (
    <div className={`camp ${role ? `near-${role}` : ''}`}>
      <div className="view" aria-hidden="true">
        <Layer of={ART.stars} className="stars" /><Layer of={ART.clouds} className="clouds" /><Layer of={ART.hills} className="hills" /><Layer of={ART.ground} className="land" /><Layer of={ART.earth} className="fire-art" />
        {(['gm', 'pc'] as const).map((r) => (
          <div key={r} className={`tent-art ${role === r ? 'open' : role ? 'away' : ''}`}>
            <Layer of={ART[r].shut} at={PLACE[r]} /><Layer of={ART[r].open} at={PLACE[r]} className="open-door" /><Layer of={r === 'gm' ? ART.gmKit : ART.pcKit} className="kit" />
          </div>
        ))}
        <svg className="layer fire-art" viewBox={`0 0 ${CAMP.w} ${CAMP.h}`} focusable="false">
          <g transform={move(PLACE.flame)}>{ART.flames.map((f, i) => <g key={i} className="flame"><Shapes of={f} /></g>)}</g>
          <g transform={move(PLACE.fireplace)}><Shapes of={ART.fireplace} /></g>
        </svg>
      </div>
      {(['gm', 'pc'] as const).map((r, i) => {
        const on = role === r;
        return (
          <button key={r} type="button" ref={i ? undefined : first} className={`tent ${r} ${on ? 'open' : role ? 'away' : ''}`} aria-pressed={on} aria-expanded={controls ? on : undefined} aria-controls={controls?.(r)} onClick={() => choose(r)}>
            {/* The short form and the full term are one text for a screen reader. The letters on the screen are only the picture of it. */}
            <span className="sr">{r.toUpperCase()}, {ROLES[r]}</span>
            <span className="role-name" aria-hidden="true">{PARTS[r].map(([a, b], k) => <Fragment key={a}>{k ? ' ' : ''}<span className="word"><span>{a}</span><span className="rest"><span>{b}</span></span></span></Fragment>)}</span>
          </button>
        );
      })}
    </div>
  );
}
