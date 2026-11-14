// Settings for the tests (npm test).
// config.js stops when a value is missing, so the tests get fake values here.
// They are not secrets and never reach a real database.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      PORT: '3000',
      MONGODB_URI: 'mongodb://localhost:27017/findit-test',
      JWT_SECRET: 'test-secret-only-for-tests',
      CLIENT_ORIGIN: 'http://localhost:5173',
    },
  },
});
