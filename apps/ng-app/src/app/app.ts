import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Grid } from './grid';
import { FpsOverlay } from './fps-overlay';

const benchMode = typeof window !== 'undefined' && window.location.search.includes('bench=1');

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Grid, FpsOverlay],
  template: `
    <div class="p-4">
      <h1 class="text-lg font-bold mb-2">Angular — OKX SPOT top 100</h1>
      <app-grid />
      @if (showFps) {
        <app-fps-overlay />
      }
    </div>
  `,
})
export class App {
  protected readonly showFps = benchMode;
}
