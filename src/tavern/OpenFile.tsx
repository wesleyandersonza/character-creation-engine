/** A button that opens a file from this device. */
import { useRef, useState } from 'react';
import { Btn } from '../ui/controls';
import { openFile } from './files';

export function OpenFile({ children, then, into, character, main }: { children: string; /** Gets the campaign of the news, or "ground". */ then?: (campaign: string) => void; /** The news of a campaign file belongs to this floor. */ into?: string; character?: boolean; main?: boolean }) {
  const file = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false);
  return <><Btn look={main ? 'main' : undefined} glyph="page" disabled={busy} onClick={() => file.current?.click()}>{children}</Btn>
    <input ref={file} type="file" accept={character ? '.json,.pdf,application/json,application/pdf' : '.txt,.md,.json,.pdf,text/plain,application/json,application/pdf'} hidden aria-label={`${children}: choose a file`} onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; setBusy(true); const to = await openFile(f, into).catch(() => undefined); setBusy(false); if (file.current) file.current.value = ''; if (to) then?.(to); }} /></>;
}
