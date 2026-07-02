import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlayerState } from '../types/Types';

const INITIAL: PlayerState = {
  channelName: 'general-voice',
  track: {
    id: 0,
    title: 'Invisible',
    artist: 'Duran Duran',
    durationMs: 300000,
  },
  positionMs: 130000,
  paused: false,
  shuffle: false,
  repeat: 'off',
  volume: 0.5,
  queue: [
    {
      id: 1,
      title: 'Dream in drive',
      artist: 'The Oral Cigarettes',
      durationMs: 250000,
    },
    { id: 2, title: 'In this hell', artist: 'VAMPS', durationMs: 200000 },
  ],
};

export function useMockPlayer(): [PlayerState, (cmd: string) => void] {
  const [state, setState] = useState<PlayerState>(INITIAL);

  useEffect(() => {
    if (state.paused || !state.track) return;
    const t = setInterval(() => {
      setState((s) => {
        if (!s.track) return s;
        const next = s.positionMs + 1000;
        if (next >= s.track.durationMs)
          return { ...s, positionMs: s.track.durationMs, paused: true };
        return { ...s, positionMs: next };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [state.paused, state.track]);

  const send = useCallback((cmd: string) => {
    setState((s) => {
      if (cmd === 'play') return { ...s, paused: false };
      if (cmd === 'pause') return { ...s, paused: true };
      if (cmd === 'shuffle') {
        console.log(s.shuffle); // mi bamba

        return { ...s, shuffle: !s.shuffle };
      }
      if (cmd === 'repeat') {
        console.log(s.repeat); //mi bamba

        return {
          ...s,
          repeat:
            s.repeat === 'off'
              ? 'track'
              : s.repeat === 'track'
                ? 'queue'
                : 'off',
        };
      }
      if (cmd === 'next') return { ...s, positionMs: 0 };
      if (cmd === 'prev') return { ...s, positionMs: 0 };
      if (cmd.startsWith('seek')) {
        const ms = Number(cmd.slice(4));
        if (!isNaN(ms)) return { ...s, positionMs: ms };
      }
      return s;
    });
  }, []);
  return [state, send];
}
