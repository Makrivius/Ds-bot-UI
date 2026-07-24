import React, { useEffect, useRef } from 'react';

import { TbDots } from 'react-icons/tb';

import Icon from '../IconsManager';
import Marquee from '../components/marquee.tsx';
import {
  currentTrack,
  type Command,
  type PlayerState,
  type TrackDTO,
} from '../types/Types';
import { cx } from '../utils/utils.ts';
import { useImagePalette } from '../hooks/useImagePalette.ts';
import Search from '../components/Search.tsx';
import { useAdaptiveImage } from '../hooks/useAdaptiveImage.ts';
import { useWsPlayer } from '../hooks/useWsPlayer.ts';
import { useLiveElapsed } from '../hooks/useLiveElapsed.ts';
import { isDev } from '../utils/debug.ts';
import Timeline from '../components/Timeline.tsx';
import MusicPlayerControls from '../components/MusicPlayerControls.tsx';
import MusicPlayerQueue from '../components/MusicPlayerQueue.tsx';
import { useIsCompact } from '../hooks/useIsCompact.ts';
import CompactPlayer from './CompactPlayer.tsx';

// Shared panel style — every bordered "card" in the layout stays consistent.
// Non-text UI boundary, so AA's 3:1 is the relevant bar here.
const PANEL =
  'border border-[color-mix(in_oklab,var(--color-secondary)_70%,var(--color-primary))] rounded-xl relative z-10';

function MusicPlayerInfo({
  state,
  send,
  albumArtRef,
  heroSrc,
  searchResults,
}: {
  state: PlayerState;
  send: (cmd: Command) => void;
  albumArtRef: React.RefObject<HTMLImageElement | null>;
  heroSrc: string | undefined;
  searchResults: TrackDTO[];
}) {
  const [liveElapsed, registerSeek] = useLiveElapsed(
    state.positionMs,
    state.paused,
    state.queue[state.currentIndex]?.queueId ?? null,
  );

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
            searchResults={searchResults}
          />
        </div>

        <Timeline
          position={liveElapsed}
          duration={currentTrack(state)?.durationMs ?? 0}
          send={send}
          onSeek={registerSeek}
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

export default function MusicPlayer({ guildId }: { guildId: string }) {
  const [state, send, searchResults] = useWsPlayer(guildId);

  // State log
  useEffect(() => {
    if (isDev) console.log('STATE CHANGED', state);
  }, [state]);

  const albumArtRef = useRef<HTMLImageElement>(null);
  const heroSrc = useAdaptiveImage(currentTrack(state)?.artwork);
  const palette = useImagePalette(albumArtRef, heroSrc);

  // Compact mode
  const [containerRef, isCompact] = useIsCompact(420);

  const themeStyle = {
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
  } as React.CSSProperties;

  if (isCompact) {
    return (
      <div
        ref={containerRef}
        className={cx(
          PANEL,
          'MusicPlayer relative h-full min-w-0 overflow-hidden',
        )}
        style={themeStyle}
      >
        <CompactPlayer
          state={state}
          send={send}
          albumArtRef={albumArtRef}
          heroSrc={heroSrc}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="MusicPlayer relative p-6 grid grid-cols-[2fr_1fr] gap-3 h-full min-w-0 overflow-hidden"
      style={themeStyle}
    >
      {/* Left — player side */}
      <MusicPlayerInfo
        state={state}
        send={send}
        albumArtRef={albumArtRef}
        heroSrc={heroSrc}
        searchResults={searchResults}
      />
      {/* Right — queue side */}
      <MusicPlayerQueue state={state} send={send} />
    </div>
  );
}
