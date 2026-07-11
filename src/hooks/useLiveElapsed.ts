import { useEffect, useRef, useState } from 'react';

export function useLiveElapsed(
  positionMs: number,
  paused: boolean,
  trackId: string | undefined,
) {
  const [elapsed, setElapsed] = useState(positionMs);
  const baseRef = useRef({ positionMs, at: Date.now() });
  const pendingSeekRef = useRef<number | null>(null);
  const pausedRef = useRef(paused);
  const trackIdRef = useRef(trackId);

  // Hard reset whenever the track itself changes, before anything else runs
  useEffect(() => {
    if (trackId !== trackIdRef.current) {
      trackIdRef.current = trackId;
      pendingSeekRef.current = null;
      baseRef.current = { positionMs, at: Date.now() };
      setElapsed(positionMs);
    }
  }, [trackId, positionMs]);

  useEffect(() => {
    const wasPaused = pausedRef.current;
    pausedRef.current = paused;

    if (paused) {
      setElapsed(baseRef.current.positionMs);
    } else if (wasPaused && !paused) {
      baseRef.current = { positionMs: elapsed, at: Date.now() };
    }
  }, [paused]);

  useEffect(() => {
    if (trackId !== trackIdRef.current) return; // already handled by the track-change effect above

    if (pendingSeekRef.current !== null) {
      const closeEnough = Math.abs(positionMs - pendingSeekRef.current) < 1500;
      if (!closeEnough) return;
      pendingSeekRef.current = null;
    }
    baseRef.current = { positionMs, at: Date.now() };
    if (pausedRef.current) {
      setElapsed(positionMs);
    }
  }, [positionMs, trackId]);

  useEffect(() => {
    const t = setInterval(() => {
      if (pausedRef.current) return;
      setElapsed(
        baseRef.current.positionMs + (Date.now() - baseRef.current.at),
      );
    }, 250);
    return () => clearInterval(t);
  }, []);

  const registerSeek = (targetMs: number) => {
    pendingSeekRef.current = targetMs;
    baseRef.current = { positionMs: targetMs, at: Date.now() };
    setElapsed(targetMs);
  };

  return [elapsed, registerSeek] as const;
}
