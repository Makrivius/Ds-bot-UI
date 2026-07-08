import { useEffect, useState } from 'react';
import type { Artwork } from '../types/Types';

export function useAdaptiveImage(
  artwork: Artwork | null | undefined,
  timeoutMs: number = 200,
): string | undefined {
  const low = artwork?.low;
  const highDef = artwork?.highDef;
  const high = artwork?.high;

  const [src, setSrc] = useState(low);

  useEffect(() => {
    setSrc(low);

    let primaryTarget = high ?? highDef;
    if (!primaryTarget || primaryTarget === low) return;

    let cancelled = false;
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
    }, timeoutMs);

    const preload = new Image();

    preload.onload = () => {
      clearTimeout(timer);
      if (!cancelled && !timedOut) {
        setSrc(primaryTarget);
      }
    };

    preload.onerror = () => {
      clearTimeout(timer);
      if (cancelled) return;

      if (primaryTarget === high && highDef && highDef !== low) {
        setSrc(highDef);
      } else {
        setSrc(low);
      }
    };

    preload.src = primaryTarget;

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [low, highDef, high, timeoutMs]);

  return src;
}
