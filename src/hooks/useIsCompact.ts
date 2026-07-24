import { useEffect, useRef, useState } from 'react';

export function useIsCompact(breakpoint: number = 420) {
  const ref = useRef<HTMLDivElement>(null);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width !== undefined) {
        setIsCompact(width <= breakpoint);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [breakpoint]);

  return [ref, isCompact] as const;
}
