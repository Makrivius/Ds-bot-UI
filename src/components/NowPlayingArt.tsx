import type { RefObject } from 'react';
import type { TrackDTO } from '../types/Types';
import { cx } from '../tabs/MusicPlayer';
import Marquee from './marquee';

interface NowPlayingArtProps {
  albumArtRef: RefObject<HTMLImageElement | null>;
  coverSrc: string | undefined;
  collapsed: boolean;
  currentTrack?: TrackDTO | null;
  onArtClick: () => void;
}
export function NowPlayingArt({
  albumArtRef,
  coverSrc,
  collapsed,
  currentTrack,
  onArtClick,
}: NowPlayingArtProps) {
  return (
    <div
      className={cx(
        'transition-all duration-300 ease-out z-30 flex items-center gap-3',
        collapsed
          ? 'absolute max-w-5/12 bottom-2 left-2 right-2 bg-black/40 backdrop-blur-md p-1.5 rounded-xl border border-white/5 pointer-events-auto'
          : 'contents pointer-events-none',
      )}
    >
      <img
        ref={albumArtRef}
        crossOrigin="anonymous"
        decoding="async"
        fetchPriority="high"
        src={coverSrc}
        onClick={onArtClick}
        className={cx(
          'rounded-lg shadow-lg shadow-black/40 object-cover shrink-0 cursor-pointer pointer-events-auto',
          collapsed
            ? 'w-12 h-12 hover:scale-105 transition-transform duration-200'
            : 'aspect-square w-[clamp(5rem,18vw,20rem)] hover:scale-[1.02] transition-all duration-300',
        )}
      />

      {collapsed && (
        <div className="flex flex-col min-w-0 flex-1 pr-2 select-none animate-fade-in">
          <span className="min-w-0 text-xs font-semibold text-white truncate block leading-tight">
            <Marquee text={currentTrack?.title || 'Unknown Title'} />
          </span>
          <span className="min-w-0 text-[10px] text-gray-400 block mt-0.5 leading-tight">
            <Marquee text={currentTrack?.author || 'Unknown Artist'} />
          </span>
        </div>
      )}
    </div>
  );
}
