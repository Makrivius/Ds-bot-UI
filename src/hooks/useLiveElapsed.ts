import { useEffect, useRef, useState } from 'react';

export function useLiveElapsed(positionMs: number, paused: boolean) {
  const [elapsed, setElapsed] = useState(positionMs);
  const baseRef = useRef({ positionMs, at: Date.now() });
  const pendingSeekRef = useRef<number | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused) {
      // freeze immediately at current known position, no more drifting
      setElapsed(baseRef.current.positionMs);
    }
  }, [paused]);

  useEffect(() => {
    if (pendingSeekRef.current !== null) {
      const closeEnough = Math.abs(positionMs - pendingSeekRef.current) < 1500;
      if (!closeEnough) return;
      pendingSeekRef.current = null;
    }
    baseRef.current = { positionMs, at: Date.now() };
    if (pausedRef.current) {
      setElapsed(positionMs); // paused: snap directly, no ticking
    }
  }, [positionMs]);

  useEffect(() => {
    const t = setInterval(() => {
      if (pausedRef.current) return; // guard INSIDE the tick, not just on mount
      setElapsed(
        baseRef.current.positionMs + (Date.now() - baseRef.current.at),
      );
    }, 250);
    return () => clearInterval(t);
  }, []); // ONE interval for the component's whole life, never restarts

  const registerSeek = (targetMs: number) => {
    pendingSeekRef.current = targetMs;
    baseRef.current = { positionMs: targetMs, at: Date.now() };
    setElapsed(targetMs);
  };

  return [elapsed, registerSeek] as const;
}
