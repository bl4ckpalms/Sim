/**
 * Content Security Policy (CSP) Configuration
 * Implements comprehensive CSP headers for healthcare application security
 */

import { getConfig, isDevelopment, isProduction } from '../environment';

/**
 * CSP Configuration Constants
 */
const CSP_CONSTANTS = {
  SELF: "'self'",
  NONE: "'none'",
  UNSAFE_INLINE: "'unsafe-inline'",
  UNSAFE_EVAL: "'unsafe-eval'",
  DATA_SCHEME: "data:",
  HTTPS_SCHEME: "https:",
  GOOGLE_FONTS_API: "https://fonts.googleapis.com",
  GOOGLE_FONTS_STATIC: "https://fonts.gstatic.com",
  LOCALHOST_WS: "ws://localhost:*",
  LOCALHOST_WSS: "wss://localhost:*",
  LOCALHOST_127_WS: "ws://127.0.0.1:*",
  LOCALHOST_127_WSS: "wss://127.0.0.1:*",
  LOCALHOST_HTTP: "http://localhost:*",
  LOCALHOST_127_HTTP: "http://127.0.0.1:*",
  WILDCARD: "*"
} as const;

/**
 * CSP directive names as a union type
 */
export type CSPDirectiveName = 
  | 'default-src'
  | 'script-src'
  | 'style-src'
  | 'img-src'
  | 'connect-src'
  | 'font-src'
  | 'object-src'
  | 'media-src'
  | 'frame-src'
  | 'base-uri'
  | 'form-action'
  | 'frame-ancestors'
  | 'manifest-src'
  | 'worker-src'
  | 'child-src'
  | 'report-uri'
  | 'report-to';

/**
 * CSP source values
 */
export type CSPSource = 
  | "'self'"
  | "'none'"
  | "'unsafe-inline'"
  | "'unsafe-eval'"
  | "'strict-dynamic'"
  | 'data:'
  | 'https:'
  | 'http:'
  | string; // For URLs and other custom sources

/**
 * CSP directive configuration interface
 */
export interface CSPDirectives {
  'default-src': CSPSource[];
  'script-src': CSPSource[];
  'style-src': CSPSource[];
  'img-src': CSPSource[];
  'connect-src': CSPSource[];
  'font-src': CSPSource[];
  'object-src': CSPSource[];
  'media-src': CSPSource[];
  'frame-src': CSPSource[];
  'base-uri': CSPSource[];
  'form-action': CSPSource[];
  'frame-ancestors': CSPSource[];
  'manifest-src': CSPSource[];
  'worker-src': CSPSource[];
  'child-src': CSPSource[];
  'report-uri'?: string[];
  'report-to'?: string[];
}

/**
 * Gets the base CSP configuration for healthcare applications
 */
function getBaseCSPDirectives(): CSPDirectives {
  return {
    'default-src': [CSP_CONSTANTS.SELF],
    'script-src': [CSP_CONSTANTS.SELF],
    'style-src': [CSP_CONSTANTS.SELF, CSP_CONSTANTS.UNSAFE_INLINE, CSP_CONSTANTS.GOOGLE_FONTS_API],
    'img-src': [CSP_CONSTANTS.SELF, CSP_CONSTANTS.DATA_SCHEME, CSP_CONSTANTS.HTTPS_SCHEME],
    'connect-src': [CSP_CONSTANTS.SELF],
    'font-src': [CSP_CONSTANTS.SELF, CSP_CONSTANTS.GOOGLE_FONTS_STATIC],
    'object-src': [CSP_CONSTANTS.NONE],
    'media-src': [CSP_CONSTANTS.SELF],
    'frame-src': [CSP_CONSTANTS.NONE],
    'base-uri': [CSP_CONSTANTS.SELF],
    'form-action': [CSP_CONSTANTS.SELF],
    'frame-ancestors': [CSP_CONSTANTS.NONE],
    'manifest-src': [CSP_CONSTANTS.SELF],
    'worker-src': [CSP_CONSTANTS.SELF],
    'child-src': [CSP_CONSTANTS.NONE]
  };
}

/**
 * Applies development-specific CSP modifications
 */
function applyDevelopmentCSP(directives: CSPDirectives): CSPDirectives {
  const devDirectives = { ...directives };
  
  // Allow unsafe-inline and unsafe-eval for Vite development server
  devDirectives['script-src'] = [
    ...devDirectives['script-src'],
    CSP_CONSTANTS.UNSAFE_INLINE,
    CSP_CONSTANTS.UNSAFE_EVAL // Required for Vite HMR
  ];
  
  // Allow WebSocket connections for HMR
  devDirectives['connect-src'] = [
    ...devDirectives['connect-src'],
    CSP_CONSTANTS.LOCALHOST_WS,
    CSP_CONSTANTS.LOCALHOST_127_WS,
    CSP_CONSTANTS.LOCALHOST_WSS,
    CSP_CONSTANTS.LOCALHOST_127_WSS
  ];
  
  // Allow development server assets
  devDirectives['img-src'] = [
    ...devDirectives['img-src'],
    CSP_CONSTANTS.LOCALHOST_HTTP,
    CSP_CONSTANTS.LOCALHOST_127_HTTP
  ];
  
  return devDirectives;
}

/**
 * Applies production-specific CSP hardening
 */
function applyProductionCSP(directives: CSPDirectives): CSPDirectives {
  const prodDirectives = { ...directives };
  
  // Remove any unsafe directives in production
  prodDirectives['script-src'] = prodDirectives['script-src'].filter(
    src => !src.includes('unsafe')
  );
  
  // Add strict CSP reporting in production
  const config = getConfig();
  if (config.CSP_REPORT_URI) {
    prodDirectives['report-uri'] = [config.CSP_REPORT_URI];
  }
  
  return prodDirectives;
}

/**
 * Safely extracts origin from URL string
 */
function extractOrigin(urlString: string): string | null {
  try {
    const url = new URL(urlString);
    return `${url.protocol}//${url.host}`;
  } catch (error) {
    if (isDevelopment()) {
      console.warn(`Invalid API endpoint URL: ${urlString}`, error);
    }
    return null;
  }
}

/**
 * Adds API endpoints to connect-src directive
 */
function addApiEndpoints(directives: CSPDirectives): CSPDirectives {
  const config = getConfig();
  const updatedDirectives = { ...directives };
  
  // Get API endpoints from configuration
  const endpoints = [
    config.API_BASE_URL,
    config.FHIR_BASE_URL,
    config.CMS_API_URL
  ].filter((endpoint): endpoint is string => Boolean(endpoint));
  
  // Extract valid origins and add to connect-src
  const validOrigins = endpoints
    .map(extractOrigin)
    .filter((origin): origin is string => origin !== null)
    .filter(origin => !updatedDirectives['connect-src'].includes(origin));
  
  updatedDirectives['connect-src'].push(...validOrigins);
  
  return updatedDirectives;
}

/**
 * Converts CSP directives object to header string
 */
export function directivesToString(directives: CSPDirectives): string {
  return Object.entries(directives)
    .filter(([, values]) => values && values.length > 0)
    .map(([directive, values]) => `${directive} ${values.join(' ')}`)
    .join('; ');
}

/**
 * Cached CSP configuration to avoid recomputation
 */
let cachedCSPConfiguration: CSPDirectives | null = null;

/**
 * Gets the complete CSP configuration based on environment
 */
export function getCSPConfiguration(): CSPDirectives {
  // Return cached configuration if available (immutable in runtime)
  if (cachedCSPConfiguration) {
    return cachedCSPConfiguration;
  }
  
  let directives = getBaseCSPDirectives();
  
  // Add API endpoints
  directives = addApiEndpoints(directives);
  
  // Apply environment-specific modifications
  if (isDevelopment()) {
    directives = applyDevelopmentCSP(directives);
  } else if (isProduction()) {
    directives = applyProductionCSP(directives);
  }
  
  // Cache the configuration
  cachedCSPConfiguration = directives;
  
  return directives;
}

/**
 * Clears the cached CSP configuration (useful for testing)
 */
export function clearCSPCache(): void {
  cachedCSPConfiguration = null;
}

/**
 * Gets the CSP header string for the current environment
 */
export function getCSPHeaderString(): string {
  const directives = getCSPConfiguration();
  return directivesToString(directives);
}

/**
 * Validation result interface
 */
export interface CSPValidationResult {
  isValid: boolean;
  warnings: string[];
}

/**
 * Validates unsafe directives in production environment
 */
function validateUnsafeDirectives(directives: CSPDirectives): string[] {
  const warnings: string[] = [];
  
  if (!isProduction()) {
    return warnings;
  }
  
  if (directives['script-src'].some(src => src.includes('unsafe'))) {
    warnings.push('Unsafe script-src directives detected in production');
  }
  
  if (directives['style-src'].includes(CSP_CONSTANTS.UNSAFE_INLINE)) {
    warnings.push("'unsafe-inline' in style-src should be avoided in production");
  }
  
  return warnings;
}

/**
 * Validates required CSP directives are present
 */
function validateRequiredDirectives(directives: CSPDirectives): string[] {
  const warnings: string[] = [];
  const requiredDirectives: (keyof CSPDirectives)[] = ['default-src', 'script-src', 'object-src', 'base-uri'];
  
  requiredDirectives.forEach(directive => {
    const directiveValue = directives[directive];
    if (!directiveValue || directiveValue.length === 0) {
      warnings.push(`Missing required CSP directive: ${directive}`);
    }
  });
  
  return warnings;
}

/**
 * Validates for overly permissive directives
 */
function validatePermissiveDirectives(directives: CSPDirectives): string[] {
  const warnings: string[] = [];
  
  if (directives['default-src'].includes(CSP_CONSTANTS.WILDCARD)) {
    warnings.push("Wildcard (*) in default-src is overly permissive");
  }
  
  if (directives['script-src'].includes(CSP_CONSTANTS.WILDCARD)) {
    warnings.push("Wildcard (*) in script-src is a security risk");
  }
  
  return warnings;
}

/**
 * Validates CSP configuration for security issues
 */
export function validateCSPConfiguration(): CSPValidationResult {
  const directives = getCSPConfiguration();
  const warnings: string[] = [
    ...validateUnsafeDirectives(directives),
    ...validateRequiredDirectives(directives),
    ...validatePermissiveDirectives(directives)
  ];
  
  return {
    isValid: warnings.length === 0,
    warnings
  };
}

/**
 * Logs CSP configuration for debugging (development only)
 */
export function logCSPConfiguration(): void {
  if (!isDevelopment()) {
    return;
  }
  
  const directives = getCSPConfiguration();
  const validation = validateCSPConfiguration();
  
  console.group('🔒 Content Security Policy Configuration');
  console.log('CSP Header:', getCSPHeaderString());
  console.log('Directives:', directives);
  
  if (validation.warnings.length > 0) {
    console.warn('CSP Warnings:', validation.warnings);
  } else {
    console.log('✅ CSP configuration is valid');
  }
  
  console.groupEnd();
}