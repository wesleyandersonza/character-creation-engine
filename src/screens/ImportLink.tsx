import { useEffect, useState } from 'react';
import type { Entry } from '../rules/character';
import { bringIn, fromLink } from '../app/store';
import { go } from '../app/route';
import { describeClasses, describeRace } from '../rules/engine';
import { Btn, Icon, say } from '../ui/kit';
import { splitStyle } from '../theme';

export function ImportLink({ code }: { code: string }) {
  const [e, setE] = useState<Entry | null | undefined>(undefined);
  useEffect(() => { let live = true; void fromLink(code).then((x) => { if (live) setE(x); }); return () => { live = false; }; }, [code]);
  if (e === undefined) return <p>The app is reading the link.</p>;
  if (!e) return <><h1>The app cannot read this link</h1><p>Part of the link may be missing. Ask the sender for a new link, or for a file.</p><Btn look="main" onClick={() => go('')}>Go to all characters</Btn></>;
  const [cls, sub] = e.kind === 'hero' ? [e.classes[0].id, e.classes[0].sub] : splitStyle(e.style);
  return (
    <>
      <h1>Someone shared a character with you</h1>
      <div className="panel"><div className="row"><Icon cls={cls} sub={sub} size={72} /><div><p className="card-name">{e.name || 'No name yet'}</p><p>{e.kind === 'hero' ? `${describeRace(e)}, ${describeClasses(e)}` : e.role || 'NPC'}</p></div></div></div>
      <p>Save a copy on this device to open the sheet. Your copy is separate from the sender’s character.</p>
      <div className="row"><Btn look="main" onClick={() => { const [a] = bringIn([e]); say(`${a.name || 'The character'} is saved on this device.`); go(a.kind === 'hero' ? `hero/${a.id}/play` : `npc/${a.id}`, true); }}>Save a copy</Btn><Btn onClick={() => go('')}>Do not save</Btn></div>
    </>
  );
}
