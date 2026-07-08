import { useEffect, useRef, useState } from 'react';
import { initialPlayerState, type PlayerState } from '../types/Types';

const RECONNECT_DELAY_MS = 1500;

export function useWsPlayer(
  guildId: string,
): [PlayerState, (cmd: string) => void] {
  const [state, setState] = useState<PlayerState>(initialPlayerState);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let torndown = false;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    function connect() {
      const ws = new WebSocket(
        `ws://localhost:8080/?guildId=${encodeURIComponent(guildId)}`,
      );

      ws.onmessage = (e) => setState(JSON.parse(e.data));

      ws.onerror = (e) => {
        console.error('WS error', e);
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        if (!torndown) {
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
      torndown = true;
      clearTimeout(reconnectTimer);
      window.removeEventListener('load', connect);
      wsRef.current?.close();
    };
  }, [guildId]);

  const send = (cmd: string) => {
    console.log(
      wsRef.current,
      wsRef.current?.readyState === WebSocket.OPEN,
      cmd,
    );
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(cmd);
    }
  };

  return [state, send];
}
