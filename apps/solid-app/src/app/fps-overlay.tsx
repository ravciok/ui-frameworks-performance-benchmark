import { createSignal, onCleanup, onMount } from 'solid-js';

export function FpsOverlay() {
  const [fps, setFps] = createSignal(0);
  let raf = 0;

  onMount(() => {
    let frames = 0;
    let last = performance.now();
    const loop = (now: number) => {
      frames++;
      if (now - last >= 1000) {
        (window as unknown as { __BENCH_FPS__: number }).__BENCH_FPS__ = frames;
        setFps(frames);
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  });

  onCleanup(() => cancelAnimationFrame(raf));

  return <div class="fixed top-2 right-2 badge badge-neutral font-mono">{fps()} fps</div>;
}
