import {
  TbArrowsShuffle,
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
  TbPlayerSkipBackFilled,
  TbPlayerSkipForwardFilled,
  TbRepeat,
  TbRepeatOff,
  TbRepeatOnce,
} from 'react-icons/tb';
import Icon from '../IconsManager';
import { cx } from '../utils/utils';
import type { Command, PlayerState } from '../types/Types';

export default function MusicPlayerControls({
  state,
  liveElapsed,
  send,
}: {
  state: PlayerState;
  liveElapsed: number;
  send: (cmd: Command) => void;
}) {
  const PANEL =
    'border border-[color-mix(in_oklab,var(--color-secondary)_70%,var(--color-primary))] rounded-xl relative z-10';

  const repeatIcon =
    state.repeat === 'track'
      ? TbRepeatOnce
      : state.repeat === 'queue'
        ? TbRepeat
        : TbRepeatOff;

  const repeatIsActive = state.repeat !== 'off';

  // Active state reuses primary + its guaranteed-AAA text pairing.
  // Idle state uses a pre-vetted neutral instead of a hand-picked hex.
  const toggleButton = (active: boolean) =>
    cx(
      'p-2 rounded-full transition-all duration-150 active:scale-90',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/60',
      active
        ? 'text-[var(--color-on-primary)] bg-[var(--color-primary)] hover:brightness-110'
        : 'text-gray-400 hover:text-white hover:bg-white/5',
    );

  return (
    <div
      className={cx(PANEL, 'flex items-center justify-center gap-1 px-4 py-3')}
    >
      <button
        onClick={() => send({ type: 'shuffle' })}
        aria-pressed={state.shuffle}
        className={toggleButton(state.shuffle)}
      >
        <Icon icon={TbArrowsShuffle} />
      </button>

      <button
        onClick={() => send({ type: 'prev' })}
        disabled={liveElapsed < 3000 && state.currentIndex === 0}
        className="p-2 rounded-full text-gray-300 active:scale-85 hover:text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
      >
        <Icon icon={TbPlayerSkipBackFilled} />
      </button>

      <button
        onClick={() => send({ type: state.paused ? 'resume' : 'pause' })}
        className="p-3 rounded-full text-(--color-on-primary) bg-(--color-primary) hover:brightness-110 hover:scale-115 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black transition-all duration-150"
      >
        <Icon icon={state.paused ? TbPlayerPlayFilled : TbPlayerPauseFilled} />
      </button>

      <button
        onClick={() => send({ type: 'next' })}
        disabled={state.currentIndex === state.queue.length - 1}
        className="p-2 rounded-full text-gray-300 active:scale-85 hover:text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)/60 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
      >
        <Icon icon={TbPlayerSkipForwardFilled} />
      </button>

      <button
        onClick={() => send({ type: 'repeat' })}
        className={toggleButton(repeatIsActive)}
      >
        <Icon icon={repeatIcon} />
      </button>
    </div>
  );
}
