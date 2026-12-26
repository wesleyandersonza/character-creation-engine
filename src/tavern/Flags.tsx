/** The flags at the top right. They lead to the main page, the tavern and the codex, and one of them explains things. */
import type { CSSProperties } from 'react';
import { go } from '../app/route';
import { Btn, hush, say } from '../ui/controls';
import { setInspect, useInspect } from '../ui/explain';
import type { DecorId } from './art/decor';
import { flag, type FlagId } from './art/flags';
import { undo, useTavern } from './store';

/** One HTML file has no main page above it. */
const ALONE = import.meta.env.MODE.endsWith('single');
export function Flags({ page, room, open, floor, decor }: { page: string; /** The person is in the open room. */ room: boolean; /** The person is in the open cellar, where the name of the place needs the room on a phone. */ open: boolean; floor: string; decor: DecorId }) {
  const inspect = useInspect(), past = useTavern((s) => s.past.length);
  const one = (id: FlagId, word: string, press: () => void, more: Record<string, unknown> = {}) => <button key={id} type="button" className="flag" style={{ '--flag': flag(id, decor) } as CSSProperties} onClick={press} {...more}><span>{word}</span></button>;
  const here = (on: boolean) => (on ? { 'aria-current': 'page' } : {});
  return (
    <header className="topbar" data-tool>
      <nav className="flags" aria-label="Main places">
        {/* In the room, the hourglass and the clockwork on the bookcase do this. */}
        {!room && !open && page !== 'codex' && page !== 'new' && one('undo', 'Undo', () => { if (undo()) say('The last change is undone.'); }, { disabled: !past })}
        {!room && !open && page !== 'codex' && one('settings', 'Settings', () => go('settings'), here(page === 'settings'))}
        {!ALONE && one('home', 'Home', () => { location.href = '../'; }, { 'aria-label': 'Home: choose another version' })}
        {one('tavern', 'Tavern', () => go(`floor/${floor}`), here(room))}
        {one('codex', 'Codex', () => go('codex'), here(page === 'codex'))}
        {one('inspect', 'Inspect', () => { hush(); setInspect(!inspect); }, { 'aria-expanded': inspect })}
      </nav>
      {inspect && <section className="ask-box" aria-label="Explanations"><p role="status"><b>What do you want to know?</b> Choose anything with a dotted outline, and I will explain it.</p><div className="row tight"><Btn onClick={() => { setInspect(false); go('help'); }}>Help</Btn><Btn look="main" onClick={() => setInspect(false)}>Close</Btn></div></section>}
    </header>
  );
}
