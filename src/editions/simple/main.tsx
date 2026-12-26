/** The simple edition: a few plain pages that make a character sheet quickly. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import headUrl from '@fontsource/eb-garamond/files/eb-garamond-latin-600-normal.woff?url';
import { stayFresh } from '../../app/update';
import { edition } from '../../tavern/edition';
import { CUTS } from '#cuts';
import '../../styles.css';
import '../../tavern/parts.css';
import './simple.css';
import { App } from './App';

Object.assign(edition, {
  helper: 'The app', alone: 'No campaign yet', start: 'You can also choose a campaign later.',
  opened: (name: string, fresh: boolean) => (fresh ? `${name} is on your list of campaigns now.` : `The news for ${name} is saved.`),
  pdf: { pal: { ink: '#111111', soft: '#555555', field: '#f6f6f6', line: '#8a8a8a', accentInk: '#111111', accentLine: '#111111', pip: 'dot' } as typeof edition.pdf.pal, plain: true, head: headUrl },
  // The PDF shows the icon of the class.
  picture: async ({ cls }) => { const img = new Image(); img.src = CUTS[cls]; await img.decode(); const c = Object.assign(document.createElement('canvas'), { width: 600, height: 600 }), g = c.getContext('2d')!; g.drawImage(img, 0, 0, 600, 600); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#111111'; g.fillRect(0, 0, 600, 600); return c; },
} satisfies typeof edition);
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
if (import.meta.env.PROD && !import.meta.env.MODE.endsWith('single')) stayFresh();
