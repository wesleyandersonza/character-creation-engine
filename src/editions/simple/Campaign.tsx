/** The campaign of a character. Its name and the Game Master appear in the message that goes with the sheet. */
import { useState } from 'react';
import { Btn, Dialog, Field } from '../../ui/controls';
import { Place } from '../../tavern/bits';
import { addCampaign, type Hero } from '../../tavern/store';

type Part = Pick<Hero, 'campaign' | 'role'>;
export function Campaign({ d, set }: { d: Part; set: (p: Partial<Part>) => void }) {
  const [open, setOpen] = useState(false), [name, setName] = useState(''), [gm, setGm] = useState('');
  return <><Place d={d} set={set} /><Btn onClick={() => setOpen(true)}>Add a campaign</Btn>
    {open && <Dialog title="Add a campaign" close={() => setOpen(false)}><form className="stack" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; const c = addCampaign(name, { gm: gm.trim().slice(0, 80) }); set({ campaign: c.id, role: 'main' }); setOpen(false); setName(''); setGm(''); }}>
      <Field label="Name of the campaign" value={name} set={setName} /><Field label="Name of your Game Master" hint="You can leave this empty." value={gm} set={setGm} /><Btn look="main" type="submit" disabled={!name.trim()}>Add</Btn></form></Dialog>}</>;
}
