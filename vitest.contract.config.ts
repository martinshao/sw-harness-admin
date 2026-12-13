import { defineConfig } from 'vitest/config';
import base from './vite.config.ts';
export default defineConfig({
  ...base,
  test: {
    ...base.test,
    environment: 'node',
    setupFiles: [],
    include: ['tests/contract/**/*.test.ts'],
  },
});
