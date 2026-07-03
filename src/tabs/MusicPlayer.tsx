import { useEffect, useState } from 'react';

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
import Marquee from '../components/Marquee.tsx';
import type { PlayerState, Track } from '../types/Types';
import { currentTrack, useMockPlayer } from '../hooks/useMockPlayer';

function MusicPlayerInfo({
  state,
  send,
}: {
  state: PlayerState;
  send: (cmd: string) => void;
}) {
  return (
    <div className="min-w-0 flex flex-col gap-4">
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <div className="flex items-center justify-between px-4 py-3 border border-gray-700 rounded-xl min-w-0">
          <div className="text-sm font-medium truncate">
            #{state.channelName ?? 'Not playing'}
          </div>
          <button className="text-gray-400 shrink-0">
            <Icon icon={TbDots} />
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center border border-gray-700 rounded-xl p-6 min-h-0 min-w-0">
          <img
            width={200}
            height={200}
            src="https://i.ytimg.com/vi/sZtxukMPs7U/maxresdefault.jpg"
            className="mr-4"
          />
          <Marquee
            text={
              currentTrack(state)
                ? `${currentTrack(state)?.title} - ${currentTrack(state)?.artist ?? 'Unknown artist'}`
                : 'Nothing playing'
            }
          />
        </div>
        <Timeline
          position={state.positionMs}
          duration={currentTrack(state)?.durationMs ?? 0}
          paused={state.paused}
          send={send}
        />
        <MusicPlayerControls state={state} send={send} />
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
  send: (cmd: string) => void;
}) {
  const [localPosition, setLocalPosition] = useState<number>(position);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!dragging) setLocalPosition(position);
  }, [position, dragging]);

  useEffect(() => {
    if (paused || dragging) return;
    const t = setInterval(() => {
      setLocalPosition((p) => Math.min(p + 1000, duration));
    }, 1000);
    return () => clearInterval(t);
  }, [paused, dragging, duration]);

  const fmt = (ms: number) => {
    const s = Math.floor(ms / 1000);
    return String(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'));
  };
  return (
    <div className="w-full">
      <input
        type="range"
        min={0}
        max={duration}
        value={localPosition}
        onChange={(e) => setLocalPosition(Number(e.target.value))}
        onMouseDown={() => setDragging(true)}
        onMouseUp={(e) => {
          setDragging(false);
          send(String('seek:' + (e.target as HTMLInputElement).value));
        }}
        className="w-full"
      />
      <div className="flex justify-between text-xs">
        <span>{fmt(localPosition)}</span>
        <span>{fmt(duration)}</span>
      </div>
    </div>
  );
}

function MusicPlayerControls({
  state,
  send,
}: {
  state: PlayerState;
  send: (cmd: string) => void;
}) {
  const repeatIcon =
    state.repeat === 'track'
      ? TbRepeatOnce
      : state.repeat === 'queue'
        ? TbRepeat
        : TbRepeatOff;

  const repeatIsActive = state.repeat !== 'off';

  return (
    <div className="flex items-center justify-center gap-1 border border-gray-700 rounded-xl px-4 py-3">
      <button
        onClick={() => send('shuffle')}
        aria-pressed={state.shuffle}
        className={
          'p-2 rounded-full transition-colors duration-50 ' +
          (state.shuffle
            ? 'text-emerald-400 bg-emerald-400/10 '
            : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50 ')
        }
      >
        <Icon icon={TbArrowsShuffle} />
      </button>

      <button
        onClick={() => send('prev')}
        disabled={state.positionMs < 3000 && state.currentIndex === 0}
        className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700/50 disabled:text-gray-700 disabled:hover:text-gray-700 disabled:cursor-not-allowed"
      >
        <Icon icon={TbPlayerSkipBackFilled} />
      </button>

      <button
        onClick={() => send(state.paused ? 'play' : 'pause')}
        className="p-3 rounded-full text-white bg-blue-700 hover:scale-115 active:scale-95 transition-transform duration-50"
      >
        <Icon icon={state.paused ? TbPlayerPlayFilled : TbPlayerPauseFilled} />
      </button>

      <button
        onClick={() => send('next')}
        disabled={state.currentIndex === state.queue.length - 1}
        className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700/50"
      >
        <Icon icon={TbPlayerSkipForwardFilled} />
      </button>

      <button
        onClick={() => send('repeat')}
        className={`p-2 rounded-full transition-colors duration-150 
          ${
            repeatIsActive
              ? 'text-emerald-400 hover:bg-emerald-400/10'
              : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
          }`}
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
  track: Track;
  index: number;
  isCurrent: boolean;
  onJump: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: track.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const fmt = (ms: number) => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onJump}
      className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer select-none transition-colors
      ${isDragging ? 'opacity-50' : isCurrent ? 'bg-gray-800 text-white' : 'hover:bg-gray-800 text-gray-300'}`}
    >
      <span className="text-xs w-4 shrink-0 flex items-center justify-center">
        {isCurrent ? (
          <Icon icon={TbPlayerPlayFilled} color="#00378a" />
        ) : (
          <span className="text-xs text-gray-500 w-4 shrink-0">
            {index + 1}
          </span>
        )}
      </span>
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate">{track.title}</div>
        <div className="text-xs text-gray-500 truncate">{track.artist}</div>
      </div>
      <span className="text-xs text-gray-500 shrink-0">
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
  send: (cmd: string) => void;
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

    console.log(
      'Queue:',
      queue.map((t) => `[${t.id}] ${t.title}`),
    );

    const oldIndex = queue.findIndex((t) => t.id === active.id);
    const newIndex = queue.findIndex((t) => t.id === over.id);
    const reordered = arrayMove(queue, oldIndex, newIndex);

    setQueue(reordered);
    send('reorder:' + JSON.stringify(reordered.map((t) => t.id)));
  }

  return (
    <div className="min-w-0 flex flex-col border border-gray-700 rounded-xl p-4 gap-3 min-h-0">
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
                onJump={() => send('jump:' + i)}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}

export default function MusicPlayer() {
  const [state, send] = useMockPlayer();
  return (
    <div className="MusicPlayer p-6 grid grid-cols-[3fr_1fr] gap-4 h-full min-w-0">
      {/* Left — player side */}
      <MusicPlayerInfo state={state} send={send} />
      {/* Right — queue side */}
      <MusicPlayerQueue state={state} send={send} />
    </div>
  );
}
