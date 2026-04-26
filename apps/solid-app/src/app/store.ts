import { createStore, produce } from 'solid-js/store';
import { fetchTopSpotTickers, createTickerStream, type Ticker, type TickerStream } from '@bench/data-client';
import {DEV} from "solid-js";

type State = {
  keys: string[];
  rows: Record<string, Ticker>;
};

const [state, setState] = createStore<State>({ keys: [], rows: {} });

let stream: TickerStream | null = null;
let started = false;

export function tickerState() {
  return state;
}

export function start(): Promise<void> {
  if (started) return Promise.resolve();
  started = true;
  return fetchTopSpotTickers().then((tickers) => {
    setState(
      produce((s) => {
        s.keys = tickers.map((t) => t.instId);
        for (const t of tickers) s.rows[t.instId] = t;
      })
    );

    // TODO: run websocket only on dev mode
    if (DEV) {
      stream = createTickerStream();
      stream.subscribe(tickers.map((t) => t.instId));
      stream.onUpdate((u) => {
        setState('rows', u.instId, (prev) => ({ ...prev, ...u }));
      });
    }
  });
}
