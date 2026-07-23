import type { PlayerState, SearchResults } from '../types/Types';

interface AppDispatchers {
  setPlayerState: (state: PlayerState) => void;
  setSearchResults: (results: SearchResults) => void;
}
