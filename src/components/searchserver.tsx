import { TbPlus } from 'react-icons/tb';

import Icon from '../IconsManager';
import type { TrackDTO } from '../types/Types';

// ---------------------------------------------------------------------------
// PLACEHOLDER — swap this for the real request to your Java/Lavalink bot.
// Your existing protocol is fire-and-forget strings ('play', 'jump:2', ...),
// which doesn't carry a response. Search needs a request/response, so this
// is the one thing that has to become a real request over your WebSocket
// (correlated by a request id) or a plain HTTP call to an endpoint your bot
// exposes that proxies Lavalink's /loadtracks. Whatever transport you pick,
// keep the signature (query: string) => Promise<Track[]> so nothing that
// uses it has to change.
// ---------------------------------------------------------------------------
export async function searchTracks(query: string): Promise<TrackDTO[]> {
  await new Promise((resolve) => setTimeout(resolve, 350));
  return DEMO_RESULTS.filter((t) =>
    `${t.title} ${t.author}`.toLowerCase().includes(query.toLowerCase()),
  );
}

const DEMO_RESULTS: TrackDTO[] = [
  {
    id: 1,
    title: 'Nuvole Bianche',
    author: 'Ludovico Einaudi',
    durationMs: 353000,
  },
  {
    id: 2,
    title: 'Metroid Prime Theme',
    author: 'Kenji Yamamoto',
    durationMs: 128000,
  },
  {
    id: 3,
    title: 'Take Five',
    author: 'The Dave Brubeck Quartet',
    durationMs: 324000,
  },
];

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
