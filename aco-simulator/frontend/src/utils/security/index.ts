/**
 * Security Module Index
 * Centralized security configuration and initialization for healthcare applications
 */

// Export all security utilities
export * from './csp';
export * from './xss';
export * from './cookies';
export * from './cors';
export * from './devtools';

// Re-export from main security file for backward compatibility
export * from '../security';

import { getCSPHeaderString, logCSPConfiguration } from './csp';
import { initializeXSSProtection } from './xss';
import { initializeCookieSecurity, CookieConsentManager } from './cookies';
import { initializeCORS } from './cors';
import { initializeDevToolsSecurity } from './devtools';
import { isDevelopment, isProduction } from '../environment';

/**
 * Security initialization status
 */
interface SecurityStatus {
  csp: boolean;
  xss: boolean;
  cookies: boolean;
  cors: boolean;
  devtools: boolean;
  initialized: boolean;
  errors: string[];
}

/**
 * Global security status
 */
const securityStatus: SecurityStatus = {
  csp: false,
  xss: false,
  cookies: false,
  cors: false,
  devtools: false,
  initialized: false,
  errors: []
};

/**
 * Initializes all security components
 */
export async function initializeSecuritySuite(): Promise<SecurityStatus> {
  console.log('🔐 Initializing comprehensive security suite...');
  
  const errors: string[] = [];
  
  try {
    // Initialize CSP configuration
    try {
      logCSPConfiguration();
      securityStatus.csp = true;
      console.log('✅ CSP configuration ready');
    } catch (error) {
      const message = `CSP initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
      errors.push(message);
      console.error('❌', message);
    }
    
    // Initialize XSS protection
    try {
      initializeXSSProtection();
      securityStatus.xss = true;
    } catch (error) {
      const message = `XSS protection initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
      errors.push(message);
      console.error('❌', message);
    }
    
    // Initialize cookie security
    try {
      initializeCookieSecurity();
      securityStatus.cookies = true;
    } catch (error) {
      const message = `Cookie security initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
      errors.push(message);
      console.error('❌', message);
    }
    
    // Initialize CORS configuration
    try {
      initializeCORS();
      securityStatus.cors = true;
    } catch (error) {
      const message = `CORS initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
      errors.push(message);
      console.error('❌', message);
    }
    
    // Initialize development tools security
    try {
      initializeDevToolsSecurity();
      securityStatus.devtools = true;
    } catch (error) {
      const message = `Development tools security initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
      errors.push(message);
      console.error('❌', message);
    }
    
    // Update status
    securityStatus.errors = errors;
    securityStatus.initialized = errors.length === 0;
    
    // Log final status
    if (securityStatus.initialized) {
      console.log('🎉 Security suite initialization completed successfully');
      
      if (isDevelopment()) {
        console.log('🔐 Security Suite Status:');
        console.log('- CSP Configuration: ✅');
        console.log('- XSS Protection: ✅');
        console.log('- Cookie Security: ✅');
        console.log('- CORS Configuration: ✅');
        console.log('- DevTools Security: ✅');
      }
    } else {
      console.warn('⚠️ Security suite initialization completed with errors:', errors);
    }
    
    return securityStatus;
  } catch (error) {
    const message = `Security suite initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
    console.error('❌', message);
    
    securityStatus.errors = [...errors, message];
    securityStatus.initialized = false;
    
    throw error;
  }
}

/**
 * Gets the current security status
 */
export function getSecurityStatus(): SecurityStatus {
  return { ...securityStatus };
}

/**
 * Validates that all security components are properly initialized
 */
export function validateSecuritySuite(): { isValid: boolean; issues: string[] } {
  const issues: string[] = [];
  
  if (!securityStatus.initialized) {
    issues.push('Security suite not initialized');
  }
  
  if (!securityStatus.csp) {
    issues.push('CSP configuration not initialized');
  }
  
  if (!securityStatus.xss) {
    issues.push('XSS protection not initialized');
  }
  
  if (!securityStatus.cookies) {
    issues.push('Cookie security not initialized');
  }
  
  if (!securityStatus.cors) {
    issues.push('CORS configuration not initialized');
  }
  
  if (!securityStatus.devtools) {
    issues.push('Development tools security not initialized');
  }
  
  // Add any initialization errors
  issues.push(...securityStatus.errors);
  
  return {
    isValid: issues.length === 0,
    issues
  };
}

/**
 * React hook for security status
 */
export function useSecurityStatus() {
  const [status, setStatus] = React.useState<SecurityStatus>(securityStatus);
  
  React.useEffect(() => {
    // Initialize security if not already done
    if (!securityStatus.initialized) {
      initializeSecuritySuite().then(newStatus => {
        setStatus(newStatus);
      }).catch(error => {
        // eslint-disable-next-line no-console -- Error handling for security initialization
        console.error('Security initialization failed in hook:', error);
        setStatus(securityStatus);
      });
    }
  }, []);
  
  return status;
}

/**
 * Security headers for manual application
 */
export function getSecurityHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};
  
  // Add CSP header
  if (securityStatus.csp) {
    headers['Content-Security-Policy'] = getCSPHeaderString();
  }
  
  // Add other security headers
  headers['X-Content-Type-Options'] = 'nosniff';
  headers['X-Frame-Options'] = 'DENY';
  headers['X-XSS-Protection'] = '1; mode=block';
  headers['Referrer-Policy'] = 'strict-origin-when-cross-origin';
  headers['Permissions-Policy'] = [
    'camera=()',
    'microphone=()',
    'geolocation=()',
    'payment=()',
    'usb=()',
    'magnetometer=()',
    'gyroscope=()',
    'accelerometer=()'
  ].join(', ');
  
  // Add HSTS in production
  if (isProduction()) {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains; preload';
  }
  
  return headers;
}

/**
 * Emergency security shutdown (clears all sensitive data)
 */
export function emergencySecurityShutdown(): void {
  console.warn('🚨 EMERGENCY SECURITY SHUTDOWN INITIATED');
  
  try {
    // Clear all cookies
    if (securityStatus.cookies) {
      CookieConsentManager.revokeConsent();
    }
    
    // Clear all storage
    if (window.sessionStorage) {
      window.sessionStorage.clear();
    }
    
    if (window.localStorage) {
      window.localStorage.clear();
    }
    
    // Clear caches
    if ('caches' in window) {
      caches.keys().then(names => {
        return Promise.all(names.map(name => caches.delete(name)));
      }).catch(error => {
        // eslint-disable-next-line no-console -- Error handling for cache clearing
        console.error('Failed to clear caches:', error);
      });
    }
    
    // Clear any global sensitive data
    const sensitiveGlobals = [
      'patientData', 'memberInfo', 'healthcareData', 'phi', 'pii', 'medicalRecords'
    ];
    
    sensitiveGlobals.forEach(globalVar => {
      if ((window as any)[globalVar]) {
        delete (window as any)[globalVar];
      }
    });
    
    console.log('✅ Emergency security shutdown completed');
  } catch (error) {
    console.error('❌ Emergency security shutdown failed:', error);
  }
}

// Import React for the hook
import React from 'react';