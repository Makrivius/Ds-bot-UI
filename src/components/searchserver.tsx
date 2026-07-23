import { TbPlus } from 'react-icons/tb';

import Icon from '../IconsManager';
import type { Command, TrackDTO } from '../types/Types';

// export async function searchTracks(query: string): Promise<TrackDTO[]> {
//   await new Promise((resolve) => setTimeout(resolve, 350));
//   return results.filter((t) =>
//     `${t.title} ${t.author}`.toLowerCase().includes(query.toLowerCase()),
//   );
// }
// export function searchTracks(query: string): TrackDTO[] {
//   const results: TrackDTO[] = [];

//   return results.filter((t) =>
//     `${t.title} ${t.author}`.toLowerCase().includes(query.toLowerCase()),
//   );
// }

export function fmt(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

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
        className="p-1.5 rounded-full text-[var(--color-on-primary)] bg-[var(--color-primary)] hover:brightness-110 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/60 transition-all shrink-0"
      >
        <Icon icon={TbPlus} />
      </button>
    </div>
  );
}
