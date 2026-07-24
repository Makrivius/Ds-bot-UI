import { useSortable } from '@dnd-kit/sortable';
import type { TrackDTO } from '../types/Types';
import { useRef, useState } from 'react';
import { useAdaptiveImage } from '../hooks/useAdaptiveImage';
import { cx } from '../utils/utils';
import Icon from '../IconsManager';
import { TbPlayerPlayFilled, TbTrash } from 'react-icons/tb';
import { fmt } from '../utils/time';
import { CSS } from '@dnd-kit/utilities';

// How far (px) the row must be dragged left before the delete button
// is considered "revealed" and stays open on release.
const REVEAL_THRESHOLD = 64;
// Width of the fully-revealed delete button, also the max drag distance.
const MAX_SWIPE = 88;

export default function SortableTrack({
  track,
  index,
  isCurrent,
  onJump,
  onRemove,
}: {
  track: TrackDTO;
  index: number;
  isCurrent: boolean;
  onJump: () => void;
  onRemove: () => void;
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

  // Swipe-to-reveal state, independent of dnd-kit's vertical drag.
  const [swipeX, setSwipeX] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const swipeAxis = useRef<'horizontal' | 'vertical' | null>(null);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const heroSrc = useAdaptiveImage(track.artwork);

  function handlePointerDown(e: React.PointerEvent) {
    // Only left-button / primary touch, and only start tracking, don't
    // commit to horizontal vs vertical yet.
    swipeStart.current = { x: e.clientX, y: e.clientY };
    swipeAxis.current = null;
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!swipeStart.current) return;

    const dx = e.clientX - swipeStart.current.x;
    const dy = e.clientY - swipeStart.current.y;

    if (swipeAxis.current === null) {
      // Decide the gesture's axis once movement is unambiguous;
      // small jitter below 6px is ignored either way.
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      swipeAxis.current =
        Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
    }

    if (swipeAxis.current !== 'horizontal') return;

    // Only allow swiping left (negative dx) to reveal; clamp the range.
    const next = Math.min(
      0,
      Math.max(-MAX_SWIPE, dx + (revealed ? -REVEAL_THRESHOLD : 0)),
    );
    setSwipeX(next);
  }

  function handlePointerUp() {
    if (swipeAxis.current === 'horizontal') {
      const shouldReveal = swipeX <= -REVEAL_THRESHOLD / 2;
      setRevealed(shouldReveal);
      setSwipeX(shouldReveal ? -REVEAL_THRESHOLD : 0);
    }
    swipeStart.current = null;
    swipeAxis.current = null;
  }

  function closeSwipe() {
    setRevealed(false);
    setSwipeX(0);
  }

  // Only forward dnd-kit's drag listeners when the current gesture isn't
  // a horizontal swipe, so the two interactions don't fight each other.
  const dragListeners = swipeAxis.current === 'horizontal' ? {} : listeners;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cx(
        'relative overflow-hidden rounded-lg',
        isDragging && 'opacity-50',
      )}
    >
      {/* Delete button revealed behind the row */}
      <button
        onClick={() => {
          closeSwipe();
          onRemove();
        }}
        aria-label={`Remove ${track.title} from queue`}
        className="absolute inset-y-0 right-0 w-[88px] flex items-center justify-center bg-red-500/90 text-white rounded-r-lg"
      >
        <Icon icon={TbTrash} size={18} />
      </button>

      <div
        {...attributes}
        {...dragListeners}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={() => {
          if (revealed) {
            closeSwipe();
            return;
          }
          onJump();
        }}
        style={{
          transform: `translateX(${swipeX}px)`,
          transition: swipeStart.current ? 'none' : 'transform 200ms ease-out',
        }}
        className={cx(
          'relative flex items-center gap-2 p-2 rounded-lg cursor-pointer select-none border bg-[--color-secondary]',
          'touch-pan-y', // allow vertical page scroll to pass through while we own horizontal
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
            src={heroSrc}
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
        {/* Explicit delete affordance for mouse users (no swipe on desktop) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label={`Remove ${track.title} from queue`}
          className="shrink-0 p-1 rounded-full text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/60"
        >
          <Icon icon={TbTrash} size={14} />
        </button>
      </div>
    </div>
  );
}
