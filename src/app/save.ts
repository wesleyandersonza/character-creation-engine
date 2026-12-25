export const safeName = (s: string) => s.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'character';
export function saveUrl(url: string, file: string) {
  const a = Object.assign(document.createElement('a'), { href: url, download: file });
  document.body.append(a); a.click(); a.remove();
}
