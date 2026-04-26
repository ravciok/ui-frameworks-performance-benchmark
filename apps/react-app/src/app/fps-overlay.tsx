import { useEffect, useState } from 'react';

export function FpsOverlay() {
  const [fps, setFps] = useState(0);

  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let raf = 0;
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
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="fixed top-2 right-2 badge badge-neutral font-mono">{fps} fps</div>
  );
}
