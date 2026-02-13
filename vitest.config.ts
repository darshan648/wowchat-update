/// <reference types="vitest" />

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom', // ✅ THIS FIXES document is not defined
    globals: true,
    setupFiles: 'src/components/__tests__/safe-html.test.tsx',
  },
});
