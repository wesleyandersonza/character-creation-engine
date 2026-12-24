import { useSyncExternalStore } from 'react';

const read = () => location.hash.replace(/^#\/?/, '');
const subscribe = (l: () => void) => { window.addEventListener('hashchange', l); return () => window.removeEventListener('hashchange', l); };
/** The parts of the address after the # sign, for example ["hero", id, "play"]. */
export const useRoute = () => useSyncExternalStore(subscribe, read).split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
export const go = (path: string, replace = false) => {
  if (replace) { history.replaceState(null, '', `#/${path}`); window.dispatchEvent(new HashChangeEvent('hashchange')); } else location.hash = `#/${path}`;
};
