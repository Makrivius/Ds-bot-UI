import React, { useEffect, useRef, useState } from 'react';

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';

import { CSS } from '@dnd-kit/utilities';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

import {
  TbArrowsShuffle,
  TbDots,
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
  TbPlayerSkipBackFilled,
  TbPlayerSkipForwardFilled,
  TbRepeat,
  TbRepeatOff,
  TbRepeatOnce,
} from 'react-icons/tb';

import Icon from '../IconsManager';
import Marquee from '../components/marquee.tsx';
import {
  currentTrack,
  type Command,
  type PlayerState,
  type TrackDTO,
} from '../types/Types';
import { useImagePalette } from '../hooks/useImagePalette.ts';
import Search from '../components/Search.tsx';
import { useAdaptiveImage } from '../hooks/useAdaptiveImage.ts';
import { useWsPlayer } from '../hooks/useWsPlayer.ts';
import { useLiveElapsed } from '../hooks/useLiveElapsed.ts';

// ---------------------------------------------------------------------------
// className helper — keeps conditional Tailwind classes readable.
// ---------------------------------------------------------------------------
export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

// Shared panel style — every bordered "card" in the layout stays consistent.
// Non-text UI boundary, so AA's 3:1 is the relevant bar here.
const PANEL =
  'border border-[color-mix(in_oklab,var(--color-secondary)_70%,var(--color-primary))] rounded-xl relative z-10';

function MusicPlayerInfo({
  state,
  send,
  albumArtRef,
  heroSrc,
}: {
  state: PlayerState;
  send: (cmd: Command) => void;
  albumArtRef: React.RefObject<HTMLImageElement | null>;
  heroSrc: string | undefined;
}) {
  const liveElapsed = useLiveElapsed(state.positionMs, state.paused);

  return (
    <div className="min-w-0 flex flex-col gap-4">
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <div
          className={cx(
            PANEL,
            'flex items-center justify-between px-4 py-3 min-w-0',
          )}
        >
          <div className="text-sm font-medium truncate">
            {state.channelName ?? 'Not playing'}
          </div>
          <button className="text-gray-300 shrink-0 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 rounded-full transition-colors">
            <Icon icon={TbDots} />
          </button>
        </div>

        <div className={cx(PANEL, 'flex-1 min-h-0 min-w-0 overflow-hidden')}>
          <Search
            send={send}
            albumArtRef={albumArtRef}
            coverSrc={heroSrc}
            currentTrack={currentTrack(state)}
            marquee={
              <Marquee
                text={
                  currentTrack(state)
                    ? `${currentTrack(state)?.title} - ${currentTrack(state)?.author ?? 'Unknown artist'}`
                    : 'Nothing playing'
                }
              />
            }
          />
        </div>

        <Timeline
          position={liveElapsed}
          duration={currentTrack(state)?.durationMs ?? 0}
          paused={state.paused}
          send={send}
        />
        <MusicPlayerControls
          state={state}
          liveElapsed={liveElapsed}
          send={send}
        />
      </div>
    </div>
  );
}

function Timeline({
  position,
  duration,
  paused,
  send,
}: {
  position: number;
  duration: number;
  paused: boolean;
  send: (cmd: Command) => void;
}) {
  const [localPosition, setLocalPosition] = useState<number>(position);
  const [dragging, setDragging] = useState(false);
  const pendingSeekRef = useRef<number | null>(null);

  useEffect(() => {
    if (dragging) return;

    if (pendingSeekRef.current !== null) {
      // ignore stale server updates until the real post-seek value arrives
      // "arrived" = server's position is within ~1.5s of what we asked for
      const closeEnough = Math.abs(position - pendingSeekRef.current) < 1500;
      if (!closeEnough) return;
      pendingSeekRef.current = null;
    }

    setLocalPosition(position);
  }, [position, dragging]);

  const fmt = (ms: number) => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  return (
    <div className="w-full relative z-10">
      <input
        type="range"
        min={0}
        max={duration}
        value={localPosition}
        onChange={(e) => setLocalPosition(Number(e.target.value))}
        onMouseDown={() => setDragging(true)}
        onMouseUp={(e) => {
          const seekTo = Number((e.target as HTMLInputElement).value);
          setDragging(false);
          setLocalPosition(seekTo); // show it immediately, optimistic
          pendingSeekRef.current = seekTo; // and remember we're waiting for confirmation
          send({ type: 'seek', positionMs: seekTo });
        }}
        className="w-full accent-(--color-primary)"
      />
      <div className="flex justify-between text-xs text-gray-400">
        <span>{fmt(localPosition)}</span>
        <span>{fmt(duration)}</span>
      </div>
    </div>
  );
}

function MusicPlayerControls({
  state,
  liveElapsed,
  send,
}: {
  state: PlayerState;
  liveElapsed: number;
  send: (cmd: Command) => void;
}) {
  const repeatIcon =
    state.repeat === 'track'
      ? TbRepeatOnce
      : state.repeat === 'queue'
        ? TbRepeat
        : TbRepeatOff;

  const repeatIsActive = state.repeat !== 'off';

  // Active state reuses primary + its guaranteed-AAA text pairing.
  // Idle state uses a pre-vetted neutral instead of a hand-picked hex.
  const toggleButton = (active: boolean) =>
    cx(
      'p-2 rounded-full transition-all duration-150 active:scale-90',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/60',
      active
        ? 'text-[var(--color-on-primary)] bg-[var(--color-primary)] hover:brightness-110'
        : 'text-gray-400 hover:text-white hover:bg-white/5',
    );

  return (
    <div
      className={cx(PANEL, 'flex items-center justify-center gap-1 px-4 py-3')}
    >
      <button
        onClick={() => send({ type: 'shuffle' })}
        aria-pressed={state.shuffle}
        className={toggleButton(state.shuffle)}
      >
        <Icon icon={TbArrowsShuffle} />
      </button>

      <button
        onClick={() => send({ type: 'prev' })}
        disabled={liveElapsed < 3000 && state.currentIndex === 0}
        className="p-2 rounded-full text-gray-300 active:scale-85 hover:text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
      >
        <Icon icon={TbPlayerSkipBackFilled} />
      </button>

      <button
        onClick={() => send({ type: state.paused ? 'resume' : 'pause' })}
        className="p-3 rounded-full text-(--color-on-primary) bg-(--color-primary) hover:brightness-110 hover:scale-115 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black transition-all duration-150"
      >
        <Icon icon={state.paused ? TbPlayerPlayFilled : TbPlayerPauseFilled} />
      </button>

      <button
        onClick={() => send({ type: 'next' })}
        disabled={state.currentIndex === state.queue.length - 1}
        className="p-2 rounded-full text-gray-300 active:scale-85 hover:text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
      >
        <Icon icon={TbPlayerSkipForwardFilled} />
      </button>

      <button
        onClick={() => send({ type: 'repeat' })}
        className={toggleButton(repeatIsActive)}
      >
        <Icon icon={repeatIcon} />
      </button>
    </div>
  );
}

function SortableTrack({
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
  } = useSortable({ id: track.id });

  const [loaded, setLoaded] = useState(false);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const fmt = (ms: number) => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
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

function MusicPlayerQueue({
  state,
  send,
}: {
  state: PlayerState;
  send: (cmd: Command) => void;
}) {
  const [queue, setQueue] = useState(state.queue);

  useEffect(() => {
    setQueue(state.queue);
  }, [state.queue]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = queue.findIndex((t) => t.id === active.id);
    const newIndex = queue.findIndex((t) => t.id === over.id);
    const reordered = arrayMove(queue, oldIndex, newIndex);

    setQueue(reordered);
    send({
      type: 'reorder',
      trackIds: JSON.stringify(reordered.map((t) => t.id)),
    });
  }

  return (
    <div className={cx(PANEL, 'min-w-0 flex flex-col p-4 gap-3 min-h-0')}>
      <div className="flex justify-between items-center min-w-0 shrink-0">
        <h1 className="font-bold truncate">Queue</h1>
        <span className="text-xs text-gray-400 shrink-0">
          {queue.length} Tracks
        </span>
      </div>
      <div className="overflow-y-auto min-h-0 flex flex-1 flex-col gap-1">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis]}
        >
          <SortableContext
            items={queue.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            {queue.map((track, i) => (
              <SortableTrack
                key={track.id}
                track={track}
                index={i}
                isCurrent={i === state.currentIndex}
                onJump={() => send({ type: 'jump', index: i })}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}

export default function MusicPlayer() {
  const [state, send] = useWsPlayer('1021059231165710376');

  // Sample DELETE
  useEffect(() => {
    console.log('STATE CHANGED', state);
  }, [state]);

  const albumArtRef = useRef<HTMLImageElement>(null);
  const heroSrc = useAdaptiveImage(currentTrack(state)?.artwork);
  const palette = useImagePalette(albumArtRef, heroSrc);

  return (
    <div
      className="MusicPlayer relative p-6 grid grid-cols-[2fr_1fr] gap-3 h-full min-w-0 overflow-hidden"
      style={
        {
          '--color-primary': palette.primary,
          '--color-secondary': palette.secondary,
          '--color-on-primary': palette.textOnPrimary,
          // Tinted overlay, not a solid recolor — sits *behind* the panels
          // (z-index 0, panels are z-10) so the near-black base underneath
          // still carries all the gray/white text contrast. This is what
          // makes the content area feel "themed" instead of static, without
          // touching any of the AAA guarantees above.
          backgroundImage: `
            radial-gradient(120% 120% at 0% 0%, color-mix(in srgb, var(--color-primary) 90%, transparent), color-mix(in srgb, var(--color-secondary) 35%, transparent) 95%),
            radial-gradient(120% 120% at 100% 100%, color-mix(in srgb, var(--color-secondary) 16%, transparent), transparent 55%)
          `,
        } as React.CSSProperties
      }
    >
      {/* Left — player side */}
      <MusicPlayerInfo
        state={state}
        send={send}
        albumArtRef={albumArtRef}
        heroSrc={heroSrc}
      />
      {/* Right — queue side */}
      <MusicPlayerQueue state={state} send={send} />
    </div>
  );
}
