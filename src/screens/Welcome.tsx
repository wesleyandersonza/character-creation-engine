import { useRef, useState } from 'react';
import { setProfile, useStore, type Profile } from '../app/store';
import { go, softly } from '../app/route';
import { ThemeContext, themeFor } from '../theme';
import { Btn } from '../ui/kit';
import { Camp, ROLES } from '../ui/camp';
import { Frame } from '../ui/frame';

/** What each role can do. The colours come from a class style. */
const ABOUT: { role: Profile['role']; about: string; style: [string, string]; list: string[] }[] = [
  {
    role: 'gm', about: 'You tell the story and play everybody that the players meet.', style: ['mage', 'arcane'],
    list: ['Make people and creatures (NPCs) from ready-made examples or an empty page.', 'Copy an NPC, so that every guard has separate hit points.', 'Roll attacks, damage and saving throws for an NPC.', 'Open the characters that your players share with you.', 'Look up rules, conditions, items and spells during the game.'],
  },
  {
    role: 'pc', about: 'You play one hero in the story.', style: ['druid', 'balance'],
    list: ['Make a complete character in one step, or choose every part yourself.', 'See every number worked out for you, with an explanation.', 'Roll attacks, damage, checks and saving throws.', 'Look up your class, your race and the rules in the quick reference.', 'Export your character sheet as a PDF that you can print or type in.'],
  },
];

/** The first screen. It asks for the person's real name and for their role at the table. */
export function Welcome({ start }: { start?: string }) {
  const old = useStore((s) => s.profile), look = useStore((s) => s.settings);
  const [name, setName] = useState(old?.name ?? ''), [role, setRole] = useState<Profile['role'] | ''>(start === 'gm' || start === 'pc' ? start : old?.role ?? '');
  const [missing, setMissing] = useState<'' | 'name' | 'role'>('');
  const input = useRef<HTMLInputElement>(null), first = useRef<HTMLButtonElement>(null);
  const done = () => {
    if (!name.trim()) { setMissing('name'); input.current?.focus(); return; }
    if (!role) { setMissing('role'); first.current?.focus(); return; }
    const next = { name: name.trim(), role };
    if (/^#\/?welcome/.test(location.hash)) { setProfile(next); go('', true); } else softly(() => setProfile(next));
  };
  // On a small screen the list opens below the edge, so the page follows it when the movement has ended.
  const show = (r: Profile['role']) => {
    const still = document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => document.getElementById(`role-${r}`)?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }), still ? 50 : 850);
  };
  return (
    <form className="welcome" onSubmit={(e) => { e.preventDefault(); done(); }} noValidate>
      <p className="kicker">Azeroth Character Sheets</p>
      <h1>{old ? 'Your name and role' : 'Welcome'}</h1>
      <p className="lead">{old ? 'Change your name or your role here. Your characters stay the same.' : 'Before you start, tell the app who you are. You can change this later in Settings.'}</p>
      <div className="field name-field">
        <label htmlFor="me">What is your real name?</label>
        <p id="me-h" className="hint">This is your own name, not the name of a character. The app writes it on your character sheets. It stays on this device.</p>
        <input id="me" ref={input} value={name} maxLength={60} autoComplete="given-name" aria-describedby={missing === 'name' ? 'me-h me-e' : 'me-h'} aria-invalid={missing === 'name' || undefined} onChange={(e) => { setName(e.target.value); if (missing === 'name') setMissing(''); }} />
        {missing === 'name' && <p id="me-e" className="error" role="alert">Enter your name first.</p>}
      </div>
      <div role="group" aria-labelledby="role-label">
        <h2 id="role-label">What is your role in the game?</h2>
        <p className="hint">Choose a tent to read what the role means and what you can do.</p>
        {missing === 'role' && <p className="error" role="alert">Choose the GM tent or the PC tent first.</p>}
        <Camp role={role} first={first} choose={(r) => { setRole(r); setMissing(''); show(r); }} controls={(r) => `role-${r}`} />
        {ABOUT.map((c) => {
          const on = role === c.role, theme = themeFor(c.style[0], c.style[1], look);
          return (
            <ThemeContext.Provider key={c.role} value={theme}>
              <div className={`role-more ${on ? 'open' : ''}`} id={`role-${c.role}`} inert={!on}><div>
                <section className={`role styled cls-${c.style[0]}`} style={theme.style} aria-label={ROLES[c.role]}><Frame kind="panel" /><p>{c.about}</p><ul className="arrows">{c.list.map((t) => <li key={t}>{t}</li>)}</ul><button type="submit" className="btn main go">Venture forth</button></section>
              </div></div>
            </ThemeContext.Provider>
          );
        })}
      </div>
      {old && <div className="row"><Btn onClick={() => history.back()}>Go back without a change</Btn></div>}
    </form>
  );
}
