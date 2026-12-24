import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { setProfile, useStore, type Profile } from '../app/store';
import { fadeNext, go, softly } from '../app/route';
import { ThemeContext, themeFor } from '../theme';
import { Btn } from '../ui/kit';
import { Camp, PACK_TIME, RoleName, ROLES, STILL } from '../ui/camp';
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

/** The first screen. It shows only the two tents. After a choice, it says what the role does and asks for the person's real name. */
export function Welcome({ start }: { start?: string }) {
  const old = useStore((s) => s.profile), look = useStore((s) => s.settings);
  const [name, setName] = useState(old?.name ?? ''), [role, setRole] = useState<Role | ''>(start === 'gm' || start === 'pc' ? start : old?.role ?? '');
  const [missing, setMissing] = useState(false), [px, setPx] = useState(pixelSize);
  const input = useRef<HTMLInputElement>(null), panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const fit = () => setPx(pixelSize()); fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit); }, []);
  const [packing, setPacking] = useState(false), left = useRef(false);
  const leave = () => {
    if (left.current || !role) return;
    left.current = true;
    const next = { name: name.trim(), role };
    if (/^#\/?welcome/.test(location.hash)) { setProfile(next); go('', true); } else softly(() => setProfile(next));
  };
  // The character packs the camp and walks away. Any key or a tap goes to the next page at once.
  useEffect(() => {
    if (!packing) return;
    const end = () => { fadeNext(); leave(); }, key = (e: KeyboardEvent) => { if (!e.repeat) end(); };
    const timer = window.setTimeout(end, PACK_TIME);
    window.addEventListener('keydown', key); window.addEventListener('pointerdown', end);
    return () => { window.clearTimeout(timer); window.removeEventListener('keydown', key); window.removeEventListener('pointerdown', end); };
  }, [packing]);
  const done = () => {
    if (!role || packing) return;
    if (!name.trim()) { setMissing(true); input.current?.focus(); return; }
    if (STILL()) return leave();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setPacking(true);
  };
  const choose = (r: Role) => {
    setRole(r); setMissing(false);
    // On a small screen the panel can open below the edge, so the page follows it when the movement has ended.
    const still = STILL();
    setTimeout(() => panel.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }), still ? 50 : 850);
  };
  const theme = role ? themeFor(...ABOUT[role].style, look) : null;
  return (
    <form className={`stage ${role ? 'chosen' : ''} ${packing ? 'packing' : ''}`} onSubmit={(e) => { e.preventDefault(); done(); }} noValidate>
      <h1 className="sr">Azeroth Character Sheets</h1>
      <p className="sr">Choose the tent of the Game Master or the tent of the Player Character.</p>
      <Camp full packing={packing} px={px} role={role} choose={choose} controls="choice" />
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
                <div className="row"><button type="submit" className="btn main go">Venture forth</button>{old && <Btn onClick={() => history.back()}>Go back</Btn>}</div>
              </div>
            </section>
          </ThemeContext.Provider>
        )}
      </div></div>
    </form>
  );
}
