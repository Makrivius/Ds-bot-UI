import { useEffect, useRef, useState } from 'react';
import {
  initialPlayerState,
  type TrackDTO,
  type Command,
  type PlayerState,
} from '../types/Types';
import { routeWsMessage } from '../parsers/wsDataRouter';
import { isDev } from '../utils/debug';
import { proxyPath } from '../discord/proxy';

const RECONNECT_DELAY_MS = 1500;

export function useWsPlayer(
  guildId: string,
  userId?: string,
): [PlayerState, (cmd: Command) => void, TrackDTO[]] {
  const [state, setState] = useState<PlayerState>(initialPlayerState);
  const [searchResults, setSearchResults] = useState<TrackDTO[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let tornDown = false;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    function connect() {
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const params = new URLSearchParams({ guildId });
      if (userId) params.set('userId', userId);
      const ws = new WebSocket(
        `${wsProtocol}//${window.location.host}${proxyPath(`/ws?${params.toString()}`)}`,
      );

      ws.onmessage = (e) => {
        const data = JSON.parse(e.data);

        if (isDev) console.log('FROM SERVER:', data);

        routeWsMessage(data, {
          setPlayerState: setState,
          setSearchResults: (r) => setSearchResults(r.results),
          setSearchError: function (message: string): void {
            console.log('Search error! ', message);
          },
        });
      };

      ws.onerror = (e) => {
        console.error('WS error', e);
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        if (!tornDown) {
          reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
        }
      };

      wsRef.current = ws;
    }

    function start() {
      if (document.readyState === 'complete') {
        connect();
      } else {
        window.addEventListener('load', connect, { once: true });
      }
    }

    start();

    return () => {
      tornDown = true;
      clearTimeout(reconnectTimer);
      window.removeEventListener('load', connect);
      wsRef.current?.close();
    };
  }, [guildId, userId]);

  const send = (cmd: Command) => {
    // console.log(
    //   wsRef.current,
    //   wsRef.current?.readyState === WebSocket.OPEN,
    //   cmd,
    // );
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(cmd));
    }
  };

  return [state, send, searchResults];
}
