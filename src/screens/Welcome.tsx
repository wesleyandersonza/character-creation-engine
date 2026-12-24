import { useLayoutEffect, useRef, useState } from 'react';
import { setProfile, useStore, type Profile } from '../app/store';
import { go, softly } from '../app/route';
import { ThemeContext, themeFor } from '../theme';
import { Btn } from '../ui/kit';
import { Camp, RoleName, ROLES } from '../ui/camp';
import { Frame } from '../ui/frame';

type Role = Profile['role'];
/** What each role does, in three short points. The colours come from a class style. */
const ABOUT: Record<Role, { style: [string, string]; list: string[] }> = {
  gm: { style: ['mage', 'arcane'], list: ['Tell the story.', 'Create people and creatures.', 'Look up the rules.'] },
  pc: { style: ['druid', 'balance'], list: ['Create a hero.', 'Roll the dice.', 'Print your sheet.'] },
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
  const done = () => {
    if (!role) return;
    if (!name.trim()) { setMissing(true); input.current?.focus(); return; }
    const next = { name: name.trim(), role };
    if (/^#\/?welcome/.test(location.hash)) { setProfile(next); go('', true); } else softly(() => setProfile(next));
  };
  const choose = (r: Role) => {
    setRole(r); setMissing(false);
    // On a small screen the panel can open below the edge, so the page follows it when the movement has ended.
    const still = document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => panel.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }), still ? 50 : 850);
  };
  const theme = role ? themeFor(...ABOUT[role].style, look) : null;
  return (
    <form className={`stage ${role ? 'chosen' : ''}`} onSubmit={(e) => { e.preventDefault(); done(); }} noValidate>
      <h1 className="sr">Azeroth Character Sheets</h1>
      <p className="sr">Choose the tent of the Game Master or the tent of the Player Character.</p>
      <Camp full px={px} role={role} choose={choose} controls="choice" />
      <div className={`choice ${role ? 'open' : ''}`} id="choice" ref={panel}><div>
        {role && theme && (
          <ThemeContext.Provider value={theme} key={role}>
            <section className={`role styled cls-${ABOUT[role].style[0]}`} style={theme.style} aria-label={ROLES[role]}>
              <Frame kind="panel" />
              <div className="role-about"><h2><RoleName r={role} /></h2><ul className="arrows">{ABOUT[role].list.map((t) => <li key={t}>{t}</li>)}</ul></div>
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
