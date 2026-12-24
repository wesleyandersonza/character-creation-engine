import { bringIn, fromFile, markBackedUp, toFile } from './store';
import type { Entry } from '../rules/character';

export const safeName = (s: string) => s.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'character';
export function saveUrl(url: string, file: string) {
  const a = Object.assign(document.createElement('a'), { href: url, download: file });
  document.body.append(a); a.click(); a.remove();
}
export function download(entries: Entry[], name?: string) {
  const day = new Date().toISOString().slice(0, 10);
  const file = `${name ?? (entries.length === 1 ? safeName(entries[0].name) : 'all-characters')}-${day}.json`;
  const url = URL.createObjectURL(new Blob([toFile(entries)], { type: 'application/json' }));
  saveUrl(url, file);
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  markBackedUp(entries.map((e) => e.id));
  return file;
}
export async function readFiles(files: FileList | null): Promise<Entry[]> {
  const out: Entry[] = [];
  for (const f of Array.from(files ?? [])) if (f.size < 60_000_000) out.push(...bringIn(fromFile(await f.text())));
  return out;
}
/** Makes a picture small enough to save with the character. */
export async function smallPicture(file: File, max = 420): Promise<string | undefined> {
  try {
    const img = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(img.width * k)), height: Math.max(1, Math.round(img.height * k)) });
    const g = canvas.getContext('2d')!;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch { return undefined; }
}
