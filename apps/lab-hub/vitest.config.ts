import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Worker tests (src/) run in Node; SPA tests (web/src/*.test.tsx) opt in to jsdom with a docblock.
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./web/src', import.meta.url)) } },
  test: {
    globals: true,
    setupFiles: ['./web/src/setup.ts'],
    include: ['src/**/*.test.ts', 'web/src/**/*.test.{ts,tsx}'],
    css: false,
    restoreMocks: true,
  },
});
