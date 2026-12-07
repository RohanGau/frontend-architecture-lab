import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  // Mounted at rohangautam.dev/lab/react-app/ (docs/adr/0004); must match assets.base_path in wrangler.toml.
  base: '/lab/react-app/',
  // The Workers runtime plugin is not needed (or wanted) under Vitest.
  plugins: [react(), ...(mode === 'test' ? [] : [cloudflare()])],
  server: { port: 5175, strictPort: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
}));
