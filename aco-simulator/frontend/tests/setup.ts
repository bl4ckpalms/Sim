/**
 * Test Setup Configuration
 * Configures Mock Service Worker and global test environment
 */

// For now, we'll set up MSW conditionally since it's not critical for basic testing
let server: any = null;

try {
  // Try to import MSW - if it fails, we'll continue without it
  const { setupServer } = require('msw/node');
  const { apiHandlers } = require('./__mocks__/apiMocks');
  
  server = setupServer(...apiHandlers);
  
  // Establish API mocking before all tests
  beforeAll(() => {
    if (server) {
      server.listen({
        onUnhandledRequest: 'warn',
      });
    }
  });

  // Reset any request handlers that we may add during the tests
  afterEach(() => {
    if (server) {
      server.resetHandlers();
    }
  });

  // Clean up after the tests are finished
  afterAll(() => {
    if (server) {
      server.close();
    }
  });
} catch (error) {
  console.warn('MSW not available, continuing without API mocking');
}

// Global test configuration
global.console = {
  ...console,
  // Suppress console.log in tests unless explicitly needed
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

export { server };