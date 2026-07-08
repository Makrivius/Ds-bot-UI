import { useCallback, useEffect, useState } from 'react';
import type { PlayerState } from '../types/Types';

// CURRENT TRACK
export const currentTrack = (s: PlayerState) => s.queue[s.currentIndex] ?? null;

const INITIAL: PlayerState = {
  channelName: 'general-voice',
  positionMs: 130000,
  paused: false,
  shuffle: false,
  repeat: 'off',
  currentIndex: 0,
  queue: [
    {
      id: 'awda',
      title: 'Invisible',
      author: 'Duran Duran',
      durationMs: 300000,
      artwork: null,
    },
    {
      id: 'kowor',
      title: 'Dream in drive',
      author: 'The Oral Cigarettes',
      durationMs: 250000,
      artwork: null,
    },
    {
      id: 'lloapao',
      title: 'In this hell',
      author: 'VAMPS',
      durationMs: 200000,
      artwork: null,
    },
  ],
};

export function useMockPlayer(): [PlayerState, (cmd: string) => void] {
  const [state, setState] = useState<PlayerState>(INITIAL);

  useEffect(() => {
    if (state.paused || !currentTrack(state)) return;

    const t = setInterval(() => {
      setState((s) => {
        const track = currentTrack(s);
        if (!track) return s;

        const next = s.positionMs + 1000;

        // if track hasn't ended
        if (next < track.durationMs) return { ...s, positionMs: next };

        if (s.repeat === 'track') {
          return { ...s, positionMs: 0 };
        }

        const hasNext = s.currentIndex + 1 < s.queue.length;

        if (hasNext) {
          return { ...s, currentIndex: s.currentIndex + 1, positionMs: 0 };
        }

        if (s.repeat === 'queue') {
          return { ...s, currentIndex: 0, positionMs: 0 };
        }

        return { ...s, positionMs: track.durationMs, paused: true };
      });
    }, 1000);

    return () => clearInterval(t);
  }, [state.paused, state.currentIndex]);

  const send = useCallback((cmd: string) => {
    setState((s) => {
      if (cmd === 'play') return { ...s, paused: false };
      if (cmd === 'pause') return { ...s, paused: true };

      if (cmd === 'shuffle') {
        console.log(!s.shuffle); // mi bamba

        return { ...s, shuffle: !s.shuffle };
      }

      if (cmd === 'repeat') {
        console.log(
          s.repeat === 'off' ? 'track' : s.repeat === 'track' ? 'queue' : 'off',
        ); //mi bamba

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

      if (cmd === 'next') {
        const next = s.currentIndex + 1;
        if (next >= s.queue.length) return s;
        return { ...s, currentIndex: next, positionMs: 0, paused: false };
      }

      if (cmd === 'prev') {
        if (s.positionMs > 3000) return { ...s, positionMs: 0 };
        const prev = s.currentIndex - 1;
        if (prev < 0) return s;
        return { ...s, currentIndex: prev, positionMs: 0, paused: false };
      }

      if (cmd.startsWith('seek:')) {
        const ms = Number(cmd.slice(5));
        if (!isNaN(ms)) return { ...s, positionMs: ms };
      }

      if (cmd.startsWith('jump:')) {
        const i = Number(cmd.slice(5));
        console.log(`Go to song number ${i}`);
        if (i >= 0 && i < s.queue.length) {
          return { ...s, currentIndex: i, positionMs: 0, paused: false };
        }
      }

      if (cmd.startsWith('reorder:')) {
        const ids: String[] = JSON.parse(cmd.slice(8));
        const reordered = ids
          .map((id) => s.queue.find((t) => t.id === id))
          .filter(Boolean) as typeof s.queue;
        const newIndex = reordered.findIndex(
          (t) => t.id === s.queue[s.currentIndex]?.id,
        );
        console.log(
          'Following reorder: ',
          reordered.map((t) => `[${t.id} ${t.title}]`),
        );
        return {
          ...s,
          queue: reordered,
          currentIndex: newIndex === -1 ? 0 : newIndex,
        };
      }

      return s;
    });
  }, []);

  return [state, send];
}
