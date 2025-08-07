/**
 * @fileoverview Comprehensive security utility tests
 * Tests for XSS prevention, input validation, and security headers
 */

import { describe, it, expect, jest } from '@jest/globals';
import { 
  getCSPConfig, 
  cspConfigToString, 
  getSecurityHeaders, 
  sanitizeErrorMessage,
  validateApiEndpointSecurity,
  getSecureCookieConfig
} from './security';

// Mock environment utilities
jest.mock('./environment', () => ({
  getConfig: jest.fn(() => ({
    API_BASE_URL: 'https://api.example.com',
    FHIR_BASE_URL: 'https://fhir.example.com',
    CMS_API_URL: 'https://cms.example.com',
    ENABLE_SECURITY_HEADERS: true,
    AUDIT_LOG_ENABLED: true,
    CSP_REPORT_URI: 'https://csp.example.com/report',
  })),
  isDevelopment: jest.fn(() => false),
  isProduction: jest.fn(() => false),
}));

describe('Security Utilities', () => {
  describe('getCSPConfig', () => {
    it('should generate CSP configuration for production', () => {
      const csp = getCSPConfig();
      
      expect(csp.defaultSrc).toEqual(["'self'"]);
      expect(csp.scriptSrc).toEqual(["'self'"]);
      expect(csp.styleSrc).toContain("'self'");
      expect(csp.connectSrc).toContain("'self'");
    });

    it('should include development-specific CSP rules', () => {
      const { isDevelopment } = require('./environment');
      (isDevelopment as jest.Mock).mockReturnValue(true);
      
      const csp = getCSPConfig();
      
      expect(csp.scriptSrc).toContain("'unsafe-inline'");
      expect(csp.connectSrc).toContain('ws://localhost:*');
    });
  });

  describe('getSecurityHeaders', () => {
    it('should generate security headers', () => {
      const headers = getSecurityHeaders();
      
      expect(headers['X-Content-Type-Options']).toBe('nosniff');
      expect(headers['X-Frame-Options']).toBe('DENY');
      expect(headers['X-XSS-Protection']).toBe('1; mode=block');
      expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    });

    it('should include CSP when enabled', () => {
      const headers = getSecurityHeaders();
      
      expect(headers['Content-Security-Policy']).toBeDefined();
    });
  });

  describe('sanitizeErrorMessage', () => {
    it('should sanitize error messages in production', () => {
      const { isProduction } = require('./environment');
      (isProduction as jest.Mock).mockReturnValue(true);
      
      const error = new Error('Database connection failed: password invalid');
      const sanitized = sanitizeErrorMessage(error);
      
      expect(sanitized).toBe('An error occurred while processing your request. Please try again or contact support if the problem persists.');
    });

    it('should show full error messages in development', () => {
      const { isProduction } = require('./environment');
      (isProduction as jest.Mock).mockReturnValue(false);
      
      const error = new Error('Detailed error message');
      const sanitized = sanitizeErrorMessage(error);
      
      expect(sanitized).toBe('Detailed error message');
    });
  });

  describe('validateApiEndpointSecurity', () => {
    it('should validate HTTPS in production', () => {
      const { isProduction } = require('./environment');
      (isProduction as jest.Mock).mockReturnValue(true);
      
      expect(validateApiEndpointSecurity('https://api.example.com')).toBe(true);
      expect(validateApiEndpointSecurity('http://api.example.com')).toBe(false);
    });

    it('should allow localhost in development', () => {
      const { isProduction } = require('./environment');
      (isProduction as jest.Mock).mockReturnValue(false);
      
      expect(validateApiEndpointSecurity('http://localhost:3000')).toBe(true);
      expect(validateApiEndpointSecurity('http://127.0.0.1:8000')).toBe(true);
    });
  });

  describe('getSecureCookieConfig', () => {
    it('should return secure cookie config for production', () => {
      const { isProduction } = require('./environment');
      (isProduction as jest.Mock).mockReturnValue(true);
      
      const config = getSecureCookieConfig();
      
      expect(config.secure).toBe(true);
      expect(config.httpOnly).toBe(true);
      expect(config.sameSite).toBe('strict');
    });

    it('should return non-secure cookie config for development', () => {
      const { isProduction } = require('./environment');
      (isProduction as jest.Mock).mockReturnValue(false);
      
      const config = getSecureCookieConfig();
      
      expect(config.secure).toBe(false);
      expect(config.httpOnly).toBe(true);
      expect(config.sameSite).toBe('strict');
    });
  });
});