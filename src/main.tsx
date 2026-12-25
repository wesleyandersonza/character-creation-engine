import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './tavern/App';
import { stayFresh } from './app/update';
import './styles.css';
import './tavern/tavern.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
if (import.meta.env.PROD && import.meta.env.MODE !== 'single') stayFresh();
