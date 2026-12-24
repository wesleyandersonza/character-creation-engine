import { useEffect, useState } from 'react';
import { useStore } from '../app/store';
import { safeName, saveUrl } from '../app/files';
import type { Entry } from '../rules/character';
import { Btn, Dialog, Glyph, Pick, say } from '../ui/kit';

/** Makes a PDF of a character or NPC, with boxes that people can type in. */
export function PdfDialog({ e, close }: { e: Entry; close: () => void }) {
  const plain = useStore((s) => s.settings.font === 'plain');
  const [long, setLong] = useState<'long' | 'short'>('long');
  const [url, setUrl] = useState(''), [failed, setFailed] = useState(false), [again, setAgain] = useState(0);
  const name = e.name || 'this character', file = `${safeName(e.name)}-${e.kind === 'hero' ? 'character-sheet' : 'npc'}.pdf`;
  useEffect(() => {
    let live = true, made = '';
    setUrl(''); setFailed(false);
    import('../pdf').then((m) => m.makePdf(e, long === 'long', plain)).then((b) => { if (live) { made = URL.createObjectURL(b); setUrl(made); } }).catch((err: unknown) => { console.error(err); if (live) setFailed(true); });
    // A page that shows the PDF may still need it, so the address stays for a while after the window closes.
    return () => { live = false; if (made) setTimeout(() => URL.revokeObjectURL(made), 60_000); };
  }, [e, long, plain, again]);
  return (
    <Dialog title={`Export ${name} as a PDF`} close={close}>
      <p>The PDF is {e.kind === 'hero' ? 'a complete character sheet on A4 pages' : 'one A4 page for this NPC'}. It is filled in with the details from the app. Every box can be changed: you can type in it on a computer, or print it and write by hand.</p>
      {e.kind === 'hero' && <Pick label="How much do you want in the PDF?" value={long} set={setLong} options={[{ value: 'long', label: 'Sheet and explanations' }, { value: 'short', label: 'Sheet only' }]} />}
      {e.kind === 'hero' && <p className="soft">{long === 'long' ? 'The extra pages explain what your features and spells do.' : 'This version uses less paper.'}</p>}
      <div role="status">{failed ? <p><b>The app could not make the PDF.</b> Connect to the internet once, and then try again.</p> : url ? <p><b>The PDF is ready.</b></p> : <p>The app is making the PDF. This takes a few seconds.</p>}</div>
      {failed ? <Btn look="main" onClick={() => setAgain(again + 1)}>Try again</Btn> : (
        <div className="stack">
          <Btn look="main" glyph="page" disabled={!url} onClick={() => { saveUrl(url, file); say(`The PDF is saved as ${file}. Open it to print it or to type in it.`); close(); }}>Save the PDF</Btn>
          {url ? <a className="btn" href={url} target="_blank" rel="noopener"><Glyph name="page" /><span>Open the PDF to print it</span></a> : <Btn disabled glyph="page">Open the PDF to print it</Btn>}
        </div>
      )}
      <p className="soft">Changes that you type in the PDF stay in the PDF. They do not change the character in the app.</p>
    </Dialog>
  );
}
