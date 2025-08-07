/**
 * Security Configuration Tests
 * Tests for HIPAA-compliant security configurations
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';

// Mock environment before importing modules
const mockEnv = {
  NODE_ENV: 'test',
  VITE_API_BASE_URL: 'https://api.test.com',
  VITE_FHIR_BASE_URL: 'https://fhir.test.com',
  VITE_CMS_API_URL: 'https://api.cms.gov',
  VITE_ENABLE_SECURITY_HEADERS: 'true',
  VITE_CSP_REPORT_URI: 'https://csp-reports.test.com/report',
  VITE_ENABLE_PHI_LOGGING: 'false',
  VITE_AUDIT_LOG_ENABLED: 'true'
};

// Mock import.meta.env
Object.defineProperty(global, 'import', {
  value: {
    meta: {
      env: mockEnv
    }
  }
});

// Import modules after mocking
import {
  getCSPConfiguration,
  getCSPHeaderString,
  validateCSPConfiguration,
  directivesToString
} from '../../src/utils/security/csp';

import {
  sanitizeHTML,
  sanitizeText,
  sanitizePHI,
  validateContentSafety
} from '../../src/utils/security/xss';

import {
  setSecureCookie,
  getSecureCookie,
  removeSecureCookie,
  CookieCategory,
  CookieConsentManager
} from '../../src/utils/security/cookies';

import {
  getCORSConfiguration,
  isOriginAllowed,
  isMethodAllowed,
  createCORSHeaders
} from '../../src/utils/security/cors';

describe('Content Security Policy (CSP)', () => {
  it('should generate valid CSP configuration', () => {
    const cspConfig = getCSPConfiguration();
    
    expect(cspConfig).toBeDefined();
    expect(cspConfig['default-src']).toContain("'self'");
    expect(cspConfig['object-src']).toContain("'none'");
    expect(cspConfig['frame-ancestors']).toContain("'none'");
  });
  
  it('should convert CSP directives to header string', () => {
    const directives = {
      'default-src': ["'self'"],
      'script-src': ["'self'", "'unsafe-inline'"],
      'object-src': ["'none'"]
    };
    
    const headerString = directivesToString(directives);
    
    expect(headerString).toContain("default-src 'self'");
    expect(headerString).toContain("script-src 'self' 'unsafe-inline'");
    expect(headerString).toContain("object-src 'none'");
  });
  
  it('should validate CSP configuration', () => {
    const validation = validateCSPConfiguration();
    
    expect(validation).toHaveProperty('isValid');
    expect(validation).toHaveProperty('warnings');
    expect(Array.isArray(validation.warnings)).toBe(true);
  });
  
  it('should include API endpoints in connect-src', () => {
    const cspConfig = getCSPConfiguration();
    const connectSrc = cspConfig['connect-src'];
    
    expect(connectSrc).toContain('https://api.test.com');
    expect(connectSrc).toContain('https://fhir.test.com');
    expect(connectSrc).toContain('https://api.cms.gov');
  });
});

describe('XSS Protection', () => {
  it('should sanitize HTML content', () => {
    const dirtyHTML = '<script>alert("xss")</script><p>Safe content</p>';
    const sanitized = sanitizeHTML(dirtyHTML);
    
    expect(sanitized).not.toContain('<script>');
    expect(sanitized).toContain('<p>Safe content</p>');
  });
  
  it('should sanitize text content', () => {
    const dirtyText = '<script>alert("xss")</script>Safe text';
    const sanitized = sanitizeText(dirtyText);
    
    expect(sanitized).not.toContain('<script>');
    expect(sanitized).toBe('Safe text');
  });
  
  it('should sanitize PHI data', () => {
    const phiData = 'Patient SSN: 123-45-6789, Email: patient@example.com';
    const sanitized = sanitizePHI(phiData);
    
    expect(sanitized).not.toContain('123-45-6789');
    expect(sanitized).not.toContain('patient@example.com');
    expect(sanitized).toContain('[REDACTED]');
  });
  
  it('should validate content safety', () => {
    const unsafeContent = '<script>alert("xss")</script>';
    const validation = validateContentSafety(unsafeContent);
    
    expect(validation.isSafe).toBe(false);
    expect(validation.issues).toContain('Script tags detected');
    expect(validation.sanitized).not.toContain('<script>');
  });
  
  it('should allow safe HTML tags', () => {
    const safeHTML = '<p><strong>Important:</strong> This is safe content</p>';
    const sanitized = sanitizeHTML(safeHTML);
    
    expect(sanitized).toBe(safeHTML);
  });
  
  it('should remove dangerous attributes', () => {
    const dangerousHTML = '<p onclick="alert(\'xss\')">Click me</p>';
    const sanitized = sanitizeHTML(dangerousHTML);
    
    expect(sanitized).not.toContain('onclick');
    expect(sanitized).toContain('<p>Click me</p>');
  });
});

describe('Cookie Security', () => {
  // Mock document.cookie
  let mockCookies: string[] = [];
  
  beforeEach(() => {
    mockCookies = [];
    
    Object.defineProperty(document, 'cookie', {
      get: () => mockCookies.join('; '),
      set: (value: string) => {
        const [nameValue] = value.split(';');
        const existingIndex = mockCookies.findIndex(cookie => 
          cookie.split('=')[0] === nameValue.split('=')[0]
        );
        
        if (existingIndex >= 0) {
          mockCookies[existingIndex] = nameValue;
        } else {
          mockCookies.push(nameValue);
        }
      },
      configurable: true
    });
    
    // Mock navigator.cookieEnabled
    Object.defineProperty(navigator, 'cookieEnabled', {
      value: true,
      configurable: true
    });
  });
  
  afterEach(() => {
    mockCookies = [];
  });
  
  it('should set secure cookies', () => {
    const result = setSecureCookie('test_cookie', 'test_value', CookieCategory.ESSENTIAL);
    
    expect(result).toBe(true);
    expect(document.cookie).toContain('test_cookie=test_value');
  });
  
  it('should get cookie values', () => {
    setSecureCookie('test_cookie', 'test_value', CookieCategory.ESSENTIAL);
    const value = getSecureCookie('test_cookie');
    
    expect(value).toBe('test_value');
  });
  
  it('should remove cookies', () => {
    setSecureCookie('test_cookie', 'test_value', CookieCategory.ESSENTIAL);
    const removed = removeSecureCookie('test_cookie');
    
    expect(removed).toBe(true);
  });
  
  it('should handle cookie consent', () => {
    const consent = {
      analytics: true,
      preferences: true,
      performance: false
    };
    
    const result = CookieConsentManager.setConsent(consent);
    expect(result).toBe(true);
    
    const retrievedConsent = CookieConsentManager.getConsent();
    expect(retrievedConsent).toBeDefined();
    expect(retrievedConsent?.analytics).toBe(true);
    expect(retrievedConsent?.essential).toBe(true); // Always true
  });
  
  it('should check consent for categories', () => {
    CookieConsentManager.setConsent({ analytics: true, preferences: false });
    
    expect(CookieConsentManager.hasConsent(CookieCategory.ESSENTIAL)).toBe(true);
    expect(CookieConsentManager.hasConsent(CookieCategory.ANALYTICS)).toBe(true);
    expect(CookieConsentManager.hasConsent(CookieCategory.PREFERENCES)).toBe(false);
  });
});

describe('CORS Configuration', () => {
  it('should generate valid CORS configuration', () => {
    const corsConfig = getCORSConfiguration();
    
    expect(corsConfig).toBeDefined();
    expect(corsConfig.allowedMethods).toContain('GET');
    expect(corsConfig.allowedMethods).toContain('POST');
    expect(corsConfig.allowCredentials).toBe(true);
  });
  
  it('should validate allowed origins', () => {
    expect(isOriginAllowed('https://api.test.com')).toBe(true);
    expect(isOriginAllowed('https://malicious.com')).toBe(false);
  });
  
  it('should validate allowed methods', () => {
    expect(isMethodAllowed('GET')).toBe(true);
    expect(isMethodAllowed('POST')).toBe(true);
    expect(isMethodAllowed('TRACE')).toBe(false);
  });
  
  it('should create CORS headers', () => {
    const headers = createCORSHeaders('https://api.test.com', 'GET', ['Content-Type']);
    
    expect(headers).toHaveProperty('Access-Control-Allow-Origin');
    expect(headers).toHaveProperty('Access-Control-Allow-Methods');
    expect(headers).toHaveProperty('Access-Control-Allow-Headers');
  });
  
  it('should include healthcare domains in allowed origins', () => {
    const corsConfig = getCORSConfiguration();
    
    expect(corsConfig.allowedOrigins).toContain('https://api.cms.gov');
  });
});

describe('Security Integration', () => {
  it('should handle empty or null inputs safely', () => {
    expect(sanitizeHTML('')).toBe('');
    expect(sanitizeText('')).toBe('');
    expect(getSecureCookie('')).toBeNull();
  });
  
  it('should prevent XSS in various contexts', () => {
    const xssPayloads = [
      '<script>alert("xss")</script>',
      '<img src="x" onerror="alert(\'xss\')">',
      '<svg onload="alert(\'xss\')">',
      'javascript:alert("xss")',
      '<iframe src="javascript:alert(\'xss\')"></iframe>'
    ];
    
    xssPayloads.forEach(payload => {
      const sanitized = sanitizeHTML(payload);
      expect(sanitized).not.toContain('alert');
      expect(sanitized).not.toContain('javascript:');
    });
  });
  
  it('should handle healthcare-specific data patterns', () => {
    const healthcareData = `
      Patient: John Doe
      SSN: 123-45-6789
      Phone: 555-123-4567
      Email: john.doe@example.com
      Address: 123 Main St, Anytown, ST 12345
      DOB: 01/15/1980
      MRN: MED123456
    `;
    
    const sanitized = sanitizePHI(healthcareData);
    
    expect(sanitized).not.toContain('123-45-6789');
    expect(sanitized).not.toContain('555-123-4567');
    expect(sanitized).not.toContain('john.doe@example.com');
    expect(sanitized).toContain('[REDACTED]');
  });
  
  it('should maintain data integrity while sanitizing', () => {
    const medicalContent = `
      <h2>Patient Care Plan</h2>
      <p><strong>Diagnosis:</strong> Type 2 Diabetes</p>
      <ul>
        <li>Monitor blood glucose levels</li>
        <li>Take medication as prescribed</li>
        <li>Follow dietary guidelines</li>
      </ul>
    `;
    
    const sanitized = sanitizeHTML(medicalContent, { allowTables: false });
    
    expect(sanitized).toContain('<h2>Patient Care Plan</h2>');
    expect(sanitized).toContain('<strong>Diagnosis:</strong>');
    expect(sanitized).toContain('<ul>');
    expect(sanitized).toContain('<li>');
  });
});