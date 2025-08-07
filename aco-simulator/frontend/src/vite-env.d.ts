/// <reference types="vite/client" />

/**
 * Environment Variables Type Definitions
 * Provides TypeScript support for environment variables used in the application
 */

interface ImportMetaEnv {
  // Node.js environment
  readonly NODE_ENV: 'development' | 'staging' | 'production';
  
  // API Configuration
  readonly VITE_API_BASE_URL: string;
  readonly VITE_API_TIMEOUT: string;
  
  // FHIR Configuration
  readonly VITE_FHIR_BASE_URL: string;
  readonly VITE_FHIR_VERSION: string;
  
  // CMS Integration
  readonly VITE_CMS_API_URL: string;
  readonly VITE_CMS_COMPLIANCE_MODE: string;
  
  // Security Configuration
  readonly VITE_ENABLE_SECURITY_HEADERS: string;
  readonly VITE_CSP_REPORT_URI: string;
  
  // Development Configuration
  readonly VITE_ENABLE_DEVTOOLS: string;
  readonly VITE_LOG_LEVEL: string;
  
  // Healthcare Data Configuration
  readonly VITE_ENABLE_PHI_LOGGING: string;
  readonly VITE_DATA_RETENTION_DAYS: string;
  readonly VITE_AUDIT_LOG_ENABLED: string;
  
  // Performance Configuration
  readonly VITE_ENABLE_PERFORMANCE_MONITORING: string;
  readonly VITE_CHUNK_SIZE_WARNING_LIMIT: string;
  
  // Application Metadata
  readonly VITE_APP_VERSION: string;
  readonly VITE_APP_NAME: string;
  
  // Optional Feature Flags
  readonly VITE_ENABLE_MOCK_API?: string;
  readonly VITE_ENABLE_ANALYTICS?: string;
  readonly VITE_ENABLE_ERROR_REPORTING?: string;
  readonly VITE_ENABLE_HOT_RELOAD?: string;
  
  // Advanced Security (Production)
  readonly VITE_ENABLE_STRICT_CSP?: string;
  readonly VITE_ENABLE_HSTS?: string;
  readonly VITE_ENABLE_SECURE_COOKIES?: string;
  
  // TEFCA Integration
  readonly VITE_TEFCA_ENABLED?: string;
  readonly VITE_QHIN_ENDPOINT?: string;
  
  // Development Tools
  readonly VITE_ENABLE_REACT_DEVTOOLS?: string;
  readonly VITE_ENABLE_REDUX_DEVTOOLS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface ImportMetaEnv {
  readonly NODE_ENV: 'development' | 'staging' | 'production';
  readonly VITE_API_BASE_URL: string;
  readonly VITE_FHIR_BASE_URL: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_ENABLE_DEVTOOLS: string;
  readonly VITE_ENABLE_MOCK_API: string;
  readonly VITE_CSP_REPORT_URI?: string;
  readonly VITE_SENTRY_DSN?: string;
  readonly VITE_ENABLE_ANALYTICS: string;
  readonly VITE_ENABLE_ERROR_REPORTING: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Global type declarations for healthcare application
declare global {
  const __APP_VERSION__: string;
}

export {};
