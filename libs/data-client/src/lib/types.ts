export type Ticker = {
  instId: string;
  last: string;
  bidPx: string;
  askPx: string;
  ts: string;
  volCcy24h: string;
};

export type TickerUpdate = Pick<Ticker, 'instId' | 'last' | 'bidPx' | 'askPx' | 'ts'>;

export function formatTs(ts: string): string {
  const n = Number(ts);
  if (!Number.isFinite(n)) return ts;
  const iso = new Date(n).toISOString();
  return iso.slice(0, 10) + ' ' + iso.slice(11, 19);
}
