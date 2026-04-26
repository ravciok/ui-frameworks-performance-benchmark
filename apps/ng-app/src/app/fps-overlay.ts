import { ChangeDetectionStrategy, Component, NgZone, OnDestroy, OnInit, signal } from '@angular/core';

@Component({
  selector: 'app-fps-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="fixed top-2 right-2 badge badge-neutral font-mono">{{ fps() }} fps</div>`,
})
export class FpsOverlay implements OnInit, OnDestroy {
  protected readonly fps = signal(0);
  private raf = 0;

  ngOnInit() {
    let frames = 0;
    let last = performance.now();
    const loop = (now: number) => {
      frames++;
      if (now - last >= 1000) {
        (window as unknown as { __BENCH_FPS__: number }).__BENCH_FPS__ = frames;
        this.fps.set(frames);
        frames = 0;
        last = now;
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
  }
}
