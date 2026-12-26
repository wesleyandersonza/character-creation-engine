/** The frame of the simple edition: the line at the top, and the page below it. */
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { measure, textSize } from '../../app/room';
import { go, useRoute } from '../../app/route';
import { Btn, hush, MessageLine, turnPage } from '../../ui/controls';
import { ExplainPanel, InspectLayer, openExplanation, setInspect, setWords, useInspect } from '../../ui/explain';
import { BOOK } from '../../tavern/basics';
import { saveFile } from '../../tavern/files';
import { Edit, LevelUp } from '../../tavern/grow';
import { titleOf, useTavern } from '../../tavern/store';
import { WORDS } from '../../tavern/words';
import { Home } from './Home';
import { Maker } from './Maker';
import { Questions } from './Questions';
import { SettingsPage } from './Settings';
import { SheetPage } from './SheetPage';

setWords({ ...WORDS, campaign: { title: 'Campaign', what: 'A campaign is one long story that a group plays over many evenings.' }, backup: { title: 'Backup character', what: 'A backup character is ready to join the campaign if your main character dies or leaves the story.' }, multi: { ...WORDS.multi, how: 'You can turn it on in the settings.' } }, BOOK);
const NAME = 'Character Sheet';

export function App() {
  const [page = '', id = '', part = ''] = useRoute(), s = useTavern((q) => q), look = s.settings, inspect = useInspect(), main = useRef<HTMLElement>(null), hero = s.heroes.find((h) => h.id === id);
  const screen = (): [string, ReactNode] | null => {
    switch (page) {
      case '': return ['Your characters', <Home />];
      case 'new': return ['New character', <Maker step={id} />];
      case 'questions': return ['Find your character', <Questions step={id} />];
      case 'sheet': return hero ? [titleOf(hero), <SheetPage h={hero} key={hero.id} />] : null;
      case 'edit': return hero ? [`Change ${hero.name}`, <Edit h={hero} step={part} />] : null;
      case 'up': return hero ? [`Level up: ${hero.name}`, <LevelUp h={hero} />] : null;
      case 'settings': return ['Settings', <SettingsPage />];
      default: return null;
    }
  };
  const [title, body] = screen() ?? ['Not here', <><h1>This page is empty</h1><p className="lead">This character is not on this device. It may have been removed, or saved in another browser.</p><Btn look="main" onClick={() => go('', true)}>Show my characters</Btn></>];

  useLayoutEffect(() => { const root = document.documentElement; root.style.setProperty('font-size', textSize(look.text)); root.classList.toggle('calm', look.calm); root.classList.toggle('strong', look.contrast); measure(); }, [look]);
  // A new page starts at the top, closes old messages and tells a screen reader where it is.
  const place = [page, id, part].join('/'), first = useRef(true);
  useEffect(() => { openExplanation(null); if (first.current) { first.current = false; return; } turnPage(); window.scrollTo(0, 0); main.current?.focus({ preventScroll: true }); }, [place]);
  useEffect(() => { document.title = `${title} | ${NAME}`; }, [title]);
  const link = (to: string, text: string) => <a href={`#/${to}`} className="btn quiet" aria-current={page === to ? 'page' : undefined}>{text}</a>;
  return (
    <div className={['app', `size-${look.size}`, `hand-${look.hand}`, look.calm ? 'calm' : '', inspect ? 'is-inspecting' : ''].join(' ')}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>Skip to the page</a>
      <header className="topbar" data-tool>
        <a href="#/" className="brand">{NAME}</a>
        <nav className="row tight" aria-label="Main">{link('', 'Characters')}{link('new', 'New character')}{link('settings', 'Settings')}<button type="button" className="btn ask" aria-label="Explain" aria-pressed={inspect} onClick={() => { hush(); setInspect(!inspect); }}><span aria-hidden="true">?</span></button></nav>
        {inspect && <p className="ask-line" role="status"><b>Choose anything with a dotted outline</b> to read what it means. Choose the question mark again to close this.</p>}
      </header>
      {s.problem && <div className="problem" data-tool role="alert"><p>This device could not save your last change. Its storage may be full or switched off. Save a file now, so that nothing is lost.</p><Btn look="main" onClick={() => saveFile(s.heroes, 'characters')}>Save everything as a file</Btn></div>}
      <main className="page" id="main" ref={main} tabIndex={-1} key={place}>{body}</main>
      <div className="dock" data-tool><div className="dock-info"><MessageLine /><ExplainPanel /></div></div>
      <InspectLayer />
    </div>
  );
}
