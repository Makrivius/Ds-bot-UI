export interface Artwork {
  low: string;
  high: string;
  highDef: string;
}
export interface TrackDTO {
  id: string;
  title: string;
  author: string;
  durationMs: number;
  artwork: { low: string; high: string; highDef: string } | null;
}
export interface PlayerState {
  channelName: string;
  positionMs: number;
  paused: boolean;
  shuffle: boolean;
  repeat: 'off' | 'track' | 'queue';
  queue: TrackDTO[];
  currentIndex: number;
}
export const initialPlayerState: PlayerState = {
  channelName: '',
  positionMs: 0,
  paused: true,
  shuffle: false,
  repeat: 'off',
  queue: [],
  currentIndex: -1,
};
export type PlayCommand =
  | { type: 'play' | 'pause' | 'next' | 'prev' | 'shuffle' | 'repeat' }
  | { type: 'seek'; positionMs: number };
export function currentTrack(state: PlayerState): TrackDTO | undefined {
  return state.queue[state.currentIndex];
}
