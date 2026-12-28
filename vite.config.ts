import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { registerDirectoryApi } from './mocks/directory.ts';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'directory-api',
      configureServer: registerDirectoryApi,
      configurePreviewServer: registerDirectoryApi,
    },
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
});
