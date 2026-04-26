#!/usr/bin/env node
import { spawn } from 'node:child_process';
import waitOn from 'wait-on';

const PORTS = [4200, 4201, 4202];
const SERVE_TIMEOUT_MS = 90_000;
const TOTAL_STEPS = 4;
let stepIdx = 0;

function ts() {
  return new Date().toISOString().slice(11, 19);
}

function step(label) {
  stepIdx++;
  const start = Date.now();
  console.log(`\n[${stepIdx}/${TOTAL_STEPS} ${ts()}] ${label} ...`);
  return () => {
    const ms = Date.now() - start;
    console.log(`[${stepIdx}/${TOTAL_STEPS} ${ts()}] ${label} done (${(ms / 1000).toFixed(1)}s)`);
  };
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: 'inherit', shell: false, ...opts });
    p.once('exit', (code) =>
      code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(' ')} exit ${code}`))
    );
    p.once('error', reject);
  });
}

function startBackground(cmd, args) {
  const p = spawn(cmd, args, { stdio: 'inherit', shell: false, detached: false });
  return p;
}

async function main() {
  let done = step('start static servers + wait for ports');
  const servers = startBackground('pnpm', [
    'exec',
    'nx',
    'run-many',
    '-t',
    'serve-static',
  ]);

  let killed = false;
  const stopServers = () => {
    if (killed) return;
    killed = true;
    try {
      servers.kill('SIGTERM');
    } catch {
      /* ignore */
    }
  };
  process.on('SIGINT', () => {
    stopServers();
    process.exit(130);
  });
  process.on('SIGTERM', () => {
    stopServers();
    process.exit(143);
  });

  try {
    await waitOn({
      resources: PORTS.map((p) => `http://localhost:${p}/`),
      timeout: SERVE_TIMEOUT_MS,
      interval: 500,
      validateStatus: (s) => s === 200,
    });
    done();

    done = step('vitest bench');
    await run('pnpm', ['exec', 'nx', 'run', 'bench:bench']);
    done();

    done = step('lighthouse audit');
    await run('pnpm', ['exec', 'nx', 'run', 'lighthouse:audit']);
    done();

    done = step('aggregate report');
    await run('pnpm', ['exec', 'nx', 'run', 'bench-report:report']);
    done();

    console.log('\n[run-all] done — see dist/REPORT.md');
  } finally {
    stopServers();
  }
}

main().catch((err) => {
  console.error('[run-all] FAILED:', err.message);
  process.exitCode = 1;
});
