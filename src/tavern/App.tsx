import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { measure, textSize } from '../app/room';
import { go, useRoute } from '../app/route';
import { Btn, hush, MessageLine, say, turnPage } from '../ui/controls';
import { ExplainPanel, InspectLayer, openExplanation, setInspect, setWords, useInspect } from '../ui/explain';
import { BOOK } from './basics';
import { floorName } from './bits';
import { saveFile } from './files';
import { CellarList, cellarSpots, Frame, frameOf } from './Cellar';
import { CATS, getEntry } from './codex';
import { CodexEntry, CodexHome, CodexList, Ponder } from './CodexPages';
import { Board } from './NoticeBoard';
import { Arrive, arriveSpots, Bar, Make } from './make';
import { Close, Leaving, Sheet } from './hero';
import { Edit, LevelUp } from './grow';
import { HelpPage, SettingsPage } from './more';
import { Book, Floor, NewFloor, roomSpots, Stairs, Street } from './places';
import { SEATS } from './art/room';
import { useChatter } from './Chatter';
import { CodexScene, RoomScene, signStyle, still, seating, type Focus, type SpotNear } from './Scene';
import { Tour } from './Tour';
import { STEPS } from './steps';
import { floorOf, GROUND, heroesOn, lookOf, setTour, titleOf, undo, useTavern } from './store';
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
  const hero = s.heroes.find((h) => h.id === (page === 'sheet' || page === 'edit' || page === 'up' ? id : page === 'floor' ? extra : page === 'cellar' ? part : '')), below = page === 'cellar' && (!id || id === 'fallen' || id === 'legend' || ((id === 'hero' || id === 'new') && !!hero?.fate));
  if (page === 'floor' && known) floor = id; if (page === 'cellar') floor = GROUND;
  if ((page === 'sheet' || page === 'edit' || page === 'up') && hero) floor = floorOf(s, hero);
  if (floor !== GROUND && !s.campaigns.some((c) => c.id === floor)) floor = GROUND;

  // The crystal ball thinks for a moment before it answers.
  const [busy, setBusy] = useState(false); useLayoutEffect(() => { if (page !== 'codex' || id !== 'ponder' || !part || still()) return setBusy(false); setBusy(true); const t = setTimeout(() => setBusy(false), 1100); return () => { clearTimeout(t); setBusy(false); }; }, [page, id, part]);
  const screen = (): [string, React.ReactNode] | null => {
    switch (page) {
      case '': return ['Welcome', <Street />];
      case 'cellar': return !below ? null : !id ? ['The cellar', <div className="board-sign middle"><h1>The cellar</h1></div>] : id === 'fallen' || id === 'legend' ? ['The cellar', <CellarList end={id} />] : [titleOf(hero!), <Frame h={hero!} />];
      case 'stairs': return ['The staircase', <Stairs from={floor} />];
      case 'codex': { if (!id) return ['The codex', <CodexHome />]; if (id === 'ponder') return ['Ponder', <Ponder q={part} busy={busy} />]; const c = CATS.find((q) => q.id === id), e = part ? getEntry(`${id}/${part}`) : undefined; return !c || (part && !e) ? null : e ? [e.name, <CodexEntry e={e} />] : [c.name, <CodexList cat={id} />]; }
      case 'settings': return ['Settings', <SettingsPage />];
      case 'help': return ['Help', <HelpPage />];
      case 'new': return id === 'game' || id === 'story' || id === 'guess' ? ['New character', <Make way={id} step={part} />] : null;
      case 'sheet': return hero ? [titleOf(hero), <Sheet h={hero} part={part} tab={extra} />] : null;
      case 'edit': return hero ? [`Change ${hero.name}`, <Edit h={hero} step={part} />] : null;
      case 'up': return hero ? [`Level up: ${hero.name}`, <LevelUp h={hero} />] : null;
      case 'floor':
        if (!known) return null;
        if (!part) return [floorName(id, s.campaigns), <Floor id={id} />];
        if (part === 'bar') return ['At the bar', <Bar floor={id} />]; if (part === 'book') return ['The guest book', <Book floor={id} />]; if (part === 'board') return ['Notice board', <Board floor={id} tab={extra} key={id} />]; if (part === 'new') return ['Build a new floor', <NewFloor from={id} />];
        if (hero?.fate) return [titleOf(hero), <Frame h={hero} />];
        if (hero && part === 'leave') return [titleOf(hero), <Leaving h={hero} />];
        return hero && part === 'hero' ? [titleOf(hero), <Close h={hero} floor={id} />] : hero && part === 'arrive' ? [titleOf(hero), <Arrive h={hero} floor={id} />] : null;
      default: return null;
    }
  };
  const [title, body] = screen() ?? ['Not here', <><h1>Nobody is here</h1><p className="lead">This character or campaign is not on this device. It may have been removed, or saved in another browser.</p><Btn look="main" onClick={() => go(`floor/${floor}`, true)}>Go into the tavern</Btn></>];

  // The picture of the room stays while the person goes from the tables to the bar or to a character. So its view can move there.
  const d = s.draft, close: Record<string, SpotNear> = { book: 'book', new: 'up' };
  const focus: Focus | null = below ? { at: 'floor', near: !id ? undefined : id === 'fallen' ? { id, box: { x: 20, y: 60, w: 180, h: 60 } } : id === 'legend' ? { id, box: { x: 284, y: 60, w: 180, h: 60 } } : frameOf(s.heroes, hero!) } : page === 'floor' && known ? (!part ? { at: 'floor' } : part === 'bar' || part === 'board' ? null : close[part] ? { at: 'floor', near: close[part] } : hero && part === 'hero' ? null : hero && part === 'leave' ? { at: 'hero', id: extra } : hero && (part === 'arrive') ? { at: part, id: extra } : null)
    : page === 'new' && id !== 'story' && part === 'finish' && d?.way === id && (part === 'finish' || !STEPS.some((q) => q.id === part)) ? { at: 'draft', h: d.race && d.cls && part === 'finish' ? { id: d.id, race: d.race, cls: d.cls } : null } : null;

  /** In the open room, the barkeep and the guests talk. */
  const folk = useMemo(() => (page === 'floor' && known && !part ? seating(heroesOn(s, id), id).map(({ h }) => ({ id: h.id, name: h.name })) : []), [page, known, part, id, s.heroes]), said = useChatter(page === 'floor' && known && !part && !s.tour, lookOf(s, floor).who, folk);
  /** The scenes from close by have their own picture. */
  const table = known && page === 'floor' && (part === 'bar' || (part === 'hero' && !!hero && !hero.fate)) || (page === 'new' && id === 'guess' && d?.way === 'guess' && part !== 'finish' && !STEPS.some((q) => q.id === part)), pins = page === 'floor' && known && part === 'board';
  const tale = page === 'new' && id === 'game' && d?.way === 'game' && part !== 'finish' && !STEPS.some((q) => q.id === part) ? (part === 'result' ? 'result' : 'scene') : '';
  // The whole tavern is one picture that fills the screen. Only the story, the changes and the sheet are plain pages.
  const wide = page === '' || page === 'codex' || !!focus || !!tale || table || pins, tour = s.tour && page === 'floor' && known, seat = tour && !part ? seating(heroesOn(s, id), id)[0] : undefined, who = lookOf(s, floor).who;
  const spots = useMemo(() => (below ? (id ? [] : cellarSpots(s.heroes)) : page !== 'floor' || !known ? [] : !part ? roomSpots(s, id, who, tour ? seat?.h.id ?? 'keep' : '') : part === 'arrive' && hero ? arriveSpots(hero) : []), [page, below, known, id, part, hero, s.heroes, s.campaigns, who, tour, seat?.h.id]);
  const guide = !tour ? null : !part ? { target: '[data-tour=spot]', text: seat ? `${seat.h.name} sits at the table now. Every character gets a chair. Choose ${seat.h.name}.` : 'This is the barkeep. The barkeep makes new characters with you. Choose the barkeep.' } : part === 'bar' ? { target: '[data-tour=ways]', text: 'There are three ways to make a character: the dice, the book and the cards. Choose one to see what it is.' } : part === 'arrive' ? { target: '[data-tour=rest]', text: 'Your character is ready. Choose Rest to find a chair.' } : part === 'hero' ? { target: '[data-tour=ways]', text: 'Choose the map to go on an adventure and open the character sheet.' } : null;
  useEffect(() => { if (page === 'sheet') setTour(false); }, [page]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('font-size', textSize(look.text)); root.classList.toggle('calm', look.calm); root.classList.toggle('dusk', look.tone === 'dark'); root.classList.toggle('strong', look.contrast); measure();
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--page').trim());
  }, [look]);
  // A new page starts at the top, closes old messages and tells a screen reader where it is. The parts of one sheet, and the floors of one character, count as one page.
  const place = page === 'sheet' ? `sheet/${id}` : page === 'floor' && extra ? part === 'board' ? 'board' : `${part}/${extra}` : [page, id, part].join('/'), first = useRef(true);
  useEffect(() => {
    openExplanation(null);
    if (first.current) { first.current = false; return; }
    turnPage(); window.scrollTo(0, 0); main.current?.focus({ preventScroll: true });
  }, [place]);
  useEffect(() => { document.title = `${title} | ${NAME}`; }, [title]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === '?' && page !== '' && !(e.target as Element).closest?.('input,textarea,select')) { e.preventDefault(); setInspect(!inspect); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [inspect, page]);

  return (
    <div className={['app', `size-${look.size}`, `hand-${look.hand}`, look.calm ? 'calm' : '', inspect ? 'is-inspecting' : '', wide ? 'wide-picture' : '', (page === 'floor' && !part) || (below && !id) ? 'whole-room' : '', page === 'codex' ? 'codex' : '', tale === 'result' ? 'telling' : tale ? 'in-tale' : '', table ? 'close-up' : '', pins ? 'pins-page' : '', moved ? 'moved' : ''].join(' ')} style={wide ? signStyle(page === '' ? 'tavern' : lookOf(s, floor).decor) : undefined}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>Skip to the page</a>
      {page !== '' && <header className="topbar" data-tool>
        <div className="row tight"><button type="button" className="btn ask" aria-label="Explain" aria-expanded={inspect} onClick={() => { hush(); setInspect(!inspect); }}><span aria-hidden="true">?</span></button>{!(page === 'floor' && !part) && <Btn glyph="home" onClick={() => go(`floor/${floor}`)}>To the room</Btn>}</div>
        {/* In the room, the hourglass and the clockwork on the bookcase do this. */}
        {page !== 'codex' && !(page === 'floor' && !part) && <div className="row tight">{page !== 'new' && <Btn glyph="undo" disabled={!s.past.length} onClick={() => { if (undo()) say('The last change is undone.'); }}>Undo</Btn>}{page !== 'settings' && <Btn glyph="settings" onClick={() => go('settings')}>Settings</Btn>}</div>}
        {inspect && <section className="ask-box" aria-label="Explanations"><p role="status"><b>What do you want to know?</b> Choose anything with a dotted outline, and I will explain it.</p><div className="row tight"><Btn onClick={() => { setInspect(false); go('help'); }}>Help</Btn>{page !== 'codex' && <Btn onClick={() => { setInspect(false); go('codex'); }}>Codex</Btn>}<Btn look="main" onClick={() => setInspect(false)}>Close</Btn></div></section>}
      </header>}
      {s.problem && <div className="problem" data-tool role="alert"><p>This device could not save your last change. Its storage may be full or switched off. Save a file now, so that nothing is lost.</p><Btn look="main" onClick={() => saveFile(s.heroes, 'tavern')}>Save everything as a file</Btn></div>}
      {focus && <RoomScene said={said} key={below ? 'cellar' : floor} floor={floor} focus={focus} spots={spots} aim={below ? 107 : seat ? SEATS[seat.seat].x : undefined} cellar={below ? { fresh: id === 'new' ? part : undefined } : undefined} />}
      {page === 'codex' && <CodexScene floor={floor} turn={`${id}/${part}`} busy={busy} />}
      {guide && <Tour target={guide.target} text={guide.text} />}
      <main className="page" id="main" ref={main} tabIndex={-1} key={place}>{body}</main>
      <div className="dock" data-tool>
        <div className="dock-info"><MessageLine /><ExplainPanel /></div>
      </div>
      <InspectLayer />
    </div>
  );
}
