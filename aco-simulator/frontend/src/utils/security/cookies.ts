/**
 * Secure Cookie Management
 * Implements HIPAA-compliant cookie handling with security best practices
 */

import { isProduction, isDevelopment } from '../environment';

/**
 * Cookie security configuration interface
 */
export interface CookieOptions {
  /** Cookie expiration time in milliseconds */
  maxAge?: number;
  /** Cookie expiration date */
  expires?: Date;
  /** Cookie path */
  path?: string;
  /** Cookie domain */
  domain?: string;
  /** Secure flag - only send over HTTPS */
  secure?: boolean;
  /** HttpOnly flag - prevent JavaScript access */
  httpOnly?: boolean;
  /** SameSite attribute for CSRF protection */
  sameSite?: 'strict' | 'lax' | 'none';
  /** Priority hint for cookie handling */
  priority?: 'low' | 'medium' | 'high';
}

/**
 * Healthcare-specific cookie categories
 */
export enum CookieCategory {
  /** Essential cookies for application functionality */
  ESSENTIAL = 'essential',
  /** Authentication and session cookies */
  AUTHENTICATION = 'authentication',
  /** User preferences and settings */
  PREFERENCES = 'preferences',
  /** Analytics cookies (anonymized) */
  ANALYTICS = 'analytics',
  /** Performance monitoring cookies */
  PERFORMANCE = 'performance'
}

/**
 * Cookie consent status
 */
export interface CookieConsent {
  essential: boolean;
  authentication: boolean;
  preferences: boolean;
  analytics: boolean;
  performance: boolean;
  timestamp: number;
  version: string;
}

/**
 * Gets secure cookie configuration based on environment
 */
export function getSecureCookieDefaults(): CookieOptions {
  const isProd = isProduction();
  
  return {
    secure: isProd, // Only secure in production (HTTPS required)
    httpOnly: true, // Prevent XSS access to cookies
    sameSite: 'strict', // Strict CSRF protection for healthcare
    path: '/',
    maxAge: 24 * 60 * 60 * 1000, // 24 hours default
    priority: 'medium'
  };
}

/**
 * Gets category-specific cookie configuration
 */
export function getCookieConfigForCategory(category: CookieCategory): CookieOptions {
  const baseConfig = getSecureCookieDefaults();
  
  switch (category) {
    case CookieCategory.ESSENTIAL:
      return {
        ...baseConfig,
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        priority: 'high'
      };
      
    case CookieCategory.AUTHENTICATION:
      return {
        ...baseConfig,
        maxAge: 8 * 60 * 60 * 1000, // 8 hours for security
        priority: 'high',
        sameSite: 'strict' // Strictest for auth cookies
      };
      
    case CookieCategory.PREFERENCES:
      return {
        ...baseConfig,
        maxAge: 90 * 24 * 60 * 60 * 1000, // 90 days
        httpOnly: false, // Allow JavaScript access for preferences
        priority: 'medium'
      };
      
    case CookieCategory.ANALYTICS:
      return {
        ...baseConfig,
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        httpOnly: false, // Analytics may need JS access
        sameSite: 'lax', // Less strict for analytics
        priority: 'low'
      };
      
    case CookieCategory.PERFORMANCE:
      return {
        ...baseConfig,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        httpOnly: false,
        sameSite: 'lax',
        priority: 'low'
      };
      
    default:
      return baseConfig;
  }
}

/**
 * Sets a secure cookie with healthcare compliance
 */
export function setSecureCookie(
  name: string,
  value: string,
  category: CookieCategory,
  customOptions?: Partial<CookieOptions>
): boolean {
  try {
    // Validate cookie name and value
    if (!name || !value) {
      console.error('❌ Cookie name and value are required');
      return false;
    }
    
    // Check if cookies are supported
    if (!navigator.cookieEnabled) {
      console.warn('⚠️ Cookies are disabled in this browser');
      return false;
    }
    
    // Get category-specific configuration
    const config = getCookieConfigForCategory(category);
    const options = { ...config, ...customOptions };
    
    // Build cookie string
    let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
    
    // Add security attributes
    if (options.maxAge) {
      cookieString += `; Max-Age=${Math.floor(options.maxAge / 1000)}`;
    }
    
    if (options.expires) {
      cookieString += `; Expires=${options.expires.toUTCString()}`;
    }
    
    if (options.path) {
      cookieString += `; Path=${options.path}`;
    }
    
    if (options.domain) {
      cookieString += `; Domain=${options.domain}`;
    }
    
    if (options.secure) {
      cookieString += '; Secure';
    }
    
    if (options.httpOnly) {
      cookieString += '; HttpOnly';
    }
    
    if (options.sameSite) {
      cookieString += `; SameSite=${options.sameSite}`;
    }
    
    // Set the cookie
    document.cookie = cookieString;
    
    // Log in development
    if (isDevelopment()) {
      // eslint-disable-next-line no-console -- Development logging for cookie operations
      console.log(`🍪 Cookie set: ${name} (${category})`, options);
    }
    
    return true;
  } catch (error) {
  // eslint-disable-next-line no-console -- Error handling for cookie setting
  console.error('❌ Failed to set secure cookie:', error);
  return false;
}
}

/**
 * Gets a cookie value safely
 */
export function getSecureCookie(name: string): string | null {
  try {
    if (!name) {
      return null;
    }
    
    const encodedName = encodeURIComponent(name);
    const cookies = document.cookie.split(';');
    
    for (const cookie of cookies) {
      const [cookieName, cookieValue] = cookie.trim().split('=');
      
      if (cookieName === encodedName) {
        return decodeURIComponent(cookieValue ?? '');
      }
    }
    
    return null;
  } catch (error) {
    // eslint-disable-next-line no-console -- Error handling for cookie retrieval
    console.error('❌ Failed to get cookie:', error);
    return null;
  }
}

/**
 * Removes a cookie securely
 */
export function removeSecureCookie(
  name: string,
  path: string = '/',
  domain?: string
): boolean {
  try {
    if (!name) {
      return false;
    }
    
    // Set cookie with past expiration date
    let cookieString = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=${path}`;
    
    if (domain) {
      cookieString += `; Domain=${domain}`;
    }
    
    document.cookie = cookieString;
    
    if (isDevelopment()) {
      // eslint-disable-next-line no-console -- Development logging for cookie removal
      console.log(`🗑️ Cookie removed: ${name}`);
    }
    
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console -- Error handling for cookie removal
    console.error('❌ Failed to remove cookie:', error);
    return false;
  }
}

/**
 * Gets all cookies as an object
 */
export function getAllCookies(): Record<string, string> {
  try {
    const cookies: Record<string, string> = {};
    
    if (!document.cookie) {
      return cookies;
    }
    
    document.cookie.split(';').forEach(cookie => {
      const [name, value] = cookie.trim().split('=');
      if (name && value) {
        cookies[decodeURIComponent(name)] = decodeURIComponent(value);
      }
    });
    
    return cookies;
  } catch (error) {
    // eslint-disable-next-line no-console -- Error handling for getting all cookies
    console.error('❌ Failed to get all cookies:', error);
    return {};
  }
}

/**
 * Clears all cookies (for logout/security)
 */
export function clearAllCookies(): void {
  try {
    const cookies = getAllCookies();
    
    Object.keys(cookies).forEach(name => {
      removeSecureCookie(name);
      
      // Also try removing with different path/domain combinations
      removeSecureCookie(name, '/');
      removeSecureCookie(name, '/', window.location.hostname);
      removeSecureCookie(name, '/', `.${window.location.hostname}`);
    });
    
    if (isDevelopment()) {
      // eslint-disable-next-line no-console -- Development logging for cookie clearing
      console.log('🧹 All cookies cleared');
    }
  } catch (error) {
    // eslint-disable-next-line no-console -- Error handling for cookie clearing
    console.error('❌ Failed to clear all cookies:', error);
  }
}

/**
 * Cookie consent management
 */
export class CookieConsentManager {
  private static readonly CONSENT_COOKIE_NAME = 'healthcare_cookie_consent';
  private static readonly CONSENT_VERSION = '1.0';
  
  /**
   * Gets current cookie consent status
   */
  static getConsent(): CookieConsent | null {
    try {
      const consentString = getSecureCookie(this.CONSENT_COOKIE_NAME);
      
      if (!consentString) {
        return null;
      }
      
      return JSON.parse(consentString) as CookieConsent;
    } catch (error) {
      // eslint-disable-next-line no-console -- Error handling for consent retrieval
      console.error('❌ Failed to get cookie consent:', error);
      return null;
    }
  }
  
  /**
   * Sets cookie consent preferences
   */
  static setConsent(consent: Partial<CookieConsent>): boolean {
    try {
      const fullConsent: CookieConsent = {
        essential: true, // Always required
        authentication: consent.authentication ?? false,
        preferences: consent.preferences ?? false,
        analytics: consent.analytics ?? false,
        performance: consent.performance ?? false,
        timestamp: Date.now(),
        version: this.CONSENT_VERSION
      };
      
      const consentString = JSON.stringify(fullConsent);
      
      return setSecureCookie(
        this.CONSENT_COOKIE_NAME,
        consentString,
        CookieCategory.ESSENTIAL,
        {
          maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
          httpOnly: false // Allow JS access for consent management
        }
      );
    } catch (error) {
      // eslint-disable-next-line no-console -- Error handling for consent setting
      console.error('❌ Failed to set cookie consent:', error);
      return false;
    }
  }
  
  /**
   * Checks if a specific cookie category is consented
   */
  static hasConsent(category: CookieCategory): boolean {
    const consent = this.getConsent();
    
    if (!consent) {
      // Only essential cookies allowed without consent
      return category === CookieCategory.ESSENTIAL;
    }
    
    switch (category) {
      case CookieCategory.ESSENTIAL:
        return true; // Always allowed
      case CookieCategory.AUTHENTICATION:
        return consent.authentication;
      case CookieCategory.PREFERENCES:
        return consent.preferences;
      case CookieCategory.ANALYTICS:
        return consent.analytics;
      case CookieCategory.PERFORMANCE:
        return consent.performance;
      default:
        return false;
    }
  }
  
  /**
   * Removes consent and clears non-essential cookies
   */
  static revokeConsent(): void {
    try {
      removeSecureCookie(this.CONSENT_COOKIE_NAME);
      
      // Clear non-essential cookies
      const allCookies = getAllCookies();
      Object.keys(allCookies).forEach(name => {
        // Keep only essential cookies
        if (!name.startsWith('essential_') && name !== this.CONSENT_COOKIE_NAME) {
          removeSecureCookie(name);
        }
      });
      
      if (isDevelopment()) {
        // eslint-disable-next-line no-console -- Development logging for consent revocation
        console.log('🚫 Cookie consent revoked and non-essential cookies cleared');
      }
    } catch (error) {
      // eslint-disable-next-line no-console -- Error handling for consent revocation
      console.error('❌ Failed to revoke cookie consent:', error);
    }
  }
}

/**
 * Validates cookie security configuration
 */
export function validateCookieSecurity(): { isValid: boolean; issues: string[] } {
  const issues: string[] = [];
  
  // Check if cookies are enabled
  if (!navigator.cookieEnabled) {
    issues.push('Cookies are disabled in browser');
  }
  
  // Check secure context in production
  if (isProduction() && !window.isSecureContext) {
    issues.push('Application not running in secure context (HTTPS required)');
  }
  
  // Test cookie functionality
  try {
    const testCookieName = 'healthcare_security_test';
    const testValue = 'test_value_' + Date.now();
    
    // Use a non-HTTP-only cookie for testing to avoid conflicts
    setSecureCookie(testCookieName, testValue, CookieCategory.ESSENTIAL, {
      httpOnly: false // Allow JavaScript access for testing
    });
    
    const retrievedValue = getSecureCookie(testCookieName);
    
    if (retrievedValue !== testValue) {
      issues.push('Cookie functionality test failed');
    }
    
    // Clean up test cookie
    removeSecureCookie(testCookieName);
  } catch (error) {
    issues.push('Cookie security test failed');
  }
  
  return {
    isValid: issues.length === 0,
    issues
  };
}

/**
 * Initializes secure cookie management
 */
export function initializeCookieSecurity(): void {
  // eslint-disable-next-line no-console -- Initialization logging
  console.log('🍪 Initializing secure cookie management...');
  
  try {
    // Validate cookie security
    const validation = validateCookieSecurity();
    
    if (!validation.isValid) {
      // eslint-disable-next-line no-console -- Security warning for validation issues
      console.warn('⚠️ Cookie security issues detected:', validation.issues);
    }
    
    // Log configuration in development
    if (isDevelopment()) {
      // eslint-disable-next-line no-console -- Development configuration logging
      console.log('🍪 Cookie Security Configuration:');
      // eslint-disable-next-line no-console -- Development configuration logging
      console.log('- Secure cookies:', isProduction());
      // eslint-disable-next-line no-console -- Development configuration logging
      console.log('- HttpOnly by default: true');
      // eslint-disable-next-line no-console -- Development configuration logging
      console.log('- SameSite: strict');
      // eslint-disable-next-line no-console -- Development configuration logging
      console.log('- Consent management: enabled');
    }
    
    // eslint-disable-next-line no-console -- Success logging
    console.log('✅ Secure cookie management initialized');
  } catch (error) {
    // eslint-disable-next-line no-console -- Error handling for initialization failure
    console.error('❌ Cookie security initialization failed:', error);
    throw error;
  }
}