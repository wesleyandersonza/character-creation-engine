/** Sends a character sheet to the Game Master. */
import { useEffect, useState } from 'react';
import { safeName } from '../app/save';
import { Btn, Dialog, say } from '../ui/controls';
import { x } from '../ui/explain';
import { lineOf, titleOf } from './bits';
import { saveBlob } from './files';
import { toFile, useTavern, type Hero } from './store';

/**
 * Sends the sheet to the Game Master. A phone can give the PDF directly to WhatsApp. A web page on a computer cannot attach a file to WhatsApp,
 * so there the app saves the PDF first and then opens WhatsApp with the message.
 */
export function Share({ h, close }: { h: Hero; close: () => void }) {
  const campaign = useTavern((s) => s.campaigns).find((c) => c.id === h.campaign), [file, setFile] = useState<File | null | 'bad'>(null), [saved, setSaved] = useState(false);
  // The PDF is ready before the person presses the button, because a browser opens other apps only directly after a press.
  useEffect(() => { let on = true; void import('./pdf').then((m) => m.sheetFile(h, campaign, toFile([h]))).then((b) => { if (on) setFile(new File([b], `${safeName(titleOf(h))}.pdf`, { type: 'application/pdf' })); }).catch(() => { if (on) setFile('bad'); }); return () => { on = false; }; }, [h, campaign]);
  const text = `${campaign?.gm ? `Hello ${campaign.gm}! ` : ''}This is my character ${campaign ? `for ${campaign.name}` : 'for our game'}: ${titleOf(h)}, ${lineOf(h)}.`, ready = file instanceof File ? file : null, direct = !!ready && !!navigator.canShare?.({ files: [ready] });
  const save = () => { if (ready) { saveBlob(ready, ready.name); setSaved(true); } }, send = () => { if (ready) navigator.share({ files: [ready], text }).then(close, (e: Error) => { if (e.name !== 'AbortError') say('Sharing did not work. Save the PDF, and attach it to a message.'); }); };
  const open = () => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  return <Dialog title="Share with GM" close={close}><p {...x('gm')}>Your Game Master gets the character sheet as a PDF. People can write in it, and this app can open it again.</p>
    {file === null && <p role="status">The PDF is being made...</p>}{file === 'bad' && <p role="alert">The PDF could not be made. Check your connection, close this window, and try again.</p>}
    {ready && direct && <><Btn look="main" glyph="share" onClick={send}>Send the PDF</Btn><p className="soft">A list of apps opens. Choose WhatsApp and then your Game Master. The PDF is already in the message.</p></>}
    {ready && <>{direct && <h3>If this does not work</h3>}<ol className="todo-steps"><li><p>Save the PDF on this device.</p><Btn look={direct || saved ? undefined : 'main'} glyph="page" onClick={save}>Save the PDF</Btn>{saved && <span role="status"> The PDF is saved in your downloads.</span>}</li><li><p>Open WhatsApp and choose your Game Master. The message is already written. Then attach the PDF with the paper clip or the plus sign.</p><Btn look={!direct && saved ? 'main' : undefined} glyph="share" onClick={open}>Open WhatsApp</Btn></li></ol>{!direct && <p className="soft">This browser does not let a web page attach the file by itself, so you need these two steps.</p>}</>}</Dialog>;
}
