import { memo, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { formatTs } from '@bench/data-client';
import { getKeysSnapshot, getRow, start, subscribeKeys, subscribeRow } from './store';

const FLASH_MS = 200;

function Row({ id, idx }: { id: string; idx: number }) {
  const ticker = useSyncExternalStore(
    (l) => subscribeRow(id, l),
    () => getRow(id)
  );
  const prevLast = useRef<string | null>(null);
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!ticker) return;
    const prev = prevLast.current;
    if (prev !== null && prev !== ticker.last) {
      const dir = Number(ticker.last) >= Number(prev) ? 'up' : 'down';
      setFlash(dir);
      if (flashTimer.current) clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlash(null), FLASH_MS);
    }
    prevLast.current = ticker.last;
  }, [ticker?.last, ticker]);

  if (!ticker) return null;
  const cls = flash === 'up' ? 'flash-up' : flash === 'down' ? 'flash-down' : '';
  return (
    <tr className={cls}>
      <td className="opacity-60">{idx + 1}</td>
      <td className="font-mono">{ticker.instId}</td>
      <td>{ticker.last}</td>
      <td>{ticker.bidPx}</td>
      <td>{ticker.askPx}</td>
      <td className="text-xs opacity-60 font-mono">{formatTs(ticker.ts)}</td>
    </tr>
  );
}

const RowMemo = memo(Row);

export function Grid() {
  const keys = useSyncExternalStore(subscribeKeys, getKeysSnapshot);
  const ready = useRef(false);

  useEffect(() => {
    void start();
  }, []);

  useEffect(() => {
    if (!ready.current && keys.length === 100) {
      ready.current = true;
      performance.mark('grid-100-rows-painted');
    }
  }, [keys.length]);

  return (
    <div className="overflow-auto">
      <table className="table table-sm table-zebra">
        <thead>
          <tr>
            <th>#</th>
            <th>Pair</th>
            <th>Last</th>
            <th>Bid</th>
            <th>Ask</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {keys.map((id, i) => (
            <RowMemo key={id} id={id} idx={i} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
