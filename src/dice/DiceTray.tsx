import { useContext, useEffect, useRef } from 'react';
import { ThemeContext } from '../theme';
import { palette } from '../theme/palette';
import { LAND, TOTAL } from './plan';
import { sceneFor, type Cast } from './scene';
import { diceSound } from '../sound/player';

/** The page shakes slightly for less than half a second. */
function shake() {
  const e = document.documentElement;
  e.classList.remove('quake'); void e.offsetWidth; e.classList.add('quake');
  setTimeout(() => e.classList.remove('quake'), 480);
}
/** The tray with the dice. While they roll, the whole tray is a button that shows the result at once. */
export function DiceTray({ cast, rolling, skip }: { cast: Cast; rolling: boolean; skip: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), pal = useContext(ThemeContext)?.pal ?? palette('app', undefined, 'light');
  useEffect(() => {
    const el = canvas.current!, c = el.getContext('2d')!, k = Math.min(2, devicePixelRatio || 1);
    let frame = 0, scene: ReturnType<typeof sceneFor> | undefined, last = -1;
    // The clock of the screen gives a more even movement than the clock of the computer.
    const step = (clock = performance.now()) => {
      if (!scene) return;
      const t = cast.calm ? TOTAL + 0.6 : Math.max(0, (clock - cast.start) / 1000);
      scene.draw(c, Math.min(t, Math.max(scene.end, TOTAL + 0.6)));
      if (cast.crit && !cast.calm && last >= 0 && last < LAND && t >= LAND && t < LAND + 0.3) shake();
      last = t;
      if (t < scene.end) frame = requestAnimationFrame(step);
    };
    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      el.width = Math.round(w * k); el.height = Math.round(h * k); c.setTransform(k, 0, 0, k, 0, 0);
      scene = sceneFor(cast, w, h, pal); if (!cast.calm) diceSound(cast.dice, scene.plan, cast.start); cancelAnimationFrame(frame); step();
    };
    const watch = new ResizeObserver(fit); watch.observe(el);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [cast, pal]);
  const n = cast.dice.length, size = n <= 2 ? 'few' : n <= 12 ? 'some' : 'many';
  return (
    <button type="button" className={`tray ${size}`} disabled={!rolling} onClick={skip} aria-label={rolling ? 'Show the result now' : 'The dice on the tray'}>
      <span className="tray-tip" aria-hidden="true">{rolling ? 'Choose the tray to see the result now.' : ''}</span>
      <canvas ref={canvas} aria-hidden="true" />
    </button>
  );
}
