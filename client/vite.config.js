// Vite settings for the dev server, the build and the tests.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  test: {
    // A fake browser so React components can render in the tests
    environment: 'jsdom',
    // Adds checks such as toBeInTheDocument() to every test
    setupFiles: './src/setupTests.js',
  },
});
