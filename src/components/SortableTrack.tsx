import { useSortable } from '@dnd-kit/sortable';
import type { TrackDTO } from '../types/Types';
import { useRef, useState } from 'react';
import { useAdaptiveImage } from '../hooks/useAdaptiveImage';
import { cx } from '../utils/utils';
import Icon from '../IconsManager';
import { TbPlayerPlayFilled, TbTrash } from 'react-icons/tb';
import { fmt } from '../utils/time';
import { CSS } from '@dnd-kit/utilities';
import Marquee from './marquee';

const REMOVE_THRESHOLD = 50;
const MAX_SWIPE = 88;
// px of movement before we commit to an axis at all
const AXIS_LOCK_DISTANCE = 6;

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
  const [swipeX, setSwipeX] = useState(0);

  const pointerDownEvent = useRef<React.PointerEvent | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const swipeAxis = useRef<'horizontal' | 'vertical' | null>(null);
  // once we decide 'vertical', we replay the original pointerdown into
  // dnd-kit so its sensor can still arm itself from that point
  const forwardedToDnd = useRef(false);
  const hadHorizontalSwipe = useRef(false);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const heroSrc = useAdaptiveImage(track.artwork, 64);

  function handlePointerDown(e: React.PointerEvent) {
    // stash the event (persist it, React pools synthetic events)
    e.persist?.();
    pointerDownEvent.current = e;
    swipeStart.current = { x: e.clientX, y: e.clientY };
    swipeAxis.current = null;
    forwardedToDnd.current = false;
    // NOTE: we do NOT call dnd-kit's onPointerDown yet — axis unknown
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!swipeStart.current) return;

    const dx = e.clientX - swipeStart.current.x;
    const dy = e.clientY - swipeStart.current.y;

    if (swipeAxis.current === null) {
      if (
        Math.abs(dx) < AXIS_LOCK_DISTANCE &&
        Math.abs(dy) < AXIS_LOCK_DISTANCE
      ) {
        return;
      }
      swipeAxis.current =
        Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';

      if (swipeAxis.current === 'horizontal') {
        e.currentTarget.setPointerCapture(e.pointerId);
      } else if (!forwardedToDnd.current && pointerDownEvent.current) {
        // vertical gesture confirmed — now hand off to dnd-kit by
        // replaying the original pointerdown it never saw
        listeners?.onPointerDown?.(pointerDownEvent.current);
        forwardedToDnd.current = true;
      }
    }

    if (swipeAxis.current !== 'horizontal') return;

    setSwipeX(Math.min(0, Math.max(-MAX_SWIPE, dx)));
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (swipeAxis.current === 'horizontal' && swipeX <= -REMOVE_THRESHOLD) {
      onRemove();
    }
    hadHorizontalSwipe.current = swipeAxis.current === 'horizontal';
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setSwipeX(0);
    swipeStart.current = null;
    swipeAxis.current = null;
  }

  const swipeProgress = Math.min(1, Math.abs(swipeX) / REMOVE_THRESHOLD);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cx(
        'relative overflow-hidden rounded-lg shrink-0',
        isDragging && 'opacity-50',
      )}
    >
      <div
        className="absolute inset-y-0 right-0 w-[88px] flex items-center justify-center bg-red-500/90 text-white rounded-r-lg"
        style={{ opacity: swipeProgress }}
      >
        <Icon icon={TbTrash} size={18} />
      </div>

      <div
        {...attributes}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={() => {
          if (hadHorizontalSwipe.current) {
            hadHorizontalSwipe.current = false;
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
          'touch-pan-y',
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
          <div className="text-sm truncate">
            <Marquee text={track.title} />
          </div>
          <div className="text-xs text-gray-400 truncate">
            <Marquee text={track.author} />
          </div>{' '}
        </div>
        <span className="text-xs text-gray-400 shrink-0">
          {fmt(track.durationMs)}
        </span>
      </div>
    </div>
  );
}
