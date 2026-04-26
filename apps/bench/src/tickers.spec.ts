import { describe, test } from 'vitest';
import { chromium, type CDPSession, type Page } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { APPS, type AppDef } from './apps';

const FPS_SAMPLE_SECONDS = 30;
const OUTPUT_DIR = 'dist/bench';

type PerfPaint = { fcp?: number; lcp?: number };

async function getHeapKb(cdp: CDPSession): Promise<number | null> {
  const { metrics } = await cdp.send('Performance.getMetrics');
  const used = metrics.find((m) => m.name === 'JSHeapUsedSize');
  return used ? Math.round(used.value / 1024) : null;
}

async function collectPaint(page: Page): Promise<PerfPaint> {
  return page.evaluate(
    () =>
      new Promise<PerfPaint>((resolve) => {
        const result: PerfPaint = {};
        const finalize = () => resolve(result);

        const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
        if (fcpEntry) result.fcp = fcpEntry.startTime;

        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1] as PerformanceEntry & { startTime: number };
          if (last) result.lcp = last.startTime;
        });
        try {
          lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
        } catch {
          /* ignore */
        }

        if (!result.fcp) {
          const fcpObs = new PerformanceObserver((list) => {
            for (const e of list.getEntries()) {
              if (e.name === 'first-contentful-paint') {
                result.fcp = e.startTime;
                fcpObs.disconnect();
              }
            }
          });
          try {
            fcpObs.observe({ type: 'paint', buffered: true });
          } catch {
            /* ignore */
          }
        }

        setTimeout(() => {
          lcpObserver.disconnect();
          finalize();
        }, 3000);
      })
  );
}

async function waitFor100Rows(page: Page, timeoutMs = 30_000): Promise<number> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const time = await page.evaluate(() => {
      const e = performance.getEntriesByName('grid-100-rows-painted')[0];
      return e ? e.startTime : null;
    });
    if (time !== null) return time;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('Grid 100 rows mark not found within timeout');
}

async function measureFps(page: Page, seconds: number): Promise<number[]> {
  const samples: number[] = [];
  for (let i = 0; i < seconds; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const fps = await page.evaluate(() => {
      const w = window as unknown as { __BENCH_FPS__?: number };
      return w.__BENCH_FPS__ ?? 0;
    });
    samples.push(fps);
  }
  return samples;
}

function pX(arr: number[], p: number): number {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

async function benchApp(app: AppDef): Promise<Record<string, unknown>> {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');

    const navStart = Date.now();
    await page.goto(`http://localhost:${app.port}/?bench=1`, { waitUntil: 'load' });
    const navEnd = Date.now();

    const gridReady = await waitFor100Rows(page);
    const paint = await collectPaint(page);
    const fpsSamples = await measureFps(page, FPS_SAMPLE_SECONDS);
    const heapKb = await getHeapKb(cdp);
    const domNodes = await page.evaluate(() => document.querySelectorAll('*').length);

    return {
      framework: app.name,
      port: app.port,
      navMs: navEnd - navStart,
      fcp: paint.fcp ?? null,
      lcp: paint.lcp ?? null,
      gridReadyMs: gridReady,
      fpsSamples,
      fpsP50: pX(fpsSamples, 50),
      fpsP5: pX(fpsSamples, 5),
      heapKb,
      domNodes,
    };
  } finally {
    await browser.close();
  }
}

describe('OKX grid bench', () => {
  for (const app of APPS) {
    test(`${app.name}`, async () => {
      const data = await benchApp(app);
      const out = `${OUTPUT_DIR}/${app.name}.json`;
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, JSON.stringify(data, null, 2));
      console.log(`Wrote ${out}`);
    });
  }
});
