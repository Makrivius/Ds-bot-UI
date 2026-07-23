import { useSortable } from '@dnd-kit/sortable';
import type { TrackDTO } from '../types/Types';
import { useState } from 'react';
import { useAdaptiveImage } from '../hooks/useAdaptiveImage';
import { cx } from '../utils/utils';
import Icon from '../IconsManager';
import { TbPlayerPlayFilled } from 'react-icons/tb';
import { fmt } from '../utils/time';
import { CSS } from '@dnd-kit/utilities';

export default function SortableTrack({
  track,
  index,
  isCurrent,
  onJump,
}: {
  track: TrackDTO;
  index: number;
  isCurrent: boolean;
  onJump: () => void;
}) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: track.queueId });

  const [loaded, setLoaded] = useState(false);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const heroSrc = useAdaptiveImage(track.artwork);
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onJump}
      className={cx(
        'flex items-center gap-2 p-2 rounded-lg cursor-pointer select-none transition-colors border',
        isDragging && 'opacity-50',
        isCurrent
          ? 'bg-(--color-primary)/10 border-[color-mix(in_oklab,var(--color-secondary)_70%,var(--color-primary))] text-white'
          : 'border-transparent hover:bg-white/5 text-gray-300',
      )}
    >
      <span className="text-xs w-4 shrink-0 flex items-center justify-center">
        {isCurrent ? (
          <Icon icon={TbPlayerPlayFilled} />
        ) : (
          <span className="text-xs text-gray-400 leading-none">
            {index + 1}
          </span>
        )}
      </span>
      <div className="w-8 h-8 shrink-0 rounded-md bg-white/5 overflow-hidden">
        <img
          width={32}
          height={32}
          loading="lazy"
          decoding="async"
          src={track.artwork?.low}
          srcSet={heroSrc}
          onLoad={() => setLoaded(true)}
          className={cx(
            'w-full h-full object-cover transition-opacity duration-300',
            loaded ? 'opacity-100' : 'opacity-0',
          )}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate">{track.title}</div>
        <div className="text-xs text-gray-400 truncate">{track.author}</div>
      </div>
      <span className="text-xs text-gray-400 shrink-0">
        {fmt(track.durationMs)}
      </span>
    </div>
  );
}
