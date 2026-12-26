import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../../tavern/App';
import { person, PH, PW } from '../../tavern/art/people';
import { edition } from '../../tavern/edition';
import { stayFresh } from '../../app/update';
import '../../styles.css';
import '../../tavern/parts.css';
import '../../tavern/tavern.css';

edition.picture = (h) => { const k = 8, c = Object.assign(document.createElement('canvas'), { width: PW * k, height: PH * k }), g = c.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(person(h, 'front', 0).canvas(), 0, 0, PW * k, PH * k); return c; };
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
if (import.meta.env.PROD && !import.meta.env.MODE.endsWith('single')) stayFresh();
