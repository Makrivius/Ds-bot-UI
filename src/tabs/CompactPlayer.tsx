import type { RefObject } from 'react';
import Marquee from '../components/marquee';
import { currentTrack, type PlayerState } from '../types/Types';
import { fmt } from '../utils/time';

export default function CompactPlayer({
  state,
  liveElapsed,
  albumArtRef,
  heroSrc,
}: {
  state: PlayerState;
  liveElapsed: number;
  albumArtRef: RefObject<HTMLImageElement | null>;
  heroSrc: string | undefined;
}) {
  const track = currentTrack(state);
  const duration = track?.durationMs ?? 0;
  const progress = duration > 0 ? Math.min(1, liveElapsed / duration) : 0;

  return (
    <div className="flex items-center justify-center rounded-lg gap-3 p-3 w-full h-full min-w-0">
      <img
        ref={albumArtRef}
        crossOrigin="anonymous"
        decoding="async"
        fetchPriority="high"
        src={heroSrc}
        className="w-16 h-16 rounded-lg shadow-lg shadow-black/40 object-cover shrink-0"
      />

      <div className="flex flex-col min-w-0 max-w-[55%] select-none gap-1">
        <span className="min-w-0 text-sm font-semibold text-white truncate block leading-tight">
          <Marquee text={track?.title || 'Unknown Title'} />
        </span>
        <span className="min-w-0 text-xs text-gray-400 block leading-tight">
          <Marquee text={track?.author || 'Unknown Artist'} />
        </span>

        {/* Playback position */}
        <div className="flex items-center gap-2 mt-1">
          <div className="flex-1 h-1 rounded-full bg-(--color-secondary) overflow-hidden">
            <div
              className="h-full bg-(--color-primary) transition-[width] duration-200"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-gray-400 tabular-nums shrink-0">
            {fmt(liveElapsed)} / {fmt(duration)}
          </span>
        </div>
      </div>
    </div>
  );
}
