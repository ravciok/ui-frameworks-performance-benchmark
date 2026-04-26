import { defineConfig } from 'vite';
import solid from 'vite-plugin-solid';
import tailwindcss from '@tailwindcss/vite';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/solid-app',
  server: { port: 4202, host: 'localhost' },
  preview: { port: 4202, host: 'localhost' },
  plugins: [solid(), tailwindcss(), nxViteTsPaths()],
  build: {
    outDir: '../../dist/apps/solid-app',
    emptyOutDir: true,
    reportCompressedSize: true,
    target: 'es2022',
    commonjsOptions: { transformMixedEsModules: true }
  }
}));
