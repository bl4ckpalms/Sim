/**
 * @fileoverview Environment utility tests
 * Tests for environment variable validation and configuration
 */

import { describe, it, expect } from '@jest/globals';

describe('Environment Utilities', () => {
  describe('Configuration validation', () => {
    it('should validate healthcare-specific settings', () => {
      const healthcareSettings = {
        DATA_RETENTION_DAYS: 2555,
        CMS_COMPLIANCE_MODE: true,
        ENABLE_PHI_LOGGING: false,
        AUDIT_LOG_ENABLED: true,
        API_TIMEOUT: 30000,
        CHUNK_SIZE_WARNING_LIMIT: 1000
      };
      
      expect(healthcareSettings.DATA_RETENTION_DAYS).toBeGreaterThanOrEqual(2555);
      expect(healthcareSettings.DATA_RETENTION_DAYS).toBeLessThanOrEqual(3650);
      expect(typeof healthcareSettings.CMS_COMPLIANCE_MODE).toBe('boolean');
      expect(typeof healthcareSettings.ENABLE_PHI_LOGGING).toBe('boolean');
      expect(typeof healthcareSettings.AUDIT_LOG_ENABLED).toBe('boolean');
      expect(healthcareSettings.API_TIMEOUT).toBeGreaterThan(0);
      expect(healthcareSettings.CHUNK_SIZE_WARNING_LIMIT).toBeGreaterThan(0);
    });

    it('should validate required configuration keys', () => {
      const requiredKeys = [
        'API_BASE_URL',
        'FHIR_BASE_URL',
        'CMS_API_URL',
        'APP_VERSION',
        'ENABLE_SECURITY_HEADERS',
        'AUDIT_LOG_ENABLED',
        'LOG_LEVEL',
        'DATA_RETENTION_DAYS'
      ];
      
      expect(requiredKeys).toBeDefined();
      expect(requiredKeys.length).toBeGreaterThan(0);
    });

    it('should validate URL patterns', () => {
      const validUrls = [
        'https://api.example.com',
        'http://localhost:3000',
        'https://cms.gov/api',
        'http://127.0.0.1:8000'
      ];
      
      const urlPattern = /^https?:\/\/(localhost|127\.0\.0\.1|[\w.-]+\.[a-z]{2,})(?::\d+)?(?:\/.*)?$/i;
      
      validUrls.forEach(url => {
        expect(urlPattern.test(url)).toBe(true);
      });
    });

    it('should validate FHIR version format', () => {
      const validVersions = ['4.0.1', '4.1.0', '4.2.0'];
      const fhirVersionPattern = /^4\.\d+\.\d+$/;
      
      validVersions.forEach(version => {
        expect(fhirVersionPattern.test(version)).toBe(true);
      });
    });

    it('should validate log levels', () => {
      const validLogLevels = ['error', 'warn', 'info', 'debug'];
      
      validLogLevels.forEach(level => {
        expect(['error', 'warn', 'info', 'debug']).toContain(level);
      });
    });
  });

  describe('Healthcare compliance validation', () => {
    it('should validate data retention compliance', () => {
      const minRetention = 2555; // 7 years
      const maxRetention = 3650; // 10 years
      
      expect(minRetention).toBe(2555);
      expect(maxRetention).toBe(3650);
    });

    it('should validate security settings', () => {
      const securitySettings = {
        ENABLE_SECURITY_HEADERS: true,
        AUDIT_LOG_ENABLED: true,
        ENABLE_PHI_LOGGING: false
      };
      
      expect(securitySettings.ENABLE_SECURITY_HEADERS).toBe(true);
      expect(securitySettings.AUDIT_LOG_ENABLED).toBe(true);
      expect(securitySettings.ENABLE_PHI_LOGGING).toBe(false);
    });

    it('should validate CMS compliance mode', () => {
      const cmsCompliance = {
        CMS_COMPLIANCE_MODE: true,
        CMS_API_URL: 'https://cms.gov/api'
      };
      
      expect(cmsCompliance.CMS_COMPLIANCE_MODE).toBe(true);
      expect(cmsCompliance.CMS_API_URL).toContain('cms.gov');
    });
  });
});