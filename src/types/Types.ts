export interface Track {
  id: number;
  artwork?: { low: string; high: string };
  title: string;
  artist: string;
  durationMs: number;
}
export interface PlayerState {
  channelName: string;
  positionMs: number;
  paused: boolean;
  shuffle: boolean;
  repeat: 'off' | 'track' | 'queue';
  queue: Track[];
  currentIndex: number;
}
export type PlayCommand =
  | { type: 'play' | 'pause' | 'next' | 'prev' | 'shuffle' | 'repeat' }
  | { type: 'seek'; positionMs: number };
