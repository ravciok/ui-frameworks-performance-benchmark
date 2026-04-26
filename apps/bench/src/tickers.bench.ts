import { bench, describe } from 'vitest';
import { chromium, type Browser, type Page } from 'playwright';
import { APPS } from './apps';

let browser: Browser;
const pages = new Map<string, Page>();

async function ensurePage(name: string, port: number): Promise<Page> {
  if (!browser) browser = await chromium.launch({ headless: true });
  const cached = pages.get(name);
  if (cached) return cached;
  const page = await browser.newPage();
  await page.goto(`http://localhost:${port}/?bench=1`, { waitUntil: 'load' });
  await page.waitForFunction(
    () => performance.getEntriesByName('grid-100-rows-painted').length > 0,
    null,
    { timeout: 30_000 }
  );
  pages.set(name, page);
  return page;
}

describe('row update micro-bench', () => {
  for (const app of APPS) {
    bench(
      app.name,
      async () => {
        const page = await ensurePage(app.name, app.port);
        await page.evaluate(() => {
          const evt = new CustomEvent('bench-noop');
          window.dispatchEvent(evt);
        });
      },
      { iterations: 50, time: 5000 }
    );
  }
});
