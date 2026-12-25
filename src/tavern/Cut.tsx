/** A woodcut: the picture of a race, a class or the tavern. It takes the colour of the text, so it also works on a dark page. */
const FILES = import.meta.glob<string>('./icons/*.png', { eager: true, query: '?url', import: 'default' });
export const hasCut = (name: string) => `./icons/${name}.png` in FILES;
export function Cut({ name, size = 'mid' }: { name: string; size?: 'small' | 'mid' | 'large' }) {
  const url = FILES[`./icons/${name.split('/')[0]}.png`];
  return url ? <span className={`cut ${size}`} data-cut={name} aria-hidden="true" style={{ maskImage: `url("${url}")`, WebkitMaskImage: `url("${url}")` }} /> : null;
}
