import { readFileSync, writeFileSync, statSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const APPS = [
  { name: 'angular', port: 4200, distDir: 'dist/apps/ng-app/browser', bundler: 'esbuild' },
  { name: 'react', port: 4201, distDir: 'dist/apps/react-app', bundler: 'vite/rollup' },
  { name: 'solid', port: 4202, distDir: 'dist/apps/solid-app', bundler: 'vite/rollup' },
];

function readJsonOrNull(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

function dirSizes(dir) {
  if (!existsSync(dir)) return { js: 0, css: 0, total: 0 };
  let js = 0;
  let css = 0;
  let total = 0;
  function walk(d) {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (entry.isFile()) {
        const size = statSync(p).size;
        total += size;
        if (entry.name.endsWith('.js')) js += size;
        else if (entry.name.endsWith('.css')) css += size;
      }
    }
  }
  walk(dir);
  return { js, css, total };
}

function kb(bytes) {
  return (bytes / 1024).toFixed(1);
}

function ms(v) {
  if (v == null || Number.isNaN(v)) return '—';
  return Math.round(Number(v));
}

const rows = APPS.map((app) => {
  const bench = readJsonOrNull(`dist/bench/${app.name}.json`);
  const lh = readJsonOrNull(`dist/lh/${app.name}.json`);
  const sizes = dirSizes(app.distDir);
  return { app, bench, lh, sizes };
});

const lines = [];
lines.push('# Benchmark Report');
lines.push('');
lines.push(`Generated: ${new Date().toISOString()}`);
lines.push('');
lines.push('## Runtime metrics (Vitest + Playwright)');
lines.push('');
lines.push('| Metric | Angular | React | Solid |');
lines.push('|---|---|---|---|');

function metricRow(label, accessor) {
  const cells = rows.map((r) => accessor(r));
  return `| ${label} | ${cells.join(' | ')} |`;
}

lines.push(metricRow('Nav (ms)', (r) => ms(r.bench?.navMs)));
lines.push(metricRow('FCP (ms)', (r) => ms(r.bench?.fcp)));
lines.push(metricRow('LCP (ms)', (r) => ms(r.bench?.lcp)));
lines.push(metricRow('100-rows-ready (ms)', (r) => ms(r.bench?.gridReadyMs)));
lines.push(metricRow('FPS p50 (30s)', (r) => r.bench?.fpsP50 ?? '—'));
lines.push(metricRow('FPS p5 (30s)', (r) => r.bench?.fpsP5 ?? '—'));
lines.push(metricRow('JS heap (KB)', (r) => r.bench?.heapKb ?? '—'));
lines.push(metricRow('DOM nodes', (r) => r.bench?.domNodes ?? '—'));

lines.push('');
lines.push('## Lighthouse');
lines.push('');
lines.push('| Metric | Angular | React | Solid |');
lines.push('|---|---|---|---|');
lines.push(metricRow('Perf score', (r) => (r.lh?.score != null ? Math.round(r.lh.score * 100) : '—')));
lines.push(metricRow('FCP (ms)', (r) => ms(r.lh?.audits?.fcp)));
lines.push(metricRow('LCP (ms)', (r) => ms(r.lh?.audits?.lcp)));
lines.push(metricRow('TBT (ms)', (r) => ms(r.lh?.audits?.tbt)));
lines.push(metricRow('CLS', (r) => r.lh?.audits?.cls?.toFixed?.(3) ?? '—'));
lines.push(metricRow('Speed Index (ms)', (r) => ms(r.lh?.audits?.si)));
lines.push(metricRow('TTI (ms)', (r) => ms(r.lh?.audits?.tti)));

lines.push('');
lines.push('## Bundle sizes (production build)');
lines.push('');
lines.push('| Asset | Angular (esbuild) | React (vite/rollup) | Solid (vite/rollup) |');
lines.push('|---|---|---|---|');
lines.push(metricRow('JS (KB)', (r) => kb(r.sizes.js)));
lines.push(metricRow('CSS (KB)', (r) => kb(r.sizes.css)));
lines.push(metricRow('Total (KB)', (r) => kb(r.sizes.total)));

lines.push('');
lines.push('## Caveats');
lines.push('');
lines.push('- Bundle sizes are not strictly comparable: Angular uses esbuild minifier, React + Solid use Rollup (Vite). Treat as indicative.');
lines.push('- Runtime metrics captured with `?bench=1` query string, FPS overlay enabled.');
lines.push('- All runs against live OKX REST + WS — variance from network jitter expected.');

writeFileSync('dist/REPORT.md', lines.join('\n'));
console.log('Wrote dist/REPORT.md');
