/**
 * @fileoverview Security tests for healthcare application security
 * Tests for CSP, security headers, and API endpoint validation
 */

import { 
  getCSPConfig, 
  cspConfigToString, 
  getSecurityHeaders, 
  validateClientSecurity, 
  sanitizeErrorMessage, 
  validateApiEndpointSecurity, 
  getSecureCookieConfig 
} from '../../src/utils/security';

// Mock environment variables
const mockEnv = {
  VITE_API_BASE_URL: 'https://api.healthcare.gov',
  VITE_FHIR_BASE_URL: 'https://fhir.healthcare.gov',
  VITE_CMS_API_URL: 'https://api.cms.gov',
  VITE_ENABLE_SECURITY_HEADERS: 'true',
  VITE_AUDIT_LOG_ENABLED: 'true',
  VITE_CSP_REPORT_URI: 'https://csp.healthcare.gov/report',
  MODE: 'production'
};

// Mock import.meta.env
beforeEach(() => {
  Object.defineProperty(global, 'import', {
    value: {
      meta: {
        env: { ...mockEnv }
      }
    },
    writable: true
  });
});

describe('Content Security Policy (CSP) Tests', () => {
  describe('getCSPConfig', () => {
    it('should generate CSP configuration for production', () => {
      const cspConfig = getCSPConfig();
      
      expect(cspConfig.defaultSrc).toContain("'self'");
      expect(cspConfig.scriptSrc).toContain("'self'");
      expect(cspConfig.styleSrc).toContain("'self'");
      expect(cspConfig.styleSrc).toContain("'unsafe-inline'");
      expect(cspConfig.connectSrc).toContain("'self'");
      expect(cspConfig.connectSrc).toContain('https://api.healthcare.gov');
      expect(cspConfig.connectSrc).toContain('https://fhir.healthcare.gov');
      expect(cspConfig.connectSrc).toContain('https://api.cms.gov');
    });

    it('should include development-specific CSP rules', () => {
      // Mock development environment
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { ...mockEnv, MODE: 'development' }
          }
        },
        writable: true
      });

      const cspConfig = getCSPConfig();
      
      expect(cspConfig.scriptSrc).toContain("'unsafe-inline'");
      expect(cspConfig.scriptSrc).toContain("'unsafe-eval'");
      expect(cspConfig.connectSrc).toContain('ws://localhost:*');
      expect(cspConfig.connectSrc).toContain('ws://127.0.0.1:*');
    });

    it('should handle missing API URLs gracefully', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { MODE: 'production' }
          }
        },
        writable: true
      });

      const cspConfig = getCSPConfig();
      
      expect(cspConfig.connectSrc).toContain("'self'");
      expect(cspConfig.connectSrc).not.toContain('https://api.healthcare.gov');
    });
  });

  describe('cspConfigToString', () => {
    it('should convert CSP config to string format', () => {
      const cspConfig = {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "https://api.healthcare.gov"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"]
      };

      const cspString = cspConfigToString(cspConfig);
      
      expect(cspString).toContain("default-src 'self'");
      expect(cspString).toContain("script-src 'self' 'unsafe-inline'");
      expect(cspString).toContain("style-src 'self' 'unsafe-inline' https://fonts.googleapis.com");
      expect(cspString).toContain("connect-src 'self' https://api.healthcare.gov");
      expect(cspString).toContain("object-src 'none'");
      expect(cspString).toContain("frame-ancestors 'none'");
    });
  });
});

describe('Security Headers Tests', () => {
  describe('getSecurityHeaders', () => {
    it('should generate security headers for production', () => {
      const headers = getSecurityHeaders();
      
      expect(headers['X-Content-Type-Options']).toBe('nosniff');
      expect(headers['X-Frame-Options']).toBe('DENY');
      expect(headers['X-XSS-Protection']).toBe('1; mode=block');
      expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
      expect(headers['Permissions-Policy']).toContain('camera=()');
      expect(headers['Permissions-Policy']).toContain('microphone=()');
      expect(headers['Permissions-Policy']).toContain('geolocation=()');
    });

    it('should include CSP header when enabled', () => {
      const headers = getSecurityHeaders();
      
      expect(headers['Content-Security-Policy']).toBeDefined();
      expect(headers['Content-Security-Policy']).toContain('default-src');
    });

    it('should include HSTS header for HTTPS in production', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { ...mockEnv, VITE_API_BASE_URL: 'https://api.healthcare.gov' }
          }
        },
        writable: true
      });

      const headers = getSecurityHeaders();
      
      expect(headers['Strict-Transport-Security']).toBe('max-age=31536000; includeSubDomains; preload');
    });

    it('should exclude HSTS for HTTP endpoints', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { ...mockEnv, VITE_API_BASE_URL: 'http://localhost:3000' }
          }
        },
        writable: true
      });

      const headers = getSecurityHeaders();
      
      expect(headers['Strict-Transport-Security']).toBeUndefined();
    });
  });
});

describe('Client Security Validation', () => {
  describe('validateClientSecurity', () => {
    it('should detect sensitive data in environment variables', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: {
              VITE_API_KEY: 'secret123',
              VITE_PASSWORD: 'admin123',
              VITE_SECRET_TOKEN: 'jwt-secret',
              MODE: 'production'
            }
          }
        },
        writable: true
      });

      // Mock console.error to capture the warning
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      expect(() => validateClientSecurity()).toThrow('Sensitive data detected in production client bundle');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('SECURITY WARNING'),
        expect.arrayContaining(['VITE_API_KEY', 'VITE_PASSWORD', 'VITE_SECRET_TOKEN'])
      );
      
      consoleSpy.mockRestore();
    });

    it('should allow safe environment variables', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: {
              VITE_API_BASE_URL: 'https://api.healthcare.gov',
              VITE_ENABLE_ANALYTICS: 'true',
              MODE: 'production'
            }
          }
        },
        writable: true
      });

      // Mock console.error to suppress warnings in test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      expect(() => validateClientSecurity()).not.toThrow();
      
      consoleSpy.mockRestore();
    });
  });
});

describe('Error Message Sanitization', () => {
  describe('sanitizeErrorMessage', () => {
    it('should sanitize sensitive error messages in production', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { MODE: 'production' }
          }
        },
        writable: true
      });

      const sensitiveError = new Error('Database connection failed: password=secret123');
      const sanitized = sanitizeErrorMessage(sensitiveError);
      
      expect(sanitized).toBe('An error occurred while processing your request. Please try again or contact support if the problem persists.');
    });

    it('should allow safe error messages in production', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { MODE: 'production' }
          }
        },
        writable: true
      });

      const safeError = new Error('Network connection failed');
      const sanitized = sanitizeErrorMessage(safeError);
      
      expect(sanitized).toBe('Network connection failed');
    });

    it('should show full error messages in development', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { MODE: 'development' }
          }
        },
        writable: true
      });

      const error = new Error('Database connection failed: password=secret123');
      const sanitized = sanitizeErrorMessage(error);
      
      expect(sanitized).toBe('Database connection failed: password=secret123');
    });
  });
});

describe('API Endpoint Security Validation', () => {
  describe('validateApiEndpointSecurity', () => {
    it('should validate HTTPS endpoints in production', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { MODE: 'production' }
          }
        },
        writable: true
      });

      expect(validateApiEndpointSecurity('https://api.healthcare.gov')).toBe(true);
      expect(validateApiEndpointSecurity('http://api.healthcare.gov')).toBe(false);
    });

    it('should allow localhost in development', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { MODE: 'development' }
          }
        },
        writable: true
      });

      expect(validateApiEndpointSecurity('http://localhost:3000')).toBe(true);
      expect(validateApiEndpointSecurity('http://127.0.0.1:3000')).toBe(true);
    });

    it('should reject localhost in production', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { MODE: 'production' }
          }
        },
        writable: true
      });

      expect(validateApiEndpointSecurity('http://localhost:3000')).toBe(false);
      expect(validateApiEndpointSecurity('http://127.0.0.1:3000')).toBe(false);
    });

    it('should validate allowed healthcare domains', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { MODE: 'production' }
          }
        },
        writable: true
      });

      expect(validateApiEndpointSecurity('https://api.cms.gov')).toBe(true);
      expect(validateApiEndpointSecurity('https://fhir.healthcare.gov')).toBe(true);
      expect(validateApiEndpointSecurity('https://api.hhs.gov')).toBe(true);
    });

    it('should handle invalid URLs', () => {
      expect(validateApiEndpointSecurity('invalid-url')).toBe(false);
      expect(validateApiEndpointSecurity('')).toBe(false);
    });
  });
});

describe('Secure Cookie Configuration', () => {
  describe('getSecureCookieConfig', () => {
    it('should generate secure cookie config for production', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { MODE: 'production' }
          }
        },
        writable: true
      });

      const config = getSecureCookieConfig();
      
      expect(config.secure).toBe(true);
      expect(config.httpOnly).toBe(true);
      expect(config.sameSite).toBe('strict');
      expect(config.maxAge).toBe(24 * 60 * 60 * 1000);
    });

    it('should generate less strict config for development', () => {
      Object.defineProperty(global, 'import', {
        value: {
          meta: {
            env: { MODE: 'development' }
          }
        },
        writable: true
      });

      const config = getSecureCookieConfig();
      
      expect(config.secure).toBe(false);
      expect(config.httpOnly).toBe(true);
      expect(config.sameSite).toBe('strict');
    });
  });
});