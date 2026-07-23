import { useEffect, useRef, useState } from 'react';
import {
  initialPlayerState,
  type Command,
  type PlayerState,
} from '../types/Types';

const RECONNECT_DELAY_MS = 1500;

export function useWsPlayer(
  guildId: string,
): [PlayerState, (cmd: Command) => void] {
  const [state, setState] = useState<PlayerState>(initialPlayerState);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let tornDown = false;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    function connect() {
      const ws = new WebSocket(
        `ws://localhost:8080/?guildId=${encodeURIComponent(guildId)}`,
      );

      ws.onmessage = (e) => {
        console.log('FROM SERVER:', JSON.parse(e.data));
        if (e.data === 'searchResults') return;
        setState(JSON.parse(e.data));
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
  }, [guildId]);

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

  return [state, send];
}
