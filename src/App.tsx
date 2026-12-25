import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { measure } from './app/room';
import { useRoute, go } from './app/route';
import { canUndo, clearProblem, undo, useStore } from './app/store';
import { ThemeContext, themeFor, styleOf } from './theme';
import './fonts.css';
import { GLOSSARY } from './rules/glossary';
import { BOOK } from './rules/source';
import { ExplainPanel, InspectLayer, openExplanation, setInspect, setWords, useInspect } from './ui/explain';
import { Btn, clearRolls, hush, MessageLine, RollBox, say, turnPage } from './ui/kit';
import { download } from './app/files';
import { Library } from './screens/Library';
import { NewHero } from './screens/NewHero';
import { Builder } from './screens/Builder';
import { Sheet } from './screens/Sheet';
import { NpcSheet } from './screens/NpcSheet';
import { NpcEdit, NewNpc } from './screens/NpcEdit';
import { SettingsScreen } from './screens/Settings';
import { Help } from './screens/Help';
import { ImportLink } from './screens/ImportLink';
import { Reference } from './screens/Reference';
import { Welcome } from './screens/Welcome';

setWords(GLOSSARY, BOOK);
const TITLES: Record<string, string> = { new: 'New character', 'new-npc': 'New NPC', settings: 'Settings', help: 'Help', reference: 'Quick reference', import: 'Shared character', welcome: 'Your name and role' };

export function App() {
  const route = useRoute();
  const entries = useStore((s) => s.entries), look = useStore((s) => s.settings), problem = useStore((s) => s.problem), profile = useStore((s) => s.profile);
  const inspect = useInspect();
  const main = useRef<HTMLElement>(null);
  const [page, id, part] = route;
  // The word on the "?" button goes away on a phone after the person moves down the page.
  const [moved, setMoved] = useState(false);
  useEffect(() => { const check = () => setMoved(window.scrollY > 140); check(); window.addEventListener('scroll', check, { passive: true }); return () => window.removeEventListener('scroll', check); }, []);
  // The first visit starts with the opening page. Settings and Help stay open for people who need larger text or instructions first.
  const greet = page === 'welcome' || (!profile && page !== 'settings' && page !== 'help');
  const entry = greet ? undefined : entries.find((e) => e.id === id);
  const { cls, sub, kind } = entry ? styleOf(entry) : { cls: 'app' };
  // Paper always gets the light colours, because dark ones use a lot of ink.
  const [printing, setPrinting] = useState(false);
  const theme = themeFor(cls, sub, printing ? { ...look, tone: 'light' } : look, kind);
  useEffect(() => {
    const start = () => flushSync(() => setPrinting(true)), end = () => setPrinting(false);
    window.addEventListener('beforeprint', start); window.addEventListener('afterprint', end);
    return () => { window.removeEventListener('beforeprint', start); window.removeEventListener('afterprint', end); };
  }, []);

  useLayoutEffect(() => {
    document.documentElement.style.setProperty('font-size', `${look.text}%`);
    document.documentElement.style.background = theme.pal.page;
    document.documentElement.classList.toggle('calm', look.calm); measure();
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.pal.page);
  }, [look.text, look.calm, theme]);
  // A new page starts at the top, closes old messages and tells a screen reader where it is.
  const place = greet ? 'welcome' : [page, id, page === 'npc' || page === 'reference' ? part : ''].join('/');
  const first = useRef(true);
  useEffect(() => {
    clearRolls(); openExplanation(null);
    if (first.current) { first.current = false; return; }
    turnPage();
    window.scrollTo(0, 0); main.current?.focus({ preventScroll: true });
  }, [place]);
  useEffect(() => { document.title = `${entry?.name || (greet ? (profile ? TITLES.welcome : 'Welcome') : TITLES[page] ?? 'All characters')} | Azeroth Character Sheets`; }, [entry?.name, page, greet, profile]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as Element).closest?.('input,textarea,select');
      if (e.key === '?' && !typing) { e.preventDefault(); setInspect(!inspect); }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [inspect]);

  const missing = <main className="page" ref={main} tabIndex={-1}><h1>This character is not on this device</h1><p>It may have been saved in another browser, or removed. Ask the owner for a file or a link.</p><Btn look="main" onClick={() => go('')}>Go to all characters</Btn></main>;
  const screen = () => {
    if (greet) return <Welcome />;
    switch (page) {
      case 'new': return <NewHero />;
      case 'new-npc': return <NewNpc />;
      case 'edit': return entry?.kind === 'hero' ? <Builder c={entry} step={part} /> : null;
      case 'hero': return entry?.kind === 'hero' ? <Sheet c={entry} tab={part} /> : null;
      case 'npc': return entry?.kind === 'npc' ? (part === 'edit' ? <NpcEdit n={entry} /> : <NpcSheet n={entry} />) : null;
      case 'settings': return <SettingsScreen />;
      case 'help': return <Help />;
      case 'reference': return <Reference topic={id} item={part} />;
      case 'import': return <ImportLink code={id ?? ''} />;
      default: return <Library />;
    }
  };
  const body = screen();
  const undoable = !!entry && canUndo(entry.id);
  return (
    <ThemeContext.Provider value={theme}>
    <div className={['app', `cls-${cls}`, `size-${look.size}`, `hand-${look.hand}`, look.calm ? 'calm' : '', look.contrast ? 'strong' : '', look.tone === 'dark' ? 'dusk' : '', look.tips ? '' : 'no-tips', greet ? 'at-camp' : '', cls === 'app' ? 'plain' : 'styled', inspect ? 'is-inspecting' : '', moved ? 'moved' : ''].join(' ')} style={theme.style as CSSProperties} data-style={sub ? `${cls}/${sub}` : cls}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>Skip to the page</a>
      <header className="topbar" data-tool>
        {!profile ? (greet ? <span /> : <Btn glyph="tent" onClick={() => go('')}>Camp</Btn>) : !page ? <Btn glyph="tent" onClick={() => go('welcome')}>Camp</Btn> : <Btn glyph="home" onClick={() => go('')}>Characters</Btn>}
        <div className="row tight">
          {entry && <Btn glyph="undo" disabled={!undoable} onClick={() => { if (undo(entry.id)) say('The last change is undone.'); }}>Undo</Btn>}
          {profile && <Btn glyph="book" onClick={() => go('reference')}>Look up</Btn>}
          <Btn glyph="settings" onClick={() => go('settings')}>Settings</Btn>
          <Btn glyph="help" onClick={() => go('help')}>Help</Btn>
        </div>
      </header>
      {inspect && <div className="inspect-bar" data-tool role="status"><p><b>Explanations are on.</b> Choose anything with a dotted outline to read what it means.</p><Btn look="main" onClick={() => setInspect(false)}>Turn off</Btn></div>}
      {problem && <div className="problem" data-tool role="alert"><p>{problem}</p><div className="row"><Btn look="main" onClick={() => download(entries)}>Save a backup file</Btn><Btn onClick={clearProblem}>Close</Btn></div></div>}
      {body ? <main className="page" id="main" ref={main} tabIndex={-1} key={place}>{body}</main> : missing}
      <div className="dock" data-tool>
        <div className="dock-info"><MessageLine /><RollBox /><ExplainPanel /></div>
        <div className="tools">
          {(!greet || inspect) && <button type="button" className="ask" aria-pressed={inspect} onClick={() => { hush(); setInspect(!inspect); }}><span className="ask-mark" aria-hidden="true">?</span><span className="ask-word">{inspect ? 'Stop explaining' : 'Explain'}</span></button>}
          {look.scroll && <div className="scrollers"><Btn glyph="up" aria-label="Move up the page" onClick={() => window.scrollBy({ top: -innerHeight * 0.7 })} /><Btn glyph="down" aria-label="Move down the page" onClick={() => window.scrollBy({ top: innerHeight * 0.7 })} /></div>}
        </div>
      </div>
      <InspectLayer />
    </div>
    </ThemeContext.Provider>
  );
}
