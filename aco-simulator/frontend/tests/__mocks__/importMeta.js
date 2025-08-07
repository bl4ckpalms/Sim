/**
 * Mock for import.meta in Jest tests
 */

// Mock import.meta.env for testing
global.importMeta = {
  env: {
    NODE_ENV: 'test',
    VITE_API_BASE_URL: 'https://api.test.com',
    VITE_FHIR_BASE_URL: 'https://fhir.test.com',
    VITE_CMS_API_URL: 'https://api.cms.gov',
    VITE_ENABLE_SECURITY_HEADERS: 'true',
    VITE_CSP_REPORT_URI: 'https://csp-reports.test.com/report',
    VITE_ENABLE_PHI_LOGGING: 'false',
    VITE_AUDIT_LOG_ENABLED: 'true',
    VITE_ENABLE_DEVTOOLS: 'true',
    VITE_LOG_LEVEL: 'debug',
    VITE_DATA_RETENTION_DAYS: '2555',
    VITE_CHUNK_SIZE_WARNING_LIMIT: '1000',
    VITE_APP_VERSION: '1.0.0-test',
    VITE_APP_NAME: 'ACO Simulator (Test)',
    VITE_FHIR_VERSION: '4.0.1',
    VITE_CMS_COMPLIANCE_MODE: 'false',
    VITE_ENABLE_PERFORMANCE_MONITORING: 'false',
    VITE_API_TIMEOUT: '30000'
  }
};

// Override import.meta for modules that use it
Object.defineProperty(global, 'import', {
  value: {
    meta: global.importMeta
  },
  writable: true
});