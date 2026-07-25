import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Command, TrackDTO } from '../types/Types';
import { SearchResultRow } from './SearchResultRow';
import { cx } from '../utils/utils';
import Icon from '../IconsManager';
import { TbSearch, TbLoader2 } from 'react-icons/tb';
import { useSearchPanelState } from '../hooks/useSearchPanelState';
import { NowPlayingArt } from './NowPlayingArt';

interface SearchProps {
  send: (cmd: Command) => void;
  albumArtRef: RefObject<HTMLImageElement | null>;
  coverSrc: string | undefined;
  currentTrack?: TrackDTO | null;
  marquee: React.ReactNode;
  searchResults: TrackDTO[];
}

function searchQuery(send: (cmd: Command) => void, query: string) {
  send({ type: 'search', requestId: '0', query: query });
}

export default function Search({
  send,
  albumArtRef,
  coverSrc,
  currentTrack,
  marquee,
  searchResults,
}: SearchProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const hasQuery = query.trim().length > 0;
  function handleSearchSubmit() {
    if (!hasQuery) return;
    setLoading(true);
    searchQuery(send, query.trim());
  }

  const {
    setHoveringTop,
    setInputFocused,
    setForceExpanded,
    forceExpanded,
    searchVisible,
    showResults,
    collapsed,
  } = useSearchPanelState(hasQuery);

  useEffect(() => {
    if (!hasQuery) setLoading(false);
  }, [hasQuery]);

  useEffect(() => {
    setLoading(false);
  }, [searchResults]);

  const handleArtClick = () => {
    if (!hasQuery) {
      inputRef.current?.focus();
    } else if (collapsed) {
      setForceExpanded(true);
    } else if (forceExpanded) {
      setForceExpanded(false);
    }
  };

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
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSearchSubmit();
          }}
        />
        <button
          onClick={handleSearchSubmit}
          aria-label="Search"
          title="Search"
          className="flex items-center"
        >
          <Icon icon={TbSearch} />
        </button>
        {loading && (
          <Icon
            icon={TbLoader2}
            className="animate-spin text-gray-400 shrink-0"
          />
        )}
      </div>

      {showResults && (
        <div className="bg-black/60 backdrop-blur-sm absolute inset-0 top-9 z-20 overflow-y-auto flex flex-col gap-1 p-2 pointer-events-auto">
          {searchResults?.map((track) => (
            <SearchResultRow
              key={track.id}
              track={track}
              onAdd={() => send({ type: 'enqueue', trackId: track.id })}
              onPlayNow={() => send({ type: 'playnow', trackId: track.id })}
            />
          ))}
          {!loading && searchResults?.length === 0 && (
            <div className="text-md text-gray-500 text-center py-6">
              No Results
            </div>
          )}
          {loading && (
            <div className="flex flex-col gap-1 p-2">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-2 animate-pulse"
                >
                  <div className="w-10 h-10 rounded-md bg-white/10 shrink-0" />
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="h-3 bg-white/10 rounded w-2/3" />
                    <div className="h-2.5 bg-white/10 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <NowPlayingArt
        albumArtRef={albumArtRef}
        coverSrc={coverSrc}
        collapsed={collapsed}
        onArtClick={handleArtClick}
        currentTrack={currentTrack}
      />

      {(!hasQuery || forceExpanded) && (
        <div className="flex-1 min-w-0">{marquee}</div>
      )}
    </div>
  );
}
