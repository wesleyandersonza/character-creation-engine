import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { setProfile, useStore, type Profile } from '../app/store';
import { go, softly } from '../app/route';
import { ThemeContext, themeFor } from '../theme';
import { BUILD_TIME, Camp, home, PACK_TIME, RoleName, ROLES, STILL } from '../ui/camp';
import { OPENING } from '../ui/camp-art';
import { Frame } from '../ui/frame';

type Role = Profile['role'];
/** What each role does, in one short paragraph. The colours come from a class style. */
const ABOUT: Record<Role, { style: [string, string]; text: string }> = {
  gm: { style: ['mage', 'arcane'], text: 'You tell the story and play everyone that the heroes meet.' },
  pc: { style: ['druid', 'balance'], text: 'You create one hero and decide what your hero does.' },
};
/** The size of one drawn pixel, so that the camp fits on the screen and the scenery is wide enough for it. */
function pixelSize() {
  const w = document.documentElement.clientWidth, h = window.innerHeight, sharp = Math.min(4, Math.max(1, window.devicePixelRatio || 1));
  return Math.max(Math.floor(Math.min(w / 176, Math.max(2, (h - 380) / 110)) * sharp) / sharp, w / 430);
}

/** The scroll in the sky. It opens, the title appears, and a quill writes the first line of the story. It closes when somebody chooses a tent. */
const Scroll = ({ gone }: { gone: boolean }) => (
  <div className={`heading ${gone ? 'gone' : ''}`} aria-hidden="true"><div className="scroll">
    <div className="parchment"><p className="title">{OPENING.title.map((t) => <span key={t} data-t={t}>{t}</span>)}</p><p className="hand"><span className="ink">{OPENING.text}</span><svg className="quill" viewBox="0 0 24 30" focusable="false"><path d="M2 29L6 17C7 9 13 3 22 1C23 9 19 16 12 20L7 20Z" fill="#fffdf6" stroke="#6b5b73" strokeWidth="1.6" strokeLinejoin="round" /><path d="M2 29C5 20 10 12 18 5" fill="none" stroke="#a98567" strokeWidth="1.5" strokeLinecap="round" /></svg></p></div>
    <i className="rod" /><i className="rod right" />
  </div></div>
);
/** A person who presses nothing for this long sees the high noon scene. It lasts for NOON_TIME, and it can come again after a longer wait. */
const WAIT = 40_000, WAIT_AGAIN = 120_000, NOON_TIME = 13_000;

/**
 * The first screen. It shows only the two tents. After a choice, it says what the role does and asks for the person's real name.
 * When a person comes back, their character walks to the empty place at the fire and builds the camp again.
 */
export function Welcome() {
  const old = useStore((s) => s.profile), look = useStore((s) => s.settings);
  const [name, setName] = useState(old?.name ?? ''), [role, setRole] = useState<Role | ''>('');
  const [missing, setMissing] = useState(false), [px, setPx] = useState(pixelSize);
  const input = useRef<HTMLInputElement>(null), panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const fit = () => setPx(pixelSize()); fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit); }, []);
  const [act, setAct] = useState<'pack' | 'build' | undefined>(() => (old && !home.built && !STILL() ? 'build' : undefined)), left = useRef(false);
  const leave = () => {
    if (left.current || !role) return;
    left.current = true; home.built = false;
    const next = { name: name.trim(), role };
    if (/^#\/?welcome/.test(location.hash)) { setProfile(next); go('', true); } else softly(() => setProfile(next));
  };
  // The character packs the camp and walks away, or comes back and builds it. Any key or a tap goes to the end at once.
  useEffect(() => {
    if (act !== 'pack') home.built = true;
    if (!act) return;
    const end = () => { if (act === 'pack') leave(); else setAct(undefined); }, key = (e: KeyboardEvent) => { if (!e.repeat) end(); };
    const timer = window.setTimeout(end, act === 'pack' ? PACK_TIME : BUILD_TIME);
    window.addEventListener('keydown', key); window.addEventListener('pointerdown', end);
    return () => { window.clearTimeout(timer); window.removeEventListener('keydown', key); window.removeEventListener('pointerdown', end); };
  }, [act]);
  const done = () => {
    if (!role || act) return;
    if (!name.trim()) { setMissing(true); input.current?.focus(); return; }
    if (STILL()) return leave();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setAct('pack');
  };
  const [noon, setNoon] = useState(false);
  useEffect(() => {
    if (role || act || STILL()) return;
    let timer = 0;
    const plan = (ms: number) => { window.clearTimeout(timer); timer = window.setTimeout(() => { if (document.hidden) { plan(WAIT); return; } setNoon(true); timer = window.setTimeout(() => { setNoon(false); plan(WAIT_AGAIN); }, NOON_TIME); }, ms); };
    const press = () => { setNoon(false); plan(WAIT); };
    plan(WAIT); window.addEventListener('keydown', press); window.addEventListener('pointerdown', press);
    return () => { window.clearTimeout(timer); setNoon(false); window.removeEventListener('keydown', press); window.removeEventListener('pointerdown', press); };
  }, [role, act]);
  const choose = (r: Role) => {
    setRole(r); setMissing(false);
    // On a small screen the panel can open below the edge, so the page follows it when the movement has ended.
    const still = STILL();
    setTimeout(() => panel.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }), still ? 50 : 850);
  };
  const theme = role ? themeFor(...ABOUT[role].style, look) : null;
  return (
    <form className={`stage ${role ? 'chosen' : ''} ${old && !act ? 'known' : ''} ${act === 'pack' ? 'packing' : act ? 'building' : ''} ${noon ? 'noon' : ''}`} style={{ '--px': `${px}px` } as CSSProperties} onSubmit={(e) => { e.preventDefault(); done(); }} noValidate>
      <h1 className="sr">{OPENING.title.join(' ')}</h1>
      <p className="sr">{OPENING.text} Choose the tent of the Game Master or the tent of the Player Character.</p>
      <Camp px={px} role={role} choose={choose} controls="choice" act={act} who={act === 'pack' && role ? role : old?.role ?? 'pc'} greet={old?.role} noon={noon} />
      {act !== 'build' && <Scroll gone={!!role} />}
      <div className={`choice ${role ? 'open' : ''}`} id="choice" ref={panel}><div>
        {role && theme && (
          <ThemeContext.Provider value={theme} key={role}>
            <section className={`role styled cls-${ABOUT[role].style[0]}`} style={theme.style} aria-label={ROLES[role]}>
              <Frame kind="panel" />
              <div className="role-about"><h2><RoleName r={role} /></h2><p>{ABOUT[role].text}</p></div>
              <div className="role-form">
                <div className="field">
                  <label htmlFor="me">What is your real name?</label>
                  <input id="me" ref={input} value={name} maxLength={60} autoComplete="given-name" aria-describedby={missing ? 'me-e' : undefined} aria-invalid={missing || undefined} onChange={(e) => { setName(e.target.value); setMissing(false); }} />
                  {missing && <p id="me-e" className="error" role="alert">Enter your name first.</p>}
                </div>
                <div className="row"><button type="submit" className="btn main go">Venture forth</button></div>
              </div>
            </section>
          </ThemeContext.Provider>
        )}
      </div></div>
    </form>
  );
}
