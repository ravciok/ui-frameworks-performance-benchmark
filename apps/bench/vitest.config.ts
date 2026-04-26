import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['apps/bench/src/**/*.spec.ts'],
    benchmark: {
      include: ['apps/bench/src/**/*.bench.ts'],
      reporters: ['default'],
      outputJson: 'dist/bench/microbench.json',
    },
    testTimeout: 180_000,
    hookTimeout: 60_000,
  },
});
