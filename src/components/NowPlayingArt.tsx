import type { RefObject } from 'react';
import type { TrackDTO } from '../types/Types';
import { cx } from '../utils/utils';
import Marquee from './marquee';
import Icon from '../IconsManager';
import { TbPlayerPlayFilled } from 'react-icons/tb';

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
  if (!collapsed) {
    return (
      <div className="contents pointer-events-none">
        <img
          ref={albumArtRef}
          crossOrigin="anonymous"
          decoding="async"
          fetchPriority="high"
          src={coverSrc}
          onClick={onArtClick}
          className="rounded-lg shadow-lg shadow-black/40 object-cover shrink-0 cursor-pointer pointer-events-auto aspect-square w-[clamp(5rem,18vw,20rem)] hover:scale-[1.02] transition-all duration-300"
        />
      </div>
    );
  }

  return (
    <button
      onClick={onArtClick}
      aria-label={
        currentTrack
          ? `${currentTrack.title} by ${currentTrack.author ?? 'Unknown artist'} — expand player`
          : 'Expand player'
      }
      className={cx(
        'group absolute max-w-5/12 bottom-2 left-2 right-2 z-30',
        'flex items-center gap-3 text-left',
        'bg-black/40 backdrop-blur-md p-1.5 rounded-xl border border-white/5',
        'pointer-events-auto cursor-pointer select-none',
        'transition-all duration-200 ease-out',
        'hover:border-(--color-primary)/50 hover:bg-black/55',
        'active:scale-[0.97] active:duration-100',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60',
      )}
    >
      <div className="relative w-12 h-12 shrink-0">
        <img
          ref={albumArtRef}
          crossOrigin="anonymous"
          decoding="async"
          fetchPriority="high"
          src={coverSrc}
          className="w-full h-full rounded-lg shadow-lg shadow-black/40 object-cover transition-transform duration-200 group-hover:scale-105"
        />
        <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/0 group-hover:bg-black/40 transition-colors duration-200">
          <Icon
            icon={TbPlayerPlayFilled}
            size={16}
            className="text-white opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-200"
          />
        </div>
      </div>

      <div className="flex flex-col min-w-0 flex-1 pr-2 animate-fade-in">
        <span className="min-w-0 text-xs font-semibold text-white truncate block leading-tight">
          <Marquee text={currentTrack?.title || 'Unknown Title'} />
        </span>
        <span className="min-w-0 text-[10px] text-gray-400 block mt-0.5 leading-tight">
          <Marquee text={currentTrack?.author || 'Unknown Artist'} />
        </span>
      </div>
    </button>
  );
}
