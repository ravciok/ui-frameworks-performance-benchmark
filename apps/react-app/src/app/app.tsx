import { Grid } from './grid';
import { FpsOverlay } from './fps-overlay';

const benchMode = typeof window !== 'undefined' && window.location.search.includes('bench=1');

export function App() {
  return (
    <div className="p-4">
      <h1 className="text-lg font-bold mb-2">React — OKX SPOT top 100</h1>
      <Grid />
      {benchMode && <FpsOverlay />}
    </div>
  );
}

export default App;
