/**
 * Environment Configuration Hook
 * Provides React components with access to validated environment configuration
 */

import { useMemo } from 'react';
import { getConfig, isDevelopment, isProduction, getSafeEnvVar } from '../utils/environment';
import type { EnvironmentConfig } from '../utils/environment';

/**
 * Hook to access environment configuration in React components
 * Returns validated and typed environment configuration
 */
export function useEnvironment(): EnvironmentConfig {
  return useMemo(() => {
    return getConfig();
  }, []);
}

/**
 * Hook to check if the application is running in development mode
 */
export function useIsDevelopment(): boolean {
  return useMemo(() => isDevelopment(), []);
}

/**
 * Hook to check if the application is running in production mode
 */
export function useIsProduction(): boolean {
  return useMemo(() => isProduction(), []);
}

/**
 * Hook to safely access individual environment variables
 * Prevents access to sensitive variables and provides type safety
 */
export function useEnvVar(key: string): string | undefined {
  return useMemo(() => getSafeEnvVar(key), [key]);
}

/**
 * Hook to get API configuration for HTTP clients
 */
export function useApiConfig() {
  const config = useEnvironment();
  
  return useMemo(() => ({
    baseURL: config.API_BASE_URL,
    timeout: config.API_TIMEOUT,
    fhirBaseURL: config.FHIR_BASE_URL,
    cmsApiURL: config.CMS_API_URL,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-FHIR-Version': config.FHIR_VERSION,
      'X-App-Version': config.APP_VERSION,
    }
  }), [config]);
}

/**
 * Hook to get security configuration
 */
export function useSecurityConfig() {
  const config = useEnvironment();
  
  return useMemo(() => ({
    enableSecurityHeaders: config.ENABLE_SECURITY_HEADERS,
    cspReportUri: config.CSP_REPORT_URI,
    enablePhiLogging: config.ENABLE_PHI_LOGGING,
    auditLogEnabled: config.AUDIT_LOG_ENABLED,
    dataRetentionDays: config.DATA_RETENTION_DAYS,
  }), [config]);
}

/**
 * Hook to get development configuration
 */
export function useDevConfig() {
  const config = useEnvironment();
  const isDev = useIsDevelopment();
  
  return useMemo(() => ({
    enableDevtools: config.ENABLE_DEVTOOLS && isDev,
    logLevel: config.LOG_LEVEL,
    enablePerformanceMonitoring: config.ENABLE_PERFORMANCE_MONITORING,
    chunkSizeWarningLimit: config.CHUNK_SIZE_WARNING_LIMIT,
  }), [config, isDev]);
}

/**
 * Hook to get application metadata
 */
export function useAppMetadata() {
  const config = useEnvironment();
  
  return useMemo(() => ({
    name: config.APP_NAME,
    version: config.APP_VERSION,
    environment: config.NODE_ENV,
    fhirVersion: config.FHIR_VERSION,
    cmsCompliance: config.CMS_COMPLIANCE_MODE,
  }), [config]);
}

/**
 * Hook to get feature flags
 */
export function useFeatureFlags() {
  const mockApi = useEnvVar('ENABLE_MOCK_API');
  const analytics = useEnvVar('ENABLE_ANALYTICS');
  const errorReporting = useEnvVar('ENABLE_ERROR_REPORTING');
  const hotReload = useEnvVar('ENABLE_HOT_RELOAD');
  const strictCsp = useEnvVar('ENABLE_STRICT_CSP');
  const hsts = useEnvVar('ENABLE_HSTS');
  const secureCookies = useEnvVar('ENABLE_SECURE_COOKIES');
  const tefca = useEnvVar('TEFCA_ENABLED');
  
  return useMemo(() => ({
    mockApi: mockApi === 'true',
    analytics: analytics === 'true',
    errorReporting: errorReporting === 'true',
    hotReload: hotReload === 'true',
    strictCsp: strictCsp === 'true',
    hsts: hsts === 'true',
    secureCookies: secureCookies === 'true',
    tefca: tefca === 'true',
  }), [mockApi, analytics, errorReporting, hotReload, strictCsp, hsts, secureCookies, tefca]);
}