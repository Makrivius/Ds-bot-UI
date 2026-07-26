import { useEffect, useState } from 'react';
import type { Artwork } from '../types/Types';

function proxyUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  return url.replace('https://img.youtube.com', '/youtube-img');
}

export function useAdaptiveImage(
  artwork: Artwork | null | undefined,
  targetSizePx: number,
  timeoutMs: number = 200,
): string | undefined {
  const low = proxyUrl(artwork?.low); // ~320px (mqdefault)
  const highDef = proxyUrl(artwork?.highDef); // ~480px (hqdefault)
  const high = proxyUrl(artwork?.high); // ~720p+ (maxresdefault)

  const primaryTarget =
    targetSizePx <= 320 ? low : targetSizePx <= 480 ? highDef : high;

  const [src, setSrc] = useState(low);

  useEffect(() => {
    setSrc(low);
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
        setSrc(low);
        return;
      }
      if (!timedOut) setSrc(primaryTarget);
    };
    preload.onerror = () => {
      clearTimeout(timer);
      if (!cancelled) setSrc(low);
    };

    preload.src = primaryTarget;

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [low, highDef, high, targetSizePx, timeoutMs]);

  return src;
}
