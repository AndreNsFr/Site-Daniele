// Vitest setup
import { vi } from 'vitest';

// Mock global fetch
global.fetch = vi.fn();

// Mock console para testes limpos
const originalConsole = { ...console };
beforeEach(() => {
  console.log = vi.fn();
  console.error = vi.fn();
  console.warn = vi.fn();
});

afterEach(() => {
  console.log = originalConsole.log;
  console.error = originalConsole.error;
  console.warn = originalConsole.warn;
  vi.clearAllMocks();
});