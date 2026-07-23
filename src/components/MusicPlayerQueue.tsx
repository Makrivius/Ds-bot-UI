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

    const oldIndex = queue.findIndex((t) => t.queueId === active.id);
    const newIndex = queue.findIndex((t) => t.queueId === over.id);
    const reordered = arrayMove(queue, oldIndex, newIndex);

    setQueue(reordered);
    send({
      type: 'reorder',
      trackIds: JSON.stringify(reordered.map((t) => t.queueId)),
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
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
