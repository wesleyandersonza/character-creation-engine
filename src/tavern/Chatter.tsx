/** What the barkeep says when nobody asks: short lines, and small conversations with somebody in the room. They never answer a question of the player, so a screen reader does not read them aloud. */
import { useEffect, useRef, useState } from 'react';
import { VOICES } from './keepers';
import { still } from './Scene';

export type Said = Partial<Record<string, string>>;
/** A line needs time to be read, and then it is quiet for a while. */
const reading = (s: string) => 1700 + s.length * 62, quiet = () => 15_000 + Math.random() * 14_000;
const mixed = <T,>(l: readonly T[]) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** The words of this moment. "keep" is the barkeep, and all others have the id of their character. */
export function useChatter(on: boolean, who: number, guests: { id: string; name: string }[]): Said {
  const [said, setSaid] = useState<Said>({}), list = useRef<{ who: number; left: (string | string[])[] }>({ who: -1, left: [] }), people = useRef(guests); people.current = guests;
  useEffect(() => {
    setSaid({}); if (!on) return; const v = VOICES[who];
    // Without movement, there is one line, and it stays.
    if (still()) { setSaid({ keep: v.chat[0] }); return; }
    let timer = 0; const wait = (ms: number, then: () => void) => { timer = window.setTimeout(then, ms); };
    const next = () => {
      const l = list.current; if (l.who !== who || !l.left.length) list.current = { who, left: mixed<string | string[]>([...v.chat, ...v.talks]) };
      const folk = people.current, fits = list.current.left.findIndex((q) => folk.length > 0 || (typeof q === 'string' && !q.includes('{H}'))), line = list.current.left.splice(Math.max(0, fits), 1)[0], guest = folk[Math.floor(Math.random() * folk.length)], name = (s: string) => s.replace(/\{H\}/g, guest?.name.split(' ')[0] ?? '');
      const lines = typeof line === 'string' ? [line] : line, speak = (i: number) => { if (i >= lines.length) { setSaid({}); wait(quiet(), next); return; } const s = name(lines[i]); setSaid({ [i % 2 && guest ? guest.id : 'keep']: s }); wait(reading(s), () => { setSaid({}); wait(260, () => speak(i + 1)); }); }; speak(0);
    };
    wait(3600, next); return () => window.clearTimeout(timer);
  }, [on, who]);
  return said;
}
