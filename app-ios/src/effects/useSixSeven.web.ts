import { useEffect, useRef } from 'react';
import type { SixSevenPort } from '../engine/sixSeven';
import { SIX_SEVEN_MS, SIX_SEVEN_REDUCED_MS } from '../engine/sixSeven';
import { prepareSixSeven, type SixSevenVisual } from './SixSeven.web';

/** Prepare outside the answer handler, during the normal game countdown. No await/gate. */
export function useSixSeven(): SixSevenPort {
  const visual = useRef<SixSevenVisual | null>(null);
  const reduced = useRef(false);
  const port = useRef<SixSevenPort | null>(null);
  if (!port.current) port.current = {
    duration: () => reduced.current ? SIX_SEVEN_REDUCED_MS : SIX_SEVEN_MS,
    show: (duration, milestone, terminal) => visual.current?.show(duration, milestone, terminal),
    cancel: () => visual.current?.cancel(),
  };
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { reduced.current = media.matches; };
    update(); media.addEventListener('change', update);
    visual.current = prepareSixSeven();
    return () => { media.removeEventListener('change', update); visual.current?.release(); visual.current = null; };
  }, []);
  return port.current;
}
