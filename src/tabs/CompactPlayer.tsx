import type { RefObject } from 'react';
import Marquee from '../components/marquee';
import Icon from '../IconsManager';
import {
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
  TbPlayerSkipBackFilled,
  TbPlayerSkipForwardFilled,
} from 'react-icons/tb';
import { currentTrack, type Command, type PlayerState } from '../types/Types';
import { cx } from '../utils/utils';

/**
 * Compact layout used when the embedding surface (e.g. the Discord activity
 * panel) is too narrow for the full search + queue + timeline layout.
 * Shows just the album art, title/artist, and transport controls.
 */
export default function CompactPlayer({
  state,
  send,
  albumArtRef,
  heroSrc,
}: {
  state: PlayerState;
  send: (cmd: Command) => void;
  albumArtRef: RefObject<HTMLImageElement | null>;
  heroSrc: string | undefined;
}) {
  const track = currentTrack(state);

  return (
    <div className="flex items-center gap-3 p-3 w-full min-w-0">
      <img
        ref={albumArtRef}
        crossOrigin="anonymous"
        decoding="async"
        fetchPriority="high"
        src={heroSrc}
        className="w-12 h-12 rounded-lg shadow-lg shadow-black/40 object-cover shrink-0"
      />

      <div className="flex flex-col min-w-0 flex-1 select-none">
        <span className="min-w-0 text-sm font-semibold text-white truncate block leading-tight">
          <Marquee text={track?.title || 'Unknown Title'} />
        </span>
        <span className="min-w-0 text-xs text-gray-400 block mt-0.5 leading-tight">
          <Marquee text={track?.author || 'Unknown Artist'} />
        </span>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        <button
          onClick={() => send({ type: 'prev' })}
          className="p-1.5 rounded-full text-gray-300 active:scale-85 hover:text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 transition-colors"
          aria-label="Previous"
        >
          <Icon icon={TbPlayerSkipBackFilled} size={16} />
        </button>

        <button
          onClick={() => send({ type: state.paused ? 'resume' : 'pause' })}
          className={cx(
            'p-2 rounded-full text-(--color-on-primary) bg-(--color-primary)',
            'hover:brightness-110 active:scale-95 focus-visible:outline-none',
            'focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 transition-all',
          )}
          aria-label={state.paused ? 'Play' : 'Pause'}
        >
          <Icon
            icon={state.paused ? TbPlayerPlayFilled : TbPlayerPauseFilled}
            size={16}
          />
        </button>

        <button
          onClick={() => send({ type: 'next' })}
          disabled={state.currentIndex === state.queue.length - 1}
          className="p-1.5 rounded-full text-gray-300 active:scale-85 hover:text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
          aria-label="Next"
        >
          <Icon icon={TbPlayerSkipForwardFilled} size={16} />
        </button>
      </div>
    </div>
  );
}
