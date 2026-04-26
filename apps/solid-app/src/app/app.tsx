import { Show } from 'solid-js';
import { Grid } from './grid';
import { FpsOverlay } from './fps-overlay';

const benchMode = typeof window !== 'undefined' && window.location.search.includes('bench=1');

export function App() {
  return (
    <div class="p-4">
      <h1 class="text-lg font-bold mb-2">Solid — OKX SPOT top 100</h1>
      <Grid />
      <Show when={benchMode}>
        <FpsOverlay />
      </Show>
    </div>
  );
}
