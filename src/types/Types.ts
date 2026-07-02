export interface Track {
  id: number;
  title: string;
  artist: string;
  durationMs: number;
}
export interface PlayerState {
  channelName: string;
  track: Track | null;
  positionMs: number;
  paused: boolean;
  shuffle: boolean;
  repeat: 'off' | 'track' | 'queue';
  volume: number;
  queue: Track[];
}
export type PlayCommand =
  | { type: 'play' | 'pause' | 'next' | 'prev' | 'shuffle' | 'repeat' }
  | { type: 'seek'; positionMs: number };
