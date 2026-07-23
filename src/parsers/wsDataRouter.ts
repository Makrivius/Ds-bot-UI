import type {
  PlayerState,
  PlayerStateWithType,
  SearchResults,
  SearchResultsWithType,
} from '../types/Types';

interface AppDispatchers {
  setPlayerState: (state: PlayerState) => void;
  setSearchResults: (results: SearchResults) => void;
}

export function routeWsMessage(raw: unknown, dispatchers: AppDispatchers) {
  const msg = raw as { type: string };
  if (msg.type === 'searchResults') {
    dispatchers.setSearchResults(raw as SearchResultsWithType);
  } else {
    dispatchers.setPlayerState(raw as PlayerStateWithType);
  }
}
