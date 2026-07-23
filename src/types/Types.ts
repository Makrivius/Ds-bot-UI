// Command types
export type Command = { type: string; [key: string]: string | number };
// Tracks types
export interface Artwork {
  low: string;
  high: string;
  highDef: string;
}
export interface TrackDTO {
  id: string;
  queueId: string;
  title: string;
  author: string;
  durationMs: number;
  artwork: { low: string; high: string; highDef: string } | null;
}
// WebSocket data types
export interface PlayerState {
  channelName: string;
  positionMs: number;
  paused: boolean;
  shuffle: boolean;
  repeat: 'off' | 'track' | 'queue';
  queue: TrackDTO[];
  currentIndex: number;
}
export type PlayerStateWithType = PlayerState & { type: 'state' };

export interface SearchResults {
  results: TrackDTO[];
}
export type SearchResultsWithType = SearchResults & { type: 'searchResults' };

// Initials
export const initialPlayerState: PlayerState = {
  channelName: '',
  positionMs: 0,
  paused: true,
  shuffle: false,
  repeat: 'off',
  queue: [],
  currentIndex: 0,
};

// Functions
export function currentTrack(state: PlayerState): TrackDTO | undefined {
  if (state.queue === undefined) return undefined;
  return state.queue[state.currentIndex];
}
