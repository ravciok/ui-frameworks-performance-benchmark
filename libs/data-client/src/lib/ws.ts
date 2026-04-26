import type { TickerUpdate } from './types';

const WS_URL = 'wss://ws.okx.com:8443/ws/v5/public';
const HEARTBEAT_MS = 25_000;
const RECONNECT_BASE_MS = 1_000;
const RECONNECT_MAX_MS = 30_000;

type SubArg = { channel: 'tickers'; instId: string };
type OkxPush = { arg: SubArg; data: TickerUpdate[] };

export interface TickerStream {
  subscribe(instIds: string[]): void;
  onUpdate(cb: (u: TickerUpdate) => void): () => void;
  close(): void;
}

export function createTickerStream(): TickerStream {
  const listeners = new Set<(u: TickerUpdate) => void>();
  const subscribed = new Set<string>();
  let ws: WebSocket | null = null;
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  let reconnectAttempt = 0;
  let closed = false;

  function clearHeartbeat() {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }

  function startHeartbeat(socket: WebSocket) {
    clearHeartbeat();
    heartbeatTimer = setInterval(() => {
      if (socket.readyState === WebSocket.OPEN) socket.send('ping');
    }, HEARTBEAT_MS);
  }

  function sendSubscribe(socket: WebSocket, ids: string[]) {
    if (ids.length === 0) return;
    const args: SubArg[] = ids.map((instId) => ({ channel: 'tickers', instId }));
    socket.send(JSON.stringify({ op: 'subscribe', args }));
  }

  function connect() {
    if (closed) return;
    ws = new WebSocket(WS_URL);

    ws.addEventListener('open', () => {
      reconnectAttempt = 0;
      startHeartbeat(ws!);
      if (subscribed.size > 0) sendSubscribe(ws!, [...subscribed]);
    });

    ws.addEventListener('message', (e) => {
      const data = e.data;
      if (typeof data !== 'string') return;
      if (data === 'pong') return;
      let parsed: OkxPush | { event?: string; arg?: unknown };
      try {
        parsed = JSON.parse(data);
      } catch {
        return;
      }
      if ('data' in parsed && Array.isArray(parsed.data) && parsed.arg?.channel === 'tickers') {
        for (const u of parsed.data) for (const cb of listeners) cb(u);
      }
    });

    ws.addEventListener('close', () => {
      clearHeartbeat();
      if (closed) return;
      const delay = Math.min(RECONNECT_BASE_MS * 2 ** reconnectAttempt, RECONNECT_MAX_MS);
      reconnectAttempt++;
      setTimeout(connect, delay);
    });

    ws.addEventListener('error', () => {
      try {
        ws?.close();
      } catch {
        /* swallow */
      }
    });
  }

  connect();

  return {
    subscribe(instIds) {
      const fresh: string[] = [];
      for (const id of instIds) {
        if (!subscribed.has(id)) {
          subscribed.add(id);
          fresh.push(id);
        }
      }
      if (fresh.length > 0 && ws && ws.readyState === WebSocket.OPEN) {
        sendSubscribe(ws, fresh);
      }
    },
    onUpdate(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    close() {
      closed = true;
      clearHeartbeat();
      listeners.clear();
      try {
        ws?.close();
      } catch {
        /* swallow */
      }
      ws = null;
    },
  };
}
