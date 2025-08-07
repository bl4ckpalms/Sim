import '@testing-library/jest-dom';

// Mock global constants (additional ones not in vite-env.d.ts)
declare global {
  const __DEV__: boolean;
  const __FHIR_VERSION__: string;
  const __CMS_COMPLIANCE__: boolean;
}

// Mock window.matchMedia for Material-UI components
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock ResizeObserver for chart components
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Security: Mock console methods in test environment
const originalConsole = { ...console };
beforeEach(() => {
  // eslint-disable-next-line no-console
  console.warn = jest.fn();
  // eslint-disable-next-line no-console
  console.error = jest.fn();
});

afterEach(() => {
  // eslint-disable-next-line no-console, @typescript-eslint/unbound-method
  console.warn = originalConsole.warn;
  // eslint-disable-next-line no-console, @typescript-eslint/unbound-method
  console.error = originalConsole.error;
});
