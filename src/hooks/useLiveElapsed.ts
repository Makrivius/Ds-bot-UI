import { useEffect, useRef, useState } from 'react';

export function useLiveElapsed(positionMs: number, paused: boolean) {
  const [elapsed, setElapsed] = useState(positionMs);
  const baseRef = useRef({ positionMs, at: Date.now() });

  useEffect(() => {
    baseRef.current = { positionMs, at: Date.now() };
    setElapsed(positionMs);
  }, [positionMs]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setElapsed(
        baseRef.current.positionMs + (Date.now() - baseRef.current.at),
      );
    }, 250);
    return () => clearInterval(t);
  }, [paused]);
  return elapsed;
}
