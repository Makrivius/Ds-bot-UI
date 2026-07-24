import { useEffect, useState } from 'react';
import type { Command, PlayerState } from '../types/Types';
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { cx } from '../utils/utils';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import SortableTrack from './SortableTrack';
import Icon from '../IconsManager';
import { TbTrash } from 'react-icons/tb';

export default function MusicPlayerQueue({
  state,
  send,
}: {
  state: PlayerState;
  send: (cmd: Command) => void;
}) {
  const PANEL =
    'border border-[color-mix(in_oklab,var(--color-secondary)_70%,var(--color-primary))] rounded-xl relative z-10';

  const [queue, setQueue] = useState(state.queue);
  const [confirmingFlush, setConfirmingFlush] = useState(false);

  useEffect(() => {
    setQueue(state.queue);
  }, [state.queue]);

  useEffect(() => {
    if (!confirmingFlush) return;
    const t = setTimeout(() => setConfirmingFlush(false), 3000);
    return () => clearTimeout(t);
  }, [confirmingFlush]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = queue.findIndex((t) => t.queueId === active.id);
    const newIndex = queue.findIndex((t) => t.queueId === over.id);
    const reordered = arrayMove(queue, oldIndex, newIndex);

    setQueue(reordered);
    send({
      type: 'reorder',
      trackIds: JSON.stringify(reordered.map((t) => t.queueId)),
    });
  }

  function handleRemove(queueId: string) {
    setQueue((q) => q.filter((t) => t.queueId !== queueId));
    send({ type: 'remove', queueId });
  }

  function handleFlushClick() {
    if (!confirmingFlush) {
      setConfirmingFlush(true);
      return;
    }
    setConfirmingFlush(false);
    const current = queue[state.currentIndex];
    setQueue(current ? [current] : []);
    send({ type: 'clearqueue' });
  }

  const removableCount = queue.length > 1 ? queue.length - 1 : 0;

  return (
    <div className={cx(PANEL, 'min-w-0 flex flex-col p-4 gap-3 min-h-0')}>
      <div className="flex justify-between items-center min-w-0 shrink-0">
        <h1 className="font-bold truncate">Queue</h1>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-gray-400">{queue.length} Tracks</span>
          <button
            onClick={handleFlushClick}
            disabled={removableCount === 0}
            title={
              removableCount === 0
                ? 'Nothing to clear'
                : confirmingFlush
                  ? 'Click again to confirm'
                  : 'Clear queue'
            }
            aria-label="Clear queue"
            className={cx(
              'flex items-center gap-1 text-xs px-2 py-1 rounded-md transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60',
              'disabled:opacity-30 disabled:cursor-not-allowed',
              confirmingFlush
                ? 'bg-red-500/20 text-red-400'
                : 'text-gray-400 hover:text-red-400 hover:bg-red-500/10',
            )}
          >
            <Icon icon={TbTrash} size={14} />
            {confirmingFlush && <span>Confirm?</span>}
          </button>
        </div>
      </div>
      <div className="overflow-y-auto min-h-0 flex flex-1 flex-col gap-1">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis]}
        >
          <SortableContext
            items={queue.map((t) => t.queueId)}
            strategy={verticalListSortingStrategy}
          >
            {queue.map((track, i) => (
              <SortableTrack
                key={track.queueId}
                track={track}
                index={i}
                isCurrent={i === state.currentIndex}
                onJump={() => send({ type: 'jump', index: i })}
                onRemove={() => handleRemove(track.queueId)}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
