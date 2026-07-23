import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Command, TrackDTO } from '../types/Types';
import { SearchResultRow } from './searchserver';
import { cx } from '../tabs/MusicPlayer';
import Icon from '../IconsManager';
import { TbSearch, TbLoader2 } from 'react-icons/tb';
import Marquee from './marquee';

interface SearchProps {
  send: (cmd: Command) => void;
  albumArtRef: RefObject<HTMLImageElement | null>;
  coverSrc: string | undefined;
  marquee: React.ReactNode;
  currentTrack?: TrackDTO | null;
}

function searchQuery(send: (cmd: Command) => void, query: string) {
  send({ type: 'search', requestId: '0', query: query });
}

export function getSearchResults(data: any) {
  const results: TrackDTO[] = data.results;

  return results.filter((t) =>
    `${t.title} ${t.author}`.toLowerCase().includes(data.toLowerCase()),
  );
}

export default function Search({
  send,
  albumArtRef,
  coverSrc,
  marquee,
  currentTrack,
}: SearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TrackDTO[]>();
  const [loading, setLoading] = useState(false);
  const [hoveringTop, setHoveringTop] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [forceExpanded, setForceExpanded] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);

  const hasQuery = query.trim().length > 0;

  const searchVisible =
    inputFocused || hoveringTop || (hasQuery && !forceExpanded);

  const showResults = hasQuery && (!forceExpanded || inputFocused);

  const collapsed = hasQuery && !forceExpanded;

  useEffect(() => {
    if (!hasQuery) {
      setResults([]);
      setLoading(false);
      setForceExpanded(false);
      return;
    }
    setLoading(true);
    // const thisRequest = ++requestId.current;
    // const timer = setTimeout(async () => {
    //   const found = searchTracks(query.trim());
    //   if (thisRequest === requestId.current) {
    //     setResults(found);
    //     setLoading(false);
    //   }
    // }, 300);
    // return () => clearTimeout(timer);
    searchQuery(send, query.trim());
  }, [query, hasQuery]);

  return (
    <div className="relative w-full h-full min-w-0 overflow-hidden flex items-center justify-center gap-4 p-6">
      <div
        onMouseEnter={() => setHoveringTop(true)}
        onMouseLeave={() => setHoveringTop(false)}
        className="absolute top-0 left-0 right-0 h-12 z-10"
      />

      <div
        onMouseEnter={() => setHoveringTop(true)}
        onMouseLeave={() => setHoveringTop(false)}
        className={cx(
          'absolute top-0 left-0 right-0 z-50 flex items-center gap-2 px-3 py-2',
          'border-b border-(--color-secondary)/25 bg-black/50 backdrop-blur-sm',
          'transition-all duration-200 pointer-events-auto',
          searchVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-full pointer-events-none',
        )}
      >
        <Icon icon={TbSearch} className="text-gray-400 shrink-0" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            setInputFocused(true);
            setForceExpanded(false);
          }}
          onBlur={() => setInputFocused(false)}
          placeholder="Search for a track..."
          className="bg-transparent outline-none text-sm flex-1 min-w-0 placeholder:text-gray-500"
        />
        {loading && (
          <Icon
            icon={TbLoader2}
            className="animate-spin text-gray-400 shrink-0"
          />
        )}
      </div>

      {showResults && (
        <div className="bg-black/60 backdrop-blur-sm absolute inset-0 top-9 z-20 overflow-y-auto flex flex-col gap-1 p-2 pointer-events-auto">
          {results?.map((track) => (
            <SearchResultRow
              key={track.id}
              track={track}
              onAdd={() => send({ type: 'enqueue', trackId: track.id })}
            />
          ))}
          {!loading && results?.length === 0 && (
            <div className="text-md text-gray-500 text-center py-6">
              No Results
            </div>
          )}
        </div>
      )}

      <div
        className={cx(
          'transition-all duration-300 ease-out z-30 flex items-center gap-3',
          collapsed
            ? 'absolute max-w-5/12 bottom-2 left-2 right-2 bg-black/40 backdrop-blur-md p-1.5 rounded-xl border border-white/5 pointer-events-auto'
            : 'contents pointer-events-none',
        )}
      >
        <img
          ref={albumArtRef}
          crossOrigin="anonymous"
          decoding="async"
          fetchPriority="high"
          src={coverSrc}
          onClick={() => {
            if (!hasQuery) {
              inputRef.current?.focus();
            } else if (collapsed) {
              setForceExpanded(true);
            } else if (forceExpanded) {
              setForceExpanded(false);
            }
          }}
          className={cx(
            'rounded-lg shadow-lg shadow-black/40 object-cover shrink-0 cursor-pointer pointer-events-auto',
            collapsed
              ? 'w-12 h-12 hover:scale-105 transition-transform duration-200'
              : 'aspect-square w-[clamp(5rem,18vw,20rem)] hover:scale-[1.02] transition-all duration-300',
          )}
        />

        {collapsed && (
          <div className="flex flex-col min-w-0 flex-1 pr-2 select-none animate-fade-in">
            <span className="min-w-0 text-xs font-semibold text-white truncate block leading-tight">
              <Marquee text={currentTrack?.title || 'Unknown Title'} />
            </span>
            <span className="min-w-0 text-[10px] text-gray-400 block mt-0.5 leading-tight">
              <Marquee text={currentTrack?.author || 'Unknown Artist'} />
            </span>
          </div>
        )}
      </div>

      {(!hasQuery || forceExpanded) && (
        <div className="flex-1 min-w-0">{marquee}</div>
      )}
    </div>
  );
}
