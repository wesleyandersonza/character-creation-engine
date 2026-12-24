import { useState } from 'react';
import { back } from '../app/route';
import { DEFAULTS, setProfile, setSettings, useStore, type Profile } from '../app/store';
import { ROLES } from '../ui/camp';
import { Btn, Field, Panel, Pick, Stepper, Toggle } from '../ui/kit';
import { play, switchSound } from '../sound/player';

/** The name and the role of the person. An empty name is not saved, so the app always knows what to call them. */
function You({ me }: { me: Profile }) {
  const [name, setName] = useState(me.name);
  return (
    <Panel title="You" tip="The app greets you with this name. Your role decides what the first page shows. Your characters stay the same.">
      <Field label="What should I call you?" value={name} set={(v) => { setName(v); if (v.trim()) setProfile({ ...me, name: v.trim().slice(0, 60) }); }} />
      {!name.trim() && <p className="error" role="alert">Enter a name. Until then, the app calls you {me.name}.</p>}
      <Pick label="Your role" value={me.role} set={(role) => setProfile({ ...me, role })} options={(['gm', 'pc'] as const).map((r) => ({ value: r, label: ROLES[r] }))} />
    </Panel>
  );
}

export function SettingsScreen() {
  const s = useStore((q) => q.settings), me = useStore((q) => q.profile);
  return (
    <>
      <h1>Settings</h1>
      <p className="lead">Change how the app looks and works on this device. Every change is saved at once.</p>
      {me && <You me={me} />}
      <Panel title="Buttons and hands">
        <Pick label="Size of the buttons" value={s.size} set={(size) => setSettings({ size })} options={[{ value: 'normal', label: 'Large' }, { value: 'large', label: 'Larger' }, { value: 'huge', label: 'Largest' }]} />
        <Pick label="Side for the “?” button and other tools" value={s.hand} set={(hand) => setSettings({ hand })} options={[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }]} />
        <Toggle on={s.scroll} set={(scroll) => setSettings({ scroll })}>Show buttons that move the page up and down</Toggle>
      </Panel>
      <Panel title="Reading">
        <Stepper label="Size of the text" value={s.text} set={(text) => setSettings({ text })} min={90} max={200} by={[10]} show={`${s.text}%`} keys={false} />
        <Pick label="Headings" value={s.font} set={(font) => setSettings({ font })} options={[{ value: 'style', label: 'Match the class' }, { value: 'plain', label: 'Plain and clear' }]} />
        <Toggle on={s.tips} set={(tips) => setSettings({ tips })}>Show short instructions in each part</Toggle>
      </Panel>
      <Panel title="Colours and movement">
        <Pick label="Background" value={s.tone} set={(tone) => setSettings({ tone })} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Soft dark' }]} />
        <div className="stack left">
        <Toggle on={s.contrast} set={(contrast) => setSettings({ contrast })}>Stronger contrast</Toggle>
        <Toggle on={s.dice} set={(dice) => setSettings({ dice })}>Show the dice when they roll</Toggle>
        <Toggle on={s.calm} set={(calm) => setSettings({ calm })}>No movement on the page</Toggle>
        </div>
      </Panel>
      <Panel title="Sounds" tip="You can hear the dice, a hit or a miss, each type of damage, and a soft page when you change tabs.">
        <div className="stack left"><Toggle on={s.sound} set={switchSound}>Play sounds</Toggle></div>
        {s.sound && <Pick label="Volume" value={s.loud} set={(loud) => { setSettings({ loud }); play('tap'); }} options={[{ value: 'soft', label: 'Soft' }, { value: 'normal', label: 'Normal' }]} />}
      </Panel>
      <div className="row between"><Btn onClick={() => setSettings(DEFAULTS)}>Use the first settings again</Btn><Btn look="main" onClick={back}>Done</Btn></div>
    </>
  );
}
