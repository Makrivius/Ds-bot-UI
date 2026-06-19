import {
  TbArrowsShuffle,
  TbDots,
  TbMusicPlus,
  TbPlayerPlay,
  TbPlayerTrackNext,
  TbPlayerTrackPrev,
  TbRepeat,
} from 'react-icons/tb';
import Icon from '../IconsManager';
import Marquee from '../components/Marquee';
import { useEffect, useState } from 'react';
import type { PlayerState } from '../types/Types';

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
            #{state.channelName ?? 'Notplaying'}
          </div>
          <button className="text-gray-400 shrink-0">
            <Icon icon={TbDots} />
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center border border-gray-700 rounded-xl p-6 min-h-0 min-w-0">
          <Marquee
            text={
              state.track
                ? `${state.track.title} - ${state.track.artist ?? 'Unknown artist'}`
                : 'Nothing playing'
            }
          />
        </div>
        <Timeline
          position={state.positionMs}
          duration={state.track?.durationMs ?? 0}
          paused={state.paused}
          send={send}
        />
        <MusicPlayerControls />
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
          send(String('seek' + (e.target as HTMLInputElement).value));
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

function MusicPlayerControls() {
  return (
    <div className=" flex border border-gray-700 rounded-xl px-4 py-3">
      <Icon icon={TbArrowsShuffle} />
      <Icon icon={TbPlayerTrackPrev} />
      <Icon icon={TbPlayerPlay} />
      <Icon icon={TbPlayerTrackNext} />
      <Icon icon={TbRepeat} />
    </div>
  );
}
function MusicPlayerQueue() {
  return (
    <div className="min-w-0 flex flex-col border border-gray-700 rounded-xl p-4 gap-3 overflow-hidden">
      <div className="flex justify-between items-center min-w-0">
        <h1 className="font-bold truncate">Up Next</h1>
        <span className="text-xs text-gray-400 shrink-0">12 Tracks</span>
      </div>
    </div>
  );
}
// DEV MOCK
const MOCK_STATE: PlayerState = {
  channelName: 'general-voice',
  track: {
    title: 'Frontier',
    artist: 'Sebastian Lague Radio',
    durationMs: 215000,
  },
  positionMs: 42000,
  paused: false,
  shuffle: false,
  repeat: 'off',
  volume: 0.8,
  queue: [],
};

export default function MusicPlayer() {
  return (
    <div className="MusicPlayer p-6 grid grid-cols-[3fr_1fr] gap-4 h-full min-w-0">
      {/* Left — player side */}
      <MusicPlayerInfo
        state={MOCK_STATE}
        send={function (): void {
          throw new Error('Function not implemented.');
        }}
      />
      {/* Right — queue side */}
      <MusicPlayerQueue />
    </div>
  );
}
