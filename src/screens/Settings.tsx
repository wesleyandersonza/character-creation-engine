import { DEFAULTS, setSettings, useStore } from '../app/store';
import { go } from '../app/route';
import { ROLES } from '../ui/camp';
import { Btn, Panel, Pick, Stepper, Toggle } from '../ui/kit';

export function SettingsScreen() {
  const s = useStore((q) => q.settings), me = useStore((q) => q.profile);
  return (
    <>
      <h1>Settings</h1>
      <p className="lead">Change how the app looks and works on this device. Every change is saved at once.</p>
      {me && <Panel title="You"><p>Your name is <b>{me.name}</b>. Your role is <b>{ROLES[me.role]}</b>.</p><div className="row"><Btn glyph="person" onClick={() => go('welcome')}>Change your name or role</Btn></div></Panel>}
      <Panel title="Buttons and hands">
        <Pick label="Size of the buttons" value={s.size} set={(size) => setSettings({ size })} options={[{ value: 'normal', label: 'Large' }, { value: 'large', label: 'Larger' }, { value: 'huge', label: 'Largest' }]} />
        <Pick label="Side for the “?” button and other tools" value={s.hand} set={(hand) => setSettings({ hand })} options={[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }]} />
        <Toggle on={s.scroll} set={(scroll) => setSettings({ scroll })}>Show buttons that move the page up and down</Toggle>
      </Panel>
      <Panel title="Reading">
        <Stepper label="Size of the text" value={s.text} set={(text) => setSettings({ text })} min={90} max={200} by={[10]} show={`${s.text}%`} />
        <Pick label="Headings" value={s.font} set={(font) => setSettings({ font })} options={[{ value: 'style', label: 'Match the class' }, { value: 'plain', label: 'Plain and clear' }]} />
        <Toggle on={s.tips} set={(tips) => setSettings({ tips })}>Show short instructions in each part</Toggle>
      </Panel>
      <Panel title="Colours and movement">
        <Pick label="Background" value={s.tone} set={(tone) => setSettings({ tone })} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Soft dark' }]} />
        <Toggle on={s.contrast} set={(contrast) => setSettings({ contrast })}>Stronger contrast</Toggle>
        <Toggle on={s.dice} set={(dice) => setSettings({ dice })}>Show the dice when they roll</Toggle>
        <Toggle on={s.calm} set={(calm) => setSettings({ calm })}>No movement on the page</Toggle>
      </Panel>
      <div className="row between"><Btn onClick={() => setSettings(DEFAULTS)}>Use the first settings again</Btn><Btn look="main" onClick={() => history.back()}>Done</Btn></div>
    </>
  );
}
