import { useEffect, useState } from 'react';
import type { Command } from '../types/Types';
import { fmt } from '../utils/time';

export default function Timeline({
  position,
  duration,
  send,
  onSeek,
}: {
  position: number;
  duration: number;
  send: (cmd: Command) => void;
  onSeek: (ms: number) => void;
}) {
  const [localPosition, setLocalPosition] = useState<number>(position);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!dragging) setLocalPosition(position);
  }, [position, dragging]);

  return (
    <div className="w-full relative z-10">
      <input
        type="range"
        min={0}
        max={duration}
        value={localPosition}
        onChange={(e) => setLocalPosition(Number(e.target.value))}
        onMouseDown={() => setDragging(true)}
        onMouseUp={(e) => {
          const seekTo = Number((e.target as HTMLInputElement).value);
          setDragging(false);
          setLocalPosition(seekTo);
          onSeek(seekTo);
          send({ type: 'seek', positionMs: seekTo });
        }}
        className="w-full accent-(--color-primary)"
      />
      <div className="flex justify-between text-xs text-gray-400">
        <span>{fmt(localPosition)}</span>
        <span>{fmt(duration)}</span>
      </div>
    </div>
  );
}
