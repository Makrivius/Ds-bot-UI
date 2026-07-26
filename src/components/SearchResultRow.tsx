import { TbPlus } from 'react-icons/tb';

import Icon from '../IconsManager';
import type { TrackDTO } from '../types/Types';
import { fmt } from '../utils/time';
import { useAdaptiveImage } from '../hooks/useAdaptiveImage';
import Marquee from './marquee';
import { cx } from '../utils/utils';

export function SearchResultRow({
  track,
  onAdd,
  onPlayNow,
}: {
  track: TrackDTO;
  onAdd: () => void;
  onPlayNow: () => void;
}) {
  const heroSrc = useAdaptiveImage(track.artwork, 64);
  return (
    <button
      onClick={onPlayNow}
      aria-label={`Play ${track.title} now`}
      className={cx(
        'group w-full flex items-center gap-3 p-3 rounded-lg text-left',
        'transition-all duration-150 active:scale-[0.98]',
        'hover:bg-white/5 active:bg-white/10',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60',
      )}
    >
      <div className="w-14 h-14 shrink-0 rounded-md bg-white/5 overflow-hidden">
        <img
          width={56}
          height={56}
          loading="lazy"
          decoding="async"
          src={heroSrc}
          srcSet={heroSrc}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate text-white">
          <Marquee text={track.title} />
        </div>
        <div className="text-xs text-gray-400 truncate">{track.author}</div>
      </div>
      <span className="text-xs text-gray-400 shrink-0">
        {fmt(track.durationMs)}
      </span>
      <span
        onClick={(e) => {
          e.stopPropagation();
          onAdd();
        }}
        role="button"
        aria-label={`Add ${track.title} to queue`}
        title="Add to queue"
        className="p-1.5 rounded-full text-(--color-on-primary) bg-(--color-primary) hover:brightness-110 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 transition-all shrink-0"
      >
        <Icon icon={TbPlus} />
      </span>
    </button>
  );
}
