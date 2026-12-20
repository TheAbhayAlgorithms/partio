import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

vi.mock('virtual:pwa-register', () => ({
  registerSW: () => () => Promise.resolve(),
}));

afterEach(() => {
  cleanup();
});
