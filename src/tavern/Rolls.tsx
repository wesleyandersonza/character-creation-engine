/** The dice of a spell or an ability, one line for each roll. It uses only spans, so that it can also stand inside a button. */
import type { Line } from './rules/dice';
export const Rolls = ({ list }: { list: Line[] }) => (list.length ? <span className="rolls">{list.map(([k, t]) => <span key={k}><b>{k}:</b> {t}.</span>)}</span> : null);
