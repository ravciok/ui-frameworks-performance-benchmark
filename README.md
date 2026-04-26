# UI Frameworks Performance Benchmark

Empirical performance comparison of **Angular**, **React**, and **SolidJS** on an identical workload: a 100-row OKX SPOT ticker grid with initial REST snapshot and live WebSocket price updates. All three apps share the same data layer (`libs/data-client`), the same UI framework-agnostic styling (Tailwind + daisyUI), and the same benchmark harness (Vitest + Playwright + Lighthouse).

The goal is to surface measurable differences in:

- Initial paint (FCP / LCP / time-to-100-rows)
- Steady-state frame rate under live WebSocket updates
- JS heap and DOM node footprint
- Lighthouse performance score
- Production bundle size

## Run

Single command runs the full pipeline (build → serve → bench → Lighthouse → report):

```bash
pnpm exec nx run run-all:all
```

This starts the static servers, executes the runtime spec + micro-bench against all three apps, runs Lighthouse, aggregates results, and tears the servers down.

## Report

Generated example report: [`EXAMPLE_REPORT.md`](EXAMPLE_REPORT.md)
Generated output: [`dist/REPORT.md`](./dist/REPORT.md)

## Disclaimer — experimental, not production-grade

This repo is an experiment. It hits the live OKX REST API during the benchmark, so results carry network-latency variance and depend on a third-party service being reachable. **Real production performance tests must be repeatable**: every external dependency (REST, WebSocket, auth, telemetry) should be mocked or replayed from a fixture so runs are deterministic and isolated from network/upstream conditions. Treat the numbers here as directional, not absolute.

## Disclaimer — WebSocket behaviour

The OKX WebSocket feed is only active when the apps are launched via the dev server (`nx serve` for ng-app/react-app/solid-app). When apps are served statically for benchmark/testing (`serve-static` and the `run-all` pipeline), WebSocket connections are disabled — the grid renders the initial REST snapshot only and prices do not update live. This is intentional: it makes runtime measurements deterministic and reproducible across runs.
