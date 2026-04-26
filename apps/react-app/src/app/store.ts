import { fetchTopSpotTickers, createTickerStream, type Ticker, type TickerStream } from '@bench/data-client';

type Listener = () => void;

const rows = new Map<string, Ticker>();
const rowListeners = new Map<string, Set<Listener>>();
const keysListeners = new Set<Listener>();

let keysSnapshot: string[] = [];
let stream: TickerStream | null = null;
let started = false;

function notifyKeys() {
  keysSnapshot = [...rows.keys()];
  for (const l of keysListeners) l();
}

function notifyRow(id: string) {
  const set = rowListeners.get(id);
  if (!set) return;
  for (const l of set) l();
}

export function start(): Promise<void> {
  if (started) return Promise.resolve();
  started = true;
  return fetchTopSpotTickers().then((tickers) => {
    for (const t of tickers) rows.set(t.instId, t);
    notifyKeys();

    // TODO: run websocket only on dev mode
    if (process.env.NODE_ENV === 'development') {
      stream = createTickerStream();
      stream.subscribe(tickers.map((t) => t.instId));
      stream.onUpdate((u) => {
        const prev = rows.get(u.instId);
        if (!prev) return;
        rows.set(u.instId, { ...prev, ...u });
        notifyRow(u.instId);
      });
    }
  });
}

export function subscribeKeys(l: Listener) {
  keysListeners.add(l);
  return () => keysListeners.delete(l);
}

export function getKeysSnapshot(): string[] {
  return keysSnapshot;
}

export function subscribeRow(id: string, l: Listener) {
  let set = rowListeners.get(id);
  if (!set) rowListeners.set(id, (set = new Set()));
  set.add(l);
  return () => {
    set!.delete(l);
  };
}

export function getRow(id: string): Ticker | undefined {
  return rows.get(id);
}
