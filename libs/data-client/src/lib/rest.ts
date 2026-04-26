import type { Ticker } from './types';

const URL = 'https://www.okx.com/api/v5/market/tickers';

type OkxResponse<T> = { code: string; msg: string; data: T };

export async function fetchTopSpotTickers(type = 'SPOT', limit = 100): Promise<Ticker[]> {
  const res = await fetch(URL + `?instType=${type}&limit=${limit}`);
  if (!res.ok) throw new Error(`OKX REST ${res.status}`);
  const json = (await res.json()) as OkxResponse<Ticker[]>;
  if (json.code !== '0') throw new Error(`OKX error code ${json.code}: ${json.msg}`);
  return json.data
    .slice()
    .sort((a, b) => Number(b.volCcy24h) - Number(a.volCcy24h))
    .slice(0, limit);
}
