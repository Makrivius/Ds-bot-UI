import { useEffect, useRef, useState, type RefObject } from 'react';
import { Track } from '../types/Types';
import { searchTracks } from './searchserver';
import { cx } from '../tabs/MusicPlayer';
import Icon from '../IconsManager';
import { TbLoader2, TbSearch } from 'react-icons/tb';

interface SearchProps {
  send: (cmd: string) => void;
  albumArtRef: RefObject<HTMLElement | null>;
  coverSrc: string;
  marquee: React.ReactNode;
}
export default function Search(
  send,
  albumArtRef,
  coverSrc,
  marquee,
): SearchProps {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Track[]>();
  const [loading, setLoading] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [forceExpanded, setForceExpanded] = useState(false);

  const requestId = useRef(0);

  const hasQuery = query.trim().length > 0;

  const searchVisible = hovering || inputFocused || hasQuery;
  const collapsed = hasQuery && !forceExpanded;

  useEffect(() => {
    if (!hasQuery) {
      setResults([]);
      setLoading(false);
      setForceExpanded(false);
      return;
    }
    setLoading(true);
    const thisRequest = ++requestId.current;
    const timer = setTimeout(async () => {
      const found = await searchTracks(query.trim());
      if (thisRequest === requestId.current) {
        setResults(found);
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, hasQuery]);

  return (
    <div
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className="relative w-full h-full overflow-hidden flex items-center justify-center gap-4 p-6"
    >
      <div
        className={cx(
          'absolute top-0 left-0 right-0 z-20 flex items-center gap-2 px-3 py-2',
          'border-b border-(--color-secondary)/25 bg-black/50 backdrop-blur-sm',
          'transition-all duration-200',
          searchVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-full pointer-events-none',
        )}
      >
        <Icon icon={TbSearch} className="text-gray-400 shrink-0" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setInputFocused(true)}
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
    </div>
  );
}
