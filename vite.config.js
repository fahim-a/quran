import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function stampServiceWorkerPlugin() {
  return {
    name: 'stamp-sw-cache',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const swPath = path.resolve(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const tag = Date.now().toString(36);
      const assetsDir = path.resolve(distDir, 'assets');
      const builtAssets = fs.existsSync(assetsDir)
        ? fs
            .readdirSync(assetsDir)
            .filter((f) => /\.(js|css)$/.test(f))
            .map((f) => `./assets/${f}`)
        : [];

      let src = fs.readFileSync(swPath, 'utf8');
      src = src.replace(
        /const STATIC_CACHE = ['"][^'"]+['"];/,
        `const STATIC_CACHE = 'quran-static-${tag}';`
      );
      if (builtAssets.length > 0) {
        const coreList = [
          './',
          './index.html',
          './manifest.webmanifest',
          './icon.svg',
          './icon-192.png',
          './apple-touch-icon.png',
          ...builtAssets,
        ];
        src = src.replace(
          /const CORE_ASSETS = \[[\s\S]*?\];/,
          `const CORE_ASSETS = ${JSON.stringify(coreList)};`
        );
      }
      fs.writeFileSync(swPath, src, 'utf8');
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
