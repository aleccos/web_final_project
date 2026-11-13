// Runs before every client test.
// Adds checks such as expect(element).toBeInTheDocument().
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Removes what a test drew on the page, so the next test starts empty
afterEach(() => {
  cleanup();
});
