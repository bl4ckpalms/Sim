/**
 * Security Configuration Utilities
 * Provides security-related configuration and utilities based on environment variables
 */

import { getConfig, isDevelopment, isProduction } from './environment';

/**
 * Content Security Policy configuration
 */
export interface CSPConfig {
  defaultSrc: string[];
  scriptSrc: string[];
  styleSrc: string[];
  imgSrc: string[];
  connectSrc: string[];
  fontSrc: string[];
  objectSrc: string[];
  mediaSrc: string[];
  frameSrc: string[];
  baseUri: string[];
  formAction: string[];
  frameAncestors: string[];
}

/**
 * Security headers configuration
 */
export interface SecurityHeaders {
  'Content-Security-Policy'?: string;
  'X-Content-Type-Options': string;
  'X-Frame-Options': string;
  'X-XSS-Protection': string;
  'Referrer-Policy': string;
  'Permissions-Policy': string;
  'Strict-Transport-Security'?: string;
}

/**
 * Gets Content Security Policy configuration based on environment
 */
export function getCSPConfig(): CSPConfig {
  const config = getConfig();
  const isDev = isDevelopment();
  
  const baseConfig: CSPConfig = {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    imgSrc: ["'self'", "data:", "https:"],
    connectSrc: ["'self'"],
    fontSrc: ["'self'", "https://fonts.gstatic.com"],
    objectSrc: ["'none'"],
    mediaSrc: ["'self'"],
    frameSrc: ["'none'"],
    baseUri: ["'self'"],
    formAction: ["'self'"],
    frameAncestors: ["'none'"]
  };
  
  // Development-specific CSP adjustments
  if (isDev) {
    baseConfig.scriptSrc.push("'unsafe-inline'", "'unsafe-eval'"); // Required for Vite HMR
    baseConfig.connectSrc.push("ws://localhost:*", "ws://127.0.0.1:*"); // WebSocket for HMR
  }
  
  // Add API endpoints to connect-src
  if (config.API_BASE_URL) {
    const apiUrl = new URL(config.API_BASE_URL);
    baseConfig.connectSrc.push(`${apiUrl.protocol}//${apiUrl.host}`);
  }
  
  if (config.FHIR_BASE_URL) {
    const fhirUrl = new URL(config.FHIR_BASE_URL);
    baseConfig.connectSrc.push(`${fhirUrl.protocol}//${fhirUrl.host}`);
  }
  
  if (config.CMS_API_URL) {
    const cmsUrl = new URL(config.CMS_API_URL);
    baseConfig.connectSrc.push(`${cmsUrl.protocol}//${cmsUrl.host}`);
  }
  
  // Add CSP report URI if configured
  if (config.CSP_REPORT_URI) {
    const reportUrl = new URL(config.CSP_REPORT_URI);
    baseConfig.connectSrc.push(`${reportUrl.protocol}//${reportUrl.host}`);
  }
  
  return baseConfig;
}

/**
 * Converts CSP configuration to header string
 */
export function cspConfigToString(cspConfig: CSPConfig): string {
  const directives = Object.entries(cspConfig).map(([directive, sources]) => {
    const kebabDirective = directive.replace(/([A-Z])/g, '-$1').toLowerCase();
    return `${kebabDirective} ${sources.join(' ')}`;
  });
  
  return directives.join('; ');
}

/**
 * Gets security headers configuration
 */
export function getSecurityHeaders(): SecurityHeaders {
  const config = getConfig();
  const isProd = isProduction();
  const cspConfig = getCSPConfig();
  
  const headers: SecurityHeaders = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': [
      'camera=()',
      'microphone=()',
      'geolocation=()',
      'payment=()',
      'usb=()',
      'magnetometer=()',
      'gyroscope=()',
      'accelerometer=()'
    ].join(', ')
  };
  
  // Add CSP header if security headers are enabled
  if (config.ENABLE_SECURITY_HEADERS) {
    headers['Content-Security-Policy'] = cspConfigToString(cspConfig);
  }
  
  // Add HSTS header for production HTTPS
  if (isProd && config.API_BASE_URL?.startsWith('https://')) {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains; preload';
  }
  
  return headers;
}

/**
 * Validates that sensitive data is not exposed in client bundle
 */
export function validateClientSecurity(): void {
  const sensitivePatterns = [
    /password/i,
    /secret/i,
    /private.*key/i,
    /api.*key/i,
    /token/i,
    /credential/i
  ];
  
  // Check environment variables for sensitive patterns
  const envVars = import.meta.env;
  const exposedSensitiveVars: string[] = [];
  
  Object.keys(envVars).forEach(key => {
    if (key.startsWith('VITE_')) {
      const value = envVars[key];
      if (typeof value === 'string') {
        sensitivePatterns.forEach(pattern => {
          if (pattern.test(key) || pattern.test(value)) {
            exposedSensitiveVars.push(key);
          }
        });
      }
    }
  });
  
  if (exposedSensitiveVars.length > 0) {
    // eslint-disable-next-line no-console
    console.error('🚨 SECURITY WARNING: Potentially sensitive data exposed in client bundle:', exposedSensitiveVars);
    
    if (isProduction()) {
      throw new Error('Sensitive data detected in production client bundle. Build aborted for security.');
    }
  }
}

/**
 * Sanitizes error messages to prevent information disclosure
 */
export function sanitizeErrorMessage(error: Error | string): string {
  const message = typeof error === 'string' ? error : error.message;
  
  // In production, return generic error messages for security
  if (isProduction()) {
    // Check for specific error types that are safe to show
    const safeErrorPatterns = [
      /network.*error/i,
      /connection.*failed/i,
      /timeout/i,
      /not.*found/i,
      /unauthorized/i,
      /forbidden/i,
      /validation.*error/i
    ];
    
    const isSafeError = safeErrorPatterns.some(pattern => pattern.test(message));
    
    if (isSafeError) {
      return message;
    }
    
    return 'An error occurred while processing your request. Please try again or contact support if the problem persists.';
  }
  
  // In development, show full error messages for debugging
  return message;
}

/**
 * Validates API endpoint security
 */
export function validateApiEndpointSecurity(url: string): boolean {
  try {
    const parsedUrl = new URL(url);
    
    // Require HTTPS in production
    if (isProduction() && parsedUrl.protocol !== 'https:') {
      console.error(`🚨 SECURITY ERROR: Non-HTTPS API endpoint in production: ${url}`);
      return false;
    }
    
    // Check for localhost/127.0.0.1 in production
    if (isProduction() && (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1')) {
      // eslint-disable-next-line no-console
      console.error(`🚨 SECURITY ERROR: Localhost API endpoint in production: ${url}`);
      return false;
    }
    
    // Validate allowed domains for healthcare compliance
    const allowedDomains = [
      'cms.gov',
      'healthcare.gov',
      'hhs.gov',
      'localhost',
      '127.0.0.1'
    ];
    
    const isAllowedDomain = allowedDomains.some(domain =>
      parsedUrl.hostname === domain || parsedUrl.hostname.endsWith(`.${domain}`)
    );
    
    if (!isAllowedDomain && isProduction()) {
      // eslint-disable-next-line no-console
      console.warn(`⚠️  API endpoint not in allowed domains list: ${url}`);
    }
    
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`🚨 SECURITY ERROR: Invalid API endpoint URL: ${url}`, error);
    return false;
  }
}

/**
 * Gets secure cookie configuration
 */
export function getSecureCookieConfig() {
  const isProd = isProduction();
  
  return {
    secure: isProd, // Only send over HTTPS in production
    httpOnly: true, // Prevent XSS access to cookies
    sameSite: 'strict' as const, // CSRF protection
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    path: '/'
  };
}

/**
 * Initializes security configuration and performs security checks
 * @deprecated Use initializeSecuritySuite from './security/index' instead
 */
export function initializeSecurity(): void {
  // eslint-disable-next-line no-console
  console.log('🔒 Initializing security configuration...');
  
  try {
    // Validate client-side security
    validateClientSecurity();
    
    // Validate API endpoints
    const config = getConfig();
    validateApiEndpointSecurity(config.API_BASE_URL);
    validateApiEndpointSecurity(config.FHIR_BASE_URL);
    validateApiEndpointSecurity(config.CMS_API_URL);
    
    // Log security configuration (without sensitive data)
    const securityHeaders = getSecurityHeaders();
    // eslint-disable-next-line no-console
    console.log('✅ Security headers configured:', Object.keys(securityHeaders));
    
    if (config.ENABLE_SECURITY_HEADERS) {
      // eslint-disable-next-line no-console
      console.log('✅ Content Security Policy enabled');
    }
    
    if (config.AUDIT_LOG_ENABLED) {
      // eslint-disable-next-line no-console
      console.log('✅ Audit logging enabled for healthcare compliance');
    }
    
    // eslint-disable-next-line no-console
    console.log('✅ Security initialization complete');
    // eslint-disable-next-line no-console
    console.warn('⚠️ This method is deprecated. Use initializeSecuritySuite from ./security/index instead');
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ Security initialization failed:', error);
    throw error;
  }
}