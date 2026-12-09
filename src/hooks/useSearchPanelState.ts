import { useEffect, useState } from 'react';

export function useSearchPanelState(hasQuery: boolean) {
  const [hoveringTop, setHoveringTop] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [forceExpanded, setForceExpanded] = useState(false);

  useEffect(() => {
    if (!hasQuery) {
      setForceExpanded(false);
    }
  }, [hasQuery]);

  const searchVisible =
    inputFocused || hoveringTop || (hasQuery && !forceExpanded);
  const showResults = hasQuery && (!forceExpanded || inputFocused);
  const collapsed = hasQuery && !forceExpanded;

  return {
    hoveringTop,
    setHoveringTop,
    inputFocused,
    setInputFocused,
    forceExpanded,
    setForceExpanded,
    searchVisible,
    showResults,
    collapsed,
  };
}
