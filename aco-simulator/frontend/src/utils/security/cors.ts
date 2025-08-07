/**
 * CORS Configuration and Validation
 * Implements secure CORS policies for healthcare applications
 */

import { getConfig, isDevelopment, isProduction } from '../environment';

/**
 * CORS configuration interface
 */
export interface CORSConfig {
  /** Allowed origins for CORS requests */
  allowedOrigins: string[];
  /** Allowed HTTP methods */
  allowedMethods: string[];
  /** Allowed headers */
  allowedHeaders: string[];
  /** Headers exposed to the client */
  exposedHeaders: string[];
  /** Whether to allow credentials */
  allowCredentials: boolean;
  /** Preflight cache duration in seconds */
  maxAge: number;
}

/**
 * Gets the base CORS configuration for healthcare applications
 */
function getBaseCORSConfig(): CORSConfig {
  return {
    allowedOrigins: [],
    allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD'],
    allowedHeaders: [
      'Accept',
      'Accept-Language',
      'Content-Language',
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-CSRF-Token',
      'X-API-Version',
      'X-Client-Version'
    ],
    exposedHeaders: [
      'X-Total-Count',
      'X-Page-Count',
      'X-Rate-Limit-Remaining',
      'X-Rate-Limit-Reset'
    ],
    allowCredentials: true, // Required for authentication cookies
    maxAge: 86400 // 24 hours
  };
}

/**
 * Gets development-specific CORS configuration
 */
function getDevelopmentCORSConfig(): CORSConfig {
  const baseConfig = getBaseCORSConfig();
  
  return {
    ...baseConfig,
    allowedOrigins: [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3001',
      'http://localhost:8000', // Backend dev server
      'http://127.0.0.1:8000'
    ]
  };
}

/**
 * Gets production-specific CORS configuration
 */
function getProductionCORSConfig(): CORSConfig {
  const baseConfig = getBaseCORSConfig();
  const config = getConfig();
  
  // Extract domains from API URLs
  const allowedDomains = new Set<string>();
  
  // Add API domains
  try {
    if (config.API_BASE_URL) {
      const apiUrl = new URL(config.API_BASE_URL);
      allowedDomains.add(`${apiUrl.protocol}//${apiUrl.host}`);
    }
    
    if (config.FHIR_BASE_URL) {
      const fhirUrl = new URL(config.FHIR_BASE_URL);
      allowedDomains.add(`${fhirUrl.protocol}//${fhirUrl.host}`);
    }
    
    if (config.CMS_API_URL) {
      const cmsUrl = new URL(config.CMS_API_URL);
      allowedDomains.add(`${cmsUrl.protocol}//${cmsUrl.host}`);
    }
  } catch (error) {
    console.error('❌ Failed to parse API URLs for CORS configuration:', error);
  }
  
  // Add healthcare-specific trusted domains
  const trustedDomains = [
    'https://api.cms.gov',
    'https://fhir.cms.gov',
    'https://sandbox.cms.gov',
    'https://api.healthcare.gov',
    'https://fhir.healthcare.gov'
  ];
  
  trustedDomains.forEach(domain => allowedDomains.add(domain));
  
  return {
    ...baseConfig,
    allowedOrigins: Array.from(allowedDomains),
    maxAge: 3600 // 1 hour in production for better security
  };
}

/**
 * Gets CORS configuration based on environment
 */
export function getCORSConfiguration(): CORSConfig {
  if (isDevelopment()) {
    return getDevelopmentCORSConfig();
  } else if (isProduction()) {
    return getProductionCORSConfig();
  } else {
    // Staging or other environments
    return getProductionCORSConfig(); // Use production config as default
  }
}

/**
 * Validates if an origin is allowed
 */
export function isOriginAllowed(origin: string): boolean {
  if (!origin) {
    return false;
  }
  
  const corsConfig = getCORSConfiguration();
  
  // Check exact match
  if (corsConfig.allowedOrigins.includes(origin)) {
    return true;
  }
  
  // In development, allow localhost with any port
  if (isDevelopment()) {
    try {
      const originUrl = new URL(origin);
      const isLocalhost = originUrl.hostname === 'localhost' || originUrl.hostname === '127.0.0.1';
      const isHttpOrHttps = originUrl.protocol === 'http:' || originUrl.protocol === 'https:';
      
      return isLocalhost && isHttpOrHttps;
    } catch (error) {
      return false;
    }
  }
  
  return false;
}

/**
 * Validates if a method is allowed
 */
export function isMethodAllowed(method: string): boolean {
  const corsConfig = getCORSConfiguration();
  return corsConfig.allowedMethods.includes(method.toUpperCase());
}

/**
 * Validates if headers are allowed
 */
export function areHeadersAllowed(headers: string[]): boolean {
  const corsConfig = getCORSConfiguration();
  const allowedHeaders = corsConfig.allowedHeaders.map(h => h.toLowerCase());
  
  return headers.every(header => 
    allowedHeaders.includes(header.toLowerCase())
  );
}

/**
 * Creates CORS headers for a response
 */
export function createCORSHeaders(
  requestOrigin?: string,
  requestMethod?: string,
  requestHeaders?: string[]
): Record<string, string> {
  const corsConfig = getCORSConfiguration();
  const headers: Record<string, string> = {};
  
  // Check origin
  if (requestOrigin && isOriginAllowed(requestOrigin)) {
    headers['Access-Control-Allow-Origin'] = requestOrigin;
  } else if (isDevelopment() && !requestOrigin) {
    // Allow no origin in development (for same-origin requests)
    headers['Access-Control-Allow-Origin'] = '*';
  }
  
  // Set credentials
  if (corsConfig.allowCredentials) {
    headers['Access-Control-Allow-Credentials'] = 'true';
  }
  
  // Set allowed methods
  headers['Access-Control-Allow-Methods'] = corsConfig.allowedMethods.join(', ');
  
  // Set allowed headers
  if (requestHeaders && requestHeaders.length > 0) {
    const validHeaders = requestHeaders.filter(header =>
      corsConfig.allowedHeaders.map(h => h.toLowerCase()).includes(header.toLowerCase())
    );
    
    if (validHeaders.length > 0) {
      headers['Access-Control-Allow-Headers'] = validHeaders.join(', ');
    }
  } else {
    headers['Access-Control-Allow-Headers'] = corsConfig.allowedHeaders.join(', ');
  }
  
  // Set exposed headers
  if (corsConfig.exposedHeaders.length > 0) {
    headers['Access-Control-Expose-Headers'] = corsConfig.exposedHeaders.join(', ');
  }
  
  // Set max age for preflight cache
  headers['Access-Control-Max-Age'] = corsConfig.maxAge.toString();
  
  return headers;
}

/**
 * Validates CORS configuration for security issues
 */
export function validateCORSConfiguration(): { isValid: boolean; warnings: string[] } {
  const corsConfig = getCORSConfiguration();
  const warnings: string[] = [];
  
  // Check for wildcard origins in production
  if (isProduction() && corsConfig.allowedOrigins.includes('*')) {
    warnings.push('Wildcard origin (*) should not be used in production');
  }
  
  // Check for insecure origins in production
  if (isProduction()) {
    corsConfig.allowedOrigins.forEach(origin => {
      if (origin.startsWith('http://') && !origin.includes('localhost')) {
        warnings.push(`Insecure HTTP origin in production: ${origin}`);
      }
    });
  }
  
  // Check for overly permissive methods
  const dangerousMethods = ['TRACE', 'CONNECT'];
  dangerousMethods.forEach(method => {
    if (corsConfig.allowedMethods.includes(method)) {
      warnings.push(`Potentially dangerous HTTP method allowed: ${method}`);
    }
  });
  
  // Check for sensitive headers
  const sensitiveHeaders = ['Authorization', 'Cookie', 'Set-Cookie'];
  sensitiveHeaders.forEach(header => {
    if (corsConfig.exposedHeaders.includes(header)) {
      warnings.push(`Sensitive header exposed: ${header}`);
    }
  });
  
  // Check max age
  if (corsConfig.maxAge > 86400) { // More than 24 hours
    warnings.push('CORS preflight cache duration is very long (>24 hours)');
  }
  
  return {
    isValid: warnings.length === 0,
    warnings
  };
}

/**
 * Logs CORS configuration for debugging
 */
export function logCORSConfiguration(): void {
  if (!isDevelopment()) {
    return;
  }
  
  const corsConfig = getCORSConfiguration();
  const validation = validateCORSConfiguration();
  
  console.group('🌐 CORS Configuration');
  console.log('Allowed Origins:', corsConfig.allowedOrigins);
  console.log('Allowed Methods:', corsConfig.allowedMethods);
  console.log('Allowed Headers:', corsConfig.allowedHeaders);
  console.log('Exposed Headers:', corsConfig.exposedHeaders);
  console.log('Allow Credentials:', corsConfig.allowCredentials);
  console.log('Max Age:', corsConfig.maxAge);
  
  if (validation.warnings.length > 0) {
    console.warn('CORS Warnings:', validation.warnings);
  } else {
    console.log('✅ CORS configuration is valid');
  }
  
  console.groupEnd();
}

/**
 * Fetch wrapper with CORS validation
 */
export async function secureFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  try {
    // Validate the request URL origin
    const requestUrl = new URL(url);
    const origin = `${requestUrl.protocol}//${requestUrl.host}`;
    
    if (!isOriginAllowed(origin)) {
      throw new Error(`CORS: Origin not allowed: ${origin}`);
    }
    
    // Validate method
    const method = options.method || 'GET';
    if (!isMethodAllowed(method)) {
      throw new Error(`CORS: Method not allowed: ${method}`);
    }
    
    // Add CORS headers if needed
    const headers = new Headers(options.headers);
    
    // Add origin header for cross-origin requests
    if (window.location.origin !== origin) {
      headers.set('Origin', window.location.origin);
    }
    
    // Make the request
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include' // Include cookies for authentication
    });
    
    return response;
  } catch (error) {
    console.error('❌ Secure fetch failed:', error);
    throw error;
  }
}

/**
 * Initializes CORS configuration
 */
export function initializeCORS(): void {
  console.log('🌐 Initializing CORS configuration...');
  
  try {
    // Validate CORS configuration
    const validation = validateCORSConfiguration();
    
    if (!validation.isValid) {
      console.warn('⚠️ CORS configuration issues detected:', validation.warnings);
    }
    
    // Log configuration in development
    if (isDevelopment()) {
      logCORSConfiguration();
    }
    
    console.log('✅ CORS configuration initialized');
  } catch (error) {
    console.error('❌ CORS initialization failed:', error);
    throw error;
  }
}