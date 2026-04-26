import {isDevMode, signal, type WritableSignal} from '@angular/core';
import { fetchTopSpotTickers, createTickerStream, type Ticker, type TickerStream } from '@bench/data-client';

export const keys = signal<string[]>([]);
export const rows = new Map<string, WritableSignal<Ticker>>();

let stream: TickerStream | null = null;
let started = false;

export function getRow(id: string): WritableSignal<Ticker> | undefined {
  return rows.get(id);
}

export function start(): Promise<void> {
  if (started) return Promise.resolve();
  started = true;
  return fetchTopSpotTickers().then((tickers) => {
    for (const t of tickers) rows.set(t.instId, signal(t));
    keys.set(tickers.map((t) => t.instId));

    // TODO: run websocket only on dev mode
    if (isDevMode()) {
      stream = createTickerStream();
      stream.subscribe(tickers.map((t) => t.instId));
      stream.onUpdate((u) => {
        const sig = rows.get(u.instId);
        if (!sig) return;
        sig.update((prev) => ({ ...prev, ...u }));
      });
    }
  });
}
