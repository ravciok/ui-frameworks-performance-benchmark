import { ChangeDetectionStrategy, Component, OnInit, effect } from '@angular/core';
import { Row } from './row';
import { keys, start } from './store';

@Component({
  selector: 'app-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Row],
  template: `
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
          @for (id of keys(); track id; let i = $index) {
            <tr app-row [id]="id" [idx]="i"></tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class Grid implements OnInit {
  protected readonly keys = keys;
  private marked = false;

  constructor() {
    effect(() => {
      if (!this.marked && keys().length === 100) {
        this.marked = true;
        performance.mark('grid-100-rows-painted');
      }
    });
  }

  ngOnInit() {
    void start();
  }
}
