import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function stampServiceWorkerPlugin() {
  return {
    name: 'stamp-sw-cache',
    apply: 'build',
    closeBundle() {
      const swPath = path.resolve(__dirname, 'dist', 'sw.js');
      if (!fs.existsSync(swPath)) return;
      const tag = Date.now().toString(36);
      const src = fs.readFileSync(swPath, 'utf8');
      const next = src.replace(
        /const STATIC_CACHE = ['"][^'"]+['"];/,
        `const STATIC_CACHE = 'quran-static-${tag}';`
      );
      fs.writeFileSync(swPath, next, 'utf8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), stampServiceWorkerPlugin()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/__tests__/setup.js',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/__tests__/**', 'src/main.jsx'],
    },
  },
});
