import { useEffect, useState } from 'react';
import type { Artwork } from '../types/Types';

function proxyUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  return url.replace('https://img.youtube.com', '/youtube-img');
}

export function useAdaptiveImage(
  artwork: Artwork | null | undefined,
  timeoutMs: number = 200,
): string | undefined {
  const low = proxyUrl(artwork?.low);
  const highDef = proxyUrl(artwork?.highDef);
  const high = proxyUrl(artwork?.high);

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
      if (cancelled) return;

      if (preload.naturalWidth === 120) {
        triggerFallback();
        return;
      }

      if (!timedOut) {
        setSrc(primaryTarget);
      }
    };

    preload.onerror = () => {
      clearTimeout(timer);
      if (cancelled) return;
      triggerFallback();
    };

    function triggerFallback() {
      if (primaryTarget === high && highDef && highDef !== low) {
        setSrc(highDef);
      } else {
        setSrc(low);
      }
    }

    preload.src = primaryTarget;

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [low, highDef, high, timeoutMs]);

  return src;
}
