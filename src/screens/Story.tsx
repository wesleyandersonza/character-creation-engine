import { useRef } from 'react';
import type { Character, StoryKey } from '../rules/character';
import type { Derived } from '../rules/engine';
import { getBackground } from '../rules/backgrounds';
import { smallPicture } from '../app/files';
import { Btn, Field, Panel, say } from '../ui/kit';
import type { Edit } from './Builder';
import { Columns } from './Sheet';

export function Portrait({ value, set, name }: { value?: string; set: (v?: string) => void; name: string }) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className="portrait">
      {value && <img src={value} alt={`Picture of ${name || 'your character'}`} />}
      <div className="row"><Btn onClick={() => file.current?.click()}>{value ? 'Change the picture' : 'Add a picture'}</Btn>{value && <Btn onClick={() => set(undefined)}>Remove the picture</Btn>}</div>
      <input ref={file} type="file" accept="image/*" hidden aria-label="Choose a picture" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; const p = await smallPicture(f); if (p) set(p); else say('The app cannot read this picture. Choose a JPG or PNG file.'); }} />
    </div>
  );
}
const PERSON: [StoryKey & ('trait' | 'ideal' | 'bond' | 'flaw'), string, string][] = [
  ['trait', 'Personality', 'How does your character usually behave?'], ['ideal', 'Ideal', 'What does your character believe in?'],
  ['bond', 'Bond', 'Which person, place or promise matters most?'], ['flaw', 'Flaw', 'What weakness causes problems for your character?'],
];
export function Story({ c, edit }: { c: Character; d: Derived; edit: Edit }) {
  const set = (k: StoryKey) => (v: string) => edit({ story: { ...c.story, [k]: v } }, `story-${k}`);
  const idea = (k: 'trait' | 'ideal' | 'bond' | 'flaw') => { const l = getBackground(c.background).ideas[k], at = l.indexOf(c.story[k]); set(k)(l[(at + 1) % l.length]); };
  return (
    <Columns><>
      <Panel title="Personality" tip="These four short answers help you to play your character. Choose “Give me an idea” if you do not know what to write.">
        <div className="grid two">{PERSON.map(([k, name, hint]) => <div key={k}><Field area label={name} hint={hint} value={c.story[k]} set={set(k)} /><Btn onClick={() => idea(k)} aria-label={`Give me an idea: ${name}`}>Give me an idea</Btn></div>)}</div>
      </Panel>
      <Panel title="Background story">
        <Field area label="Your story so far" value={c.story.backstory} set={set('backstory')} />
        <Field area label="Allies and organisations" value={c.story.allies} set={set('allies')} />
        <Field area label="Treasure" value={c.story.treasure} set={set('treasure')} />
      </Panel></><>
      <Panel title="Notes"><Field area label="Notes for the game" value={c.story.notes} set={set('notes')} hint="Write names, clues and plans here." /></Panel>
      <Panel title="Appearance">
        <Portrait value={c.portrait} set={(portrait) => edit({ portrait })} name={c.name} />
        <div className="grid short">{([['age', 'Age'], ['height', 'Height'], ['weight', 'Weight'], ['eyes', 'Eyes'], ['skin', 'Skin'], ['hair', 'Hair']] as [StoryKey, string][]).map(([k, l]) => <Field key={k} label={l} value={c.story[k]} set={set(k)} />)}</div>
        <Field area label="What people notice first" value={c.story.appearance} set={set('appearance')} />
      </Panel>
      <Panel title="Extra training and features" tip="Use these boxes for things that a feat, an item or your GM gives you. Write a comma between two items in the first two boxes.">
        <Field label="Extra proficiencies" value={c.extraProfs} set={(extraProfs) => edit({ extraProfs }, 'xprof')} hint="For example: Longswords, Heavy armour, Cook’s utensils" />
        <Field label="Extra languages" value={c.extraLanguages} set={(extraLanguages) => edit({ extraLanguages }, 'xlang')} />
        <Field area label="Extra features" value={c.extraFeatures} set={(extraFeatures) => edit({ extraFeatures }, 'xfeat')} />
      </Panel>
    </></Columns>
  );
}
