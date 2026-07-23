import type {
  PlayerStateWithType,
  SearchResultsWithType,
} from '../types/Types';

export interface AppDispatchers {
  setPlayerState: (state: PlayerStateWithType) => void;
  setSearchResults: (results: SearchResultsWithType) => void;
  setSearchError: (message: string) => void;
}
type Handler = (raw: any, dispatchers: AppDispatchers) => void;

const handlers: Record<string, Handler> = {
  state: (raw, d) => d.setPlayerState(raw),
  searchResults: (raw, d) => d.setSearchResults(raw),
  searchError: (raw, d) => d.setSearchError(raw.message),
};

export function routeWsMessage(raw: unknown, dispatchers: AppDispatchers) {
  const msg = raw as { type: string };
  const handler = handlers[msg.type];
  if (!handler) {
    console.warn('Unhandled ws message type:', msg.type);
    return;
  }
  handler(raw, dispatchers);
}
