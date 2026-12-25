import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { measure } from '../app/room';
import { go, useRoute } from '../app/route';
import { Btn, hush, MessageLine, say, turnPage } from '../ui/controls';
import { ExplainPanel, InspectLayer, openExplanation, setInspect, setWords, useInspect } from '../ui/explain';
import { BOOK } from './basics';
import { floorName } from './bits';
import { Arrive, Bar, Make } from './make';
import { Close, Edit, saveFile, Sheet } from './hero';
import { HelpPage, SettingsPage } from './more';
import { Floor, Stairs, Street } from './places';
import { RoomScene, type Focus } from './Scene';
import { STEPS } from './steps';
import { floorOf, GROUND, titleOf, undo, useTavern } from './store';
import { WORDS } from './words';

setWords(WORDS, BOOK);
const NAME = 'Character Creation Engine';
/** The floor that the person visited last. The staircase and the button at the top use it. */
let floor = GROUND;

export function App() {
  const [page = '', id = '', part = '', extra = ''] = useRoute();
  const s = useTavern((q) => q), look = s.settings, inspect = useInspect(), main = useRef<HTMLElement>(null);
  const [moved, setMoved] = useState(false);
  useEffect(() => { const check = () => setMoved(window.scrollY > 140); check(); window.addEventListener('scroll', check, { passive: true }); return () => window.removeEventListener('scroll', check); }, []);

  const known = id === GROUND || s.campaigns.some((c) => c.id === id);
  const hero = s.heroes.find((h) => h.id === (page === 'sheet' || page === 'edit' ? id : page === 'floor' ? extra : ''));
  if (page === 'floor' && known) floor = id;
  if ((page === 'sheet' || page === 'edit') && hero) floor = floorOf(s, hero);
  if (floor !== GROUND && !s.campaigns.some((c) => c.id === floor)) floor = GROUND;

  const screen = (): [string, React.ReactNode] | null => {
    switch (page) {
      case '': return ['Welcome', <Street />];
      case 'stairs': return ['The staircase', <Stairs from={floor} />];
      case 'settings': return ['Settings', <SettingsPage />];
      case 'help': return ['Help', <HelpPage />];
      case 'new': return id === 'game' || id === 'story' || id === 'guess' ? ['New character', <Make way={id} step={part} />] : null;
      case 'sheet': return hero ? [titleOf(hero), <Sheet h={hero} part={part} />] : null;
      case 'edit': return hero ? [`Change ${hero.name}`, <Edit h={hero} step={part} />] : null;
      case 'floor':
        if (!known) return null;
        if (!part) return [floorName(id, s.campaigns), <Floor id={id} />];
        if (part === 'bar') return ['At the bar', <Bar floor={id} />];
        return hero && part === 'hero' ? [titleOf(hero), <Close h={hero} floor={id} />] : hero && part === 'arrive' ? [titleOf(hero), <Arrive h={hero} floor={id} />] : null;
      default: return null;
    }
  };
  const [title, body] = screen() ?? ['Not here', <><h1>Nobody is here</h1><p className="lead">This character or campaign is not on this device. It may have been removed, or saved in another browser.</p><Btn look="main" onClick={() => go(`floor/${floor}`, true)}>Go into the tavern</Btn></>];

  // The picture of the room stays while the person goes from the tables to the bar or to a character. So its view can move there.
  const d = s.draft, focus: Focus | null = page === 'floor' && known ? (!part ? { at: 'floor' } : part === 'bar' ? { at: 'bar' } : hero && (part === 'hero' || part === 'arrive') ? { at: part, id: extra } : null)
    : page === 'new' && d?.way === id && (part === 'finish' || !STEPS.some((q) => q.id === part)) ? { at: 'draft', h: d.race && d.cls && part === 'finish' ? { id: d.id, race: d.race, cls: d.cls } : null } : null;

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('font-size', `${look.text}%`); root.classList.toggle('calm', look.calm); root.classList.toggle('dusk', look.tone === 'dark'); root.classList.toggle('strong', look.contrast); measure();
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--page').trim());
  }, [look]);
  // A new page starts at the top, closes old messages and tells a screen reader where it is. The parts of one sheet, and the floors of one character, count as one page.
  const place = page === 'sheet' ? `sheet/${id}` : page === 'floor' && extra ? `${part}/${extra}` : [page, id, part].join('/'), first = useRef(true);
  useEffect(() => {
    openExplanation(null);
    if (first.current) { first.current = false; return; }
    turnPage(); window.scrollTo(0, 0); main.current?.focus({ preventScroll: true });
  }, [place]);
  useEffect(() => { document.title = `${title} | ${NAME}`; }, [title]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === '?' && !(e.target as Element).closest?.('input,textarea,select')) { e.preventDefault(); setInspect(!inspect); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [inspect]);

  return (
    <div className={['app', `size-${look.size}`, `hand-${look.hand}`, look.calm ? 'calm' : '', inspect ? 'is-inspecting' : '', moved ? 'moved' : ''].join(' ')}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>Skip to the page</a>
      <header className="topbar" data-tool>
        <div className="row tight">{page === 'floor' && !part ? <span className="here">{id === GROUND ? 'You are on the ground floor' : 'You are upstairs'}</span> : page !== '' && <Btn glyph="home" onClick={() => go(`floor/${floor}`)}>To the tables</Btn>}</div>
        <div className="row tight">
          {page !== '' && page !== 'new' && <Btn glyph="undo" disabled={!s.past.length} onClick={() => { if (undo()) say('The last change is undone.'); }}>Undo</Btn>}
          <Btn glyph="settings" onClick={() => go('settings')}>Settings</Btn><Btn glyph="help" onClick={() => go('help')}>Help</Btn>
        </div>
      </header>
      {inspect && <div className="inspect-bar" data-tool role="status"><p><b>Explanations are on.</b> Choose anything with a dotted outline to read what it means.</p><Btn look="main" onClick={() => setInspect(false)}>Turn off</Btn></div>}
      {s.problem && <div className="problem" data-tool role="alert"><p>This device could not save your last change. Its storage may be full or switched off. Save a file now, so that nothing is lost.</p><Btn look="main" onClick={() => saveFile(s.heroes, 'tavern')}>Save everything as a file</Btn></div>}
      {focus && <RoomScene key={floor} floor={floor} focus={focus} />}
      <main className="page" id="main" ref={main} tabIndex={-1} key={place}>{body}</main>
      <div className="dock" data-tool>
        <div className="dock-info"><MessageLine /><ExplainPanel /></div>
        <div className="tools"><button type="button" className="ask" aria-pressed={inspect} onClick={() => { hush(); setInspect(!inspect); }}><span className="ask-mark" aria-hidden="true">?</span><span className="ask-word">{inspect ? 'Stop explaining' : 'Explain'}</span></button></div>
      </div>
      <InspectLayer />
    </div>
  );
}
