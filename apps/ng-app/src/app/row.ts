import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { formatTs } from '@bench/data-client';
import { getRow } from './store';

const FLASH_MS = 200;

@Component({
  selector: 'tr[app-row]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'flashClass()' },
  template: `
    <td class="opacity-60">{{ idx() + 1 }}</td>
    <td class="font-mono">{{ id() }}</td>
    <td>{{ ticker()?.last }}</td>
    <td>{{ ticker()?.bidPx }}</td>
    <td>{{ ticker()?.askPx }}</td>
    <td class="text-xs opacity-60 font-mono">{{ formatTime() }}</td>
  `,
})
export class Row {
  readonly id = input.required<string>();
  readonly idx = input.required<number>();
  readonly ticker = computed(() => getRow(this.id())?.());
  readonly formatTime = computed(() => {
    const ts = this.ticker()?.ts;
    return ts ? formatTs(ts) : '';
  });
  readonly flash = signal<'up' | 'down' | null>(null);
  readonly flashClass = computed(() =>
    this.flash() === 'up' ? 'flash-up' : this.flash() === 'down' ? 'flash-down' : ''
  );

  private prev: string | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const t = this.ticker();
      if (!t) return;
      const last = t.last;
      if (this.prev !== null && this.prev !== last) {
        const dir = Number(last) >= Number(this.prev) ? 'up' : 'down';
        this.flash.set(dir);
        if (this.timer) clearTimeout(this.timer);
        this.timer = setTimeout(() => this.flash.set(null), FLASH_MS);
      }
      this.prev = last;
    });
  }
}
