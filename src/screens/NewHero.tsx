import { useState } from 'react';
import { go } from '../app/route';
import { getProfile, save } from '../app/store';
import { blankCharacter, PRESET_TEXT } from '../rules/character';
import { getClass } from '../rules/classes';
import { quickHero, suggestedScores } from '../rules/quick';
import { Btn, Field, Foot, Panel, say, Select, Stepper } from '../ui/kit';
import { x } from '../ui/explain';
import { ClassPicker, raceOptions, SubclassPicker } from './pickers';

export function NewHero() {
  const [cls, setCls] = useState('');
  const [sub, setSub] = useState<string>();
  const [level, setLevel] = useState(1);
  const [race, setRace] = useState('');
  const [name, setName] = useState('');
  const def = cls ? getClass(cls) : undefined;
  const lvl = Math.min(level, def?.maxLevel ?? 20);
  // A player's own characters carry the name of the player. A GM fills in the name of the player.
  const me = getProfile(), player = me?.role === 'pc' ? me.name : '';
  const quick = () => {
    const c = { ...quickHero(cls, sub, lvl, race || undefined, name), player };
    save(c); say(`${c.name} is ready to play. Choose Edit to change anything.`); go(`hero/${c.id}/play`);
  };
  const guided = () => {
    const c = { ...blankCharacter(), name: name.trim(), player, classes: [{ id: cls, level: lvl, sub: lvl >= def!.subclassLevel ? sub : undefined }], race: race || 'human', base: suggestedScores(cls) };
    save(c); go(`edit/${c.id}/race`);
  };
  return (
    <>
      <h1>New character</h1>
      <p className="lead">Choose a class and a level. Then the app can make a complete character for you, or guide you through every choice. <span {...x('starting-scores')}>Every player has the same six starting scores: <b>{PRESET_TEXT}</b>.</span></p>
      <Panel title="1. Choose a class" k="class" tip="The class is your character’s job in the group. It also sets the look of your sheet.">
        <ClassPicker value={cls} set={(id) => { setCls(id); setSub(undefined); }} />
      </Panel>
      <Panel title="2. Choose a level" k="level" tip="Your GM usually tells you the level for a one-shot game. Level 1 is the simplest.">
        <Stepper label="Level" value={lvl} set={setLevel} min={1} max={def?.maxLevel ?? 20} by={[1, 5]} />
      </Panel>
      {def && lvl >= def.subclassLevel && (
        <Panel title={`3. Choose a ${def.subclassWord.toLowerCase()}`} k="subclass" tip="This is the special path inside your class. You may leave it empty, and the app will choose the first one.">
          <SubclassPicker cls={cls} value={sub} set={setSub} />
        </Panel>
      )}
      <Panel title="Race and name" k="race" tip="You may leave both boxes as they are. The app then chooses a race that suits your class, and a name.">
        <div className="grid two">
          <Select label="Race" value={race} set={setRace} options={[{ value: '', label: 'Choose for me' }, ...raceOptions()]} />
          <Field label="Name" value={name} set={setName} placeholder="Choose for me" />
        </div>
      </Panel>
      <Foot>{cls ? <><Btn onClick={guided}>Guide me through every choice</Btn><Btn look="main" onClick={quick}>Make a complete character</Btn></> : <p><b>Choose a class first.</b> Then you can continue here.</p>}</Foot>
    </>
  );
}
