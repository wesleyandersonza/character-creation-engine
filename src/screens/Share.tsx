import { useEffect, useState } from 'react';
import type { Entry } from '../rules/character';
import { toLink } from '../app/store';
import { download } from '../app/files';
import { Btn, Dialog, say } from '../ui/kit';

export function Share({ e, close }: { e: Entry; close: () => void }) {
  const [link, setLink] = useState('');
  const [problem, setProblem] = useState('');
  useEffect(() => { toLink(e).then((code) => setLink(`${location.origin === 'null' ? '' : location.href.split('#')[0]}#/import/${code}`)).catch(() => setProblem('This browser cannot make a link. Save a file in place of it.')); }, [e]);
  const name = e.name || 'this character';
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); say(`The link to ${name} is copied. Paste it into a message.`); close(); }
    catch { setProblem('The browser did not allow the app to copy. Select the text in the box and copy it yourself.'); }
  };
  return (
    <Dialog title={`Share ${name}`} close={close}>
      <h3>Save a file</h3>
      <p>The file holds everything, and the picture too. Send it to your GM, or keep it as a backup. Another person opens it with “Open a file”.</p>
      <Btn look="main" onClick={() => { say(`Your file is saved as ${download([e])}.`); close(); }}>Save a file</Btn>
      <h3>Copy a link</h3>
      <p>The link holds a copy of the character as it is now, without the picture. Anyone who has the link can read this copy and save it. They cannot change yours.</p>
      {link && <><Btn onClick={copy}>Copy the link</Btn>{typeof navigator.share === 'function' && <Btn onClick={() => navigator.share({ title: e.name, url: link }).then(close).catch(() => undefined)}>Send the link</Btn>}
        <div className="field"><label htmlFor="share-link">Link</label><input id="share-link" readOnly value={link} onFocus={(ev) => ev.target.select()} /></div></>}
      {problem && <p role="alert"><b>{problem}</b></p>}
    </Dialog>
  );
}
