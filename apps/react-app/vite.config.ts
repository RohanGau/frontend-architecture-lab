import { fileURLToPath } from 'node:url';
import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { seoPlugin } from './seo-plugin.ts';

export default defineConfig(({ mode }) => ({
  // Mounted at rohangautam.dev/lab/react-app/ (docs/adr/0004); must match assets.base_path in wrangler.toml.
  base: '/lab/react-app/',
  // The Workers runtime plugin is not needed (or wanted) under Vitest.
  plugins: [react(), tailwindcss(), seoPlugin(), ...(mode === 'test' ? [] : [cloudflare()])],
  // `@/` is the UI source root in every repo (docs/CONVENTIONS.md, "UI library").
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5175, strictPort: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
  },
}));
