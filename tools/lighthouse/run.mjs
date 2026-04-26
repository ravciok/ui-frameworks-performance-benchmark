import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { mkdirSync, writeFileSync } from 'node:fs';

const APPS = [
  { name: 'angular', port: 4200 },
  { name: 'react', port: 4201 },
  { name: 'solid', port: 4202 },
];

mkdirSync('dist/lh', { recursive: true });

for (const app of APPS) {
  console.log(`[lh] ${app.name} :${app.port}`);
  const chrome = await launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
  try {
    const result = await lighthouse(`http://localhost:${app.port}/`, {
      port: chrome.port,
      output: 'json',
      onlyCategories: ['performance'],
      logLevel: 'error',
    });
    if (!result) {
      console.error(`[lh] ${app.name} no result`);
      continue;
    }
    const lhr = result.lhr;
    const summary = {
      framework: app.name,
      score: lhr.categories.performance.score,
      audits: {
        fcp: lhr.audits['first-contentful-paint']?.numericValue,
        lcp: lhr.audits['largest-contentful-paint']?.numericValue,
        tbt: lhr.audits['total-blocking-time']?.numericValue,
        cls: lhr.audits['cumulative-layout-shift']?.numericValue,
        si: lhr.audits['speed-index']?.numericValue,
        tti: lhr.audits['interactive']?.numericValue,
      },
    };
    writeFileSync(`dist/lh/${app.name}.json`, JSON.stringify(summary, null, 2));
    writeFileSync(`dist/lh/${app.name}.full.json`, JSON.stringify(lhr, null, 2));
    console.log(`[lh] ${app.name} score=${summary.score} fcp=${Math.round(summary.audits.fcp ?? 0)}ms`);
  } finally {
    await chrome.kill();
  }
}

console.log('[lh] done');
