import { useContext, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ThemeContext } from '../theme';
import { frameSvg, type FrameKind } from '../theme/frames';

/**
 * The border of the box that it is in. It measures the box and draws the border for exactly that size, so that there are no joins.
 * The width of the border comes from the font size of the picture, which the styles set.
 */
export function Frame({ kind }: { kind: FrameKind }) {
  const theme = useContext(ThemeContext);
  const ref = useRef<SVGSVGElement>(null);
  const id = `f${useId().replace(/\W/g, '')}`;
  const [box, setBox] = useState({ w: 0, h: 0, band: 0 });
  useLayoutEffect(() => {
    const svg = ref.current, el = svg?.parentElement;
    if (!svg || !el) return;
    const read = () => { const w = el.offsetWidth, h = el.offsetHeight, band = parseFloat(getComputedStyle(svg).fontSize); setBox((b) => (b.w === w && b.h === h && b.band === band ? b : { w, h, band })); };
    read();
    const watch = new ResizeObserver(() => flushSync(read));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const art = useMemo(() => (theme && theme.classId !== 'app' && box.w && box.h ? frameSvg(theme.classId, theme.sub, theme.pal, kind, box.w, box.h, box.band, id, theme.kind) : ''), [theme, kind, box, id]);
  if (theme?.classId === 'app') return null;
  return <svg ref={ref} className={`frame frame-${kind}`} aria-hidden="true" viewBox={`0 0 ${box.w || 1} ${box.h || 1}`} preserveAspectRatio="none" dangerouslySetInnerHTML={{ __html: art }} />;
}
