import { For, createEffect, createSignal, onCleanup, onMount } from 'solid-js';
import { formatTs } from '@bench/data-client';
import { start, tickerState } from './store';

const FLASH_MS = 200;

function Row(props: { id: string; idx: number }) {
  const state = tickerState();
  let prev: string | null = null;
  const [flash, setFlash] = createSignal<'up' | 'down' | null>(null);
  let timer: ReturnType<typeof setTimeout> | null = null;

  createEffect(() => {
    const last = state.rows[props.id]?.last;
    if (last === undefined) return;
    if (prev !== null && prev !== last) {
      const dir = Number(last) >= Number(prev) ? 'up' : 'down';
      setFlash(dir);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setFlash(null), FLASH_MS);
    }
    prev = last;
  });

  onCleanup(() => {
    if (timer) clearTimeout(timer);
  });

  return (
    <tr class={flash() === 'up' ? 'flash-up' : flash() === 'down' ? 'flash-down' : ''}>
      <td class="opacity-60">{props.idx + 1}</td>
      <td class="font-mono">{props.id}</td>
      <td>{state.rows[props.id]?.last}</td>
      <td>{state.rows[props.id]?.bidPx}</td>
      <td>{state.rows[props.id]?.askPx}</td>
      <td class="text-xs opacity-60 font-mono">{formatTs(state.rows[props.id]?.ts ?? '')}</td>
    </tr>
  );
}

export function Grid() {
  const state = tickerState();
  let marked = false;

  onMount(() => {
    void start();
  });

  createEffect(() => {
    if (!marked && state.keys.length === 100) {
      marked = true;
      performance.mark('grid-100-rows-painted');
    }
  });

  return (
    <div class="overflow-auto">
      <table class="table table-sm table-zebra">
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
          <For each={state.keys}>{(id, i) => <Row id={id} idx={i()} />}</For>
        </tbody>
      </table>
    </div>
  );
}
