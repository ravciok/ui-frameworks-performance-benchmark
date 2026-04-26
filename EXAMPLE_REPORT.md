# Benchmark Report

Generated: 2026-04-26T18:48:41.087Z

## Runtime metrics (Vitest + Playwright)

| Metric | Angular | React | Solid |
|---|---|---|---|
| Nav (ms) | 75 | 17 | 12 |
| FCP (ms) | 92 | 36 | 32 |
| LCP (ms) | 92 | 36 | 32 |
| 100-rows-ready (ms) | 432 | 383 | 362 |
| FPS p50 (30s) | 121 | 120 | 121 |
| FPS p5 (30s) | 120 | 120 | 120 |
| JS heap (KB) | 1876 | 1749 | 1381 |
| DOM nodes | 729 | 725 | 723 |

## Lighthouse

| Metric | Angular | React | Solid |
|---|---|---|---|
| Perf score | 99 | 97 | 100 |
| FCP (ms) | 1378 | 1954 | 1055 |
| LCP (ms) | 1678 | 2104 | 1055 |
| TBT (ms) | 0 | 0 | 0 |
| CLS | 0.003 | 0.003 | 0.003 |
| Speed Index (ms) | 1378 | 1954 | 1055 |
| TTI (ms) | 1678 | 2104 | 1055 |

## Bundle sizes (production build)

| Asset | Angular (esbuild) | React (vite/rollup) | Solid (vite/rollup) |
|---|---|---|---|
| JS (KB) | 117.5 | 191.6 | 15.3 |
| CSS (KB) | 19.0 | 14.0 | 14.0 |
| Total (KB) | 158.0 | 221.3 | 30.1 |

## Caveats

- Bundle sizes are not strictly comparable: Angular uses esbuild minifier, React + Solid use Rollup (Vite). Treat as indicative.
- Runtime metrics captured with `?bench=1` query string, FPS overlay enabled.
- All runs against live OKX REST + WS — variance from network jitter expected.