import { TbPlus } from 'react-icons/tb';

import Icon from '../IconsManager';
import type { TrackDTO } from '../types/Types';
import { fmt } from '../utils/time';

export function SearchResultRow({
  track,
  onAdd,
}: {
  track: TrackDTO;
  onAdd: () => void;
}) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate text-white">{track.title}</div>
        <div className="text-xs text-gray-400 truncate">{track.author}</div>
      </div>
      <span className="text-xs text-gray-400 shrink-0">
        {fmt(track.durationMs)}
      </span>
      <button
        onClick={onAdd}
        aria-label={`Add ${track.title} to queue`}
        className="p-1.5 rounded-full text-(--color-on-primary) bg-(--color-primary) hover:brightness-110 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 transition-all shrink-0"
      >
        <Icon icon={TbPlus} />
      </button>
    </div>
  );
}
