#!/usr/bin/env node

/**
 * Environment Validation Script
 * Validates environment configuration before build or deployment
 * This script runs at build time to ensure all required environment variables are properly configured
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ANSI color codes for console output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

// Required environment variables for different environments
const requiredVars = {
  development: [
    'VITE_API_BASE_URL',
    'VITE_FHIR_BASE_URL',
    'VITE_FHIR_VERSION',
    'VITE_CMS_API_URL',
    'VITE_APP_VERSION',
    'VITE_APP_NAME'
  ],
  staging: [
    'VITE_API_BASE_URL',
    'VITE_FHIR_BASE_URL',
    'VITE_FHIR_VERSION',
    'VITE_CMS_API_URL',
    'VITE_APP_VERSION',
    'VITE_APP_NAME',
    'VITE_CSP_REPORT_URI'
  ],
  production: [
    'VITE_API_BASE_URL',
    'VITE_FHIR_BASE_URL',
    'VITE_FHIR_VERSION',
    'VITE_CMS_API_URL',
    'VITE_APP_VERSION',
    'VITE_APP_NAME',
    'VITE_CSP_REPORT_URI'
  ]
};

// Sensitive variable patterns that should not be exposed
const sensitivePatterns = [
  /password/i,
  /secret/i,
  /private.*key/i,
  /api.*key/i,
  /token/i,
  /credential/i
];

// Healthcare-specific validation rules
const validationRules = {
  VITE_API_BASE_URL: {
    validate: (value, env) => {
      if (env === 'production' && !value.startsWith('https://')) {
        return 'Production API URL must use HTTPS';
      }
      try {
        new URL(value);
        return null;
      } catch {
        return 'Must be a valid URL';
      }
    }
  },
  
  VITE_FHIR_BASE_URL: {
    validate: (value, env) => {
      if (env === 'production' && !value.startsWith('https://')) {
        return 'Production FHIR URL must use HTTPS';
      }
      try {
        new URL(value);
        return null;
      } catch {
        return 'Must be a valid URL';
      }
    }
  },
  
  VITE_FHIR_VERSION: {
    validate: (value) => {
      if (!/^4\.\d+\.\d+$/.test(value)) {
        return 'Must be a valid FHIR R4 version (e.g., 4.0.1)';
      }
      return null;
    }
  },
  
  VITE_CMS_API_URL: {
    validate: (value) => {
      if (!value.startsWith('https://') || !value.includes('cms.gov')) {
        return 'CMS API URL must be HTTPS and from cms.gov domain';
      }
      return null;
    }
  },
  
  VITE_DATA_RETENTION_DAYS: {
    validate: (value) => {
      const days = parseInt(value, 10);
      if (isNaN(days) || days < 2555 || days > 3650) {
        return 'Must be between 2555 and 3650 days for healthcare compliance';
      }
      return null;
    }
  },
  
  VITE_LOG_LEVEL: {
    validate: (value) => {
      if (!['error', 'warn', 'info', 'debug'].includes(value)) {
        return 'Must be one of: error, warn, info, debug';
      }
      return null;
    }
  }
};

/**
 * Loads environment variables from .env files
 */
function loadEnvironmentFiles(mode) {
  const envFiles = [
    '.env',
    `.env.${mode}`,
    '.env.local'
  ];
  
  const env = { ...process.env };
  
  envFiles.forEach(file => {
    const filePath = path.resolve(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n');
      
      lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const [key, ...valueParts] = trimmed.split('=');
          if (key && valueParts.length > 0) {
            const value = valueParts.join('=').replace(/^["']|["']$/g, '');
            env[key.trim()] = value;
          }
        }
      });
      
      console.log(`${colors.blue}📄 Loaded environment file: ${file}${colors.reset}`);
    }
  });
  
  return env;
}

/**
 * Validates environment variables
 */
function validateEnvironment(env, mode) {
  const errors = [];
  const warnings = [];
  const required = requiredVars[mode] || requiredVars.development;
  
  console.log(`${colors.cyan}🔍 Validating environment for mode: ${colors.bold}${mode}${colors.reset}`);
  
  // Check required variables
  required.forEach(varName => {
    if (!env[varName]) {
      errors.push(`Missing required environment variable: ${varName}`);
    }
  });
  
  // Validate variable values
  Object.entries(env).forEach(([key, value]) => {
    if (key.startsWith('VITE_') && value) {
      const rule = validationRules[key];
      if (rule) {
        const error = rule.validate(value, mode);
        if (error) {
          errors.push(`Invalid ${key}: ${error}`);
        }
      }
      
      // Check for sensitive data exposure
      sensitivePatterns.forEach(pattern => {
        if (pattern.test(key) || pattern.test(value)) {
          if (mode === 'production') {
            errors.push(`Potentially sensitive data in environment variable: ${key}`);
          } else {
            warnings.push(`Potentially sensitive data in environment variable: ${key}`);
          }
        }
      });
    }
  });
  
  // Healthcare-specific validations
  if (mode === 'production') {
    // Ensure PHI logging is disabled in production
    if (env.VITE_ENABLE_PHI_LOGGING === 'true') {
      errors.push('PHI logging must be disabled in production (VITE_ENABLE_PHI_LOGGING=false)');
    }
    
    // Ensure dev tools are disabled in production
    if (env.VITE_ENABLE_DEVTOOLS === 'true') {
      errors.push('Development tools must be disabled in production (VITE_ENABLE_DEVTOOLS=false)');
    }
    
    // Ensure security headers are enabled
    if (env.VITE_ENABLE_SECURITY_HEADERS !== 'true') {
      errors.push('Security headers must be enabled in production (VITE_ENABLE_SECURITY_HEADERS=true)');
    }
  }
  
  return { errors, warnings };
}

/**
 * Prints validation results
 */
function printResults(errors, warnings, mode) {
  console.log('\n' + '='.repeat(60));
  console.log(`${colors.bold}Environment Validation Results (${mode})${colors.reset}`);
  console.log('='.repeat(60));
  
  if (warnings.length > 0) {
    console.log(`\n${colors.yellow}⚠️  Warnings:${colors.reset}`);
    warnings.forEach(warning => {
      console.log(`${colors.yellow}   • ${warning}${colors.reset}`);
    });
  }
  
  if (errors.length > 0) {
    console.log(`\n${colors.red}❌ Errors:${colors.reset}`);
    errors.forEach(error => {
      console.log(`${colors.red}   • ${error}${colors.reset}`);
    });
    console.log(`\n${colors.red}${colors.bold}Validation failed! Please fix the above errors before proceeding.${colors.reset}`);
    return false;
  }
  
  console.log(`\n${colors.green}✅ Environment validation passed!${colors.reset}`);
  
  if (warnings.length > 0) {
    console.log(`${colors.yellow}⚠️  Please review the warnings above.${colors.reset}`);
  }
  
  return true;
}

/**
 * Main validation function
 */
function main() {
  const mode = process.env.NODE_ENV || 'development';
  
  console.log(`${colors.magenta}${colors.bold}🏥 ACO Simulator Environment Validation${colors.reset}`);
  console.log(`${colors.cyan}Environment Mode: ${colors.bold}${mode}${colors.reset}\n`);
  
  try {
    // Load environment variables
    const env = loadEnvironmentFiles(mode);
    
    // Validate environment
    const { errors, warnings } = validateEnvironment(env, mode);
    
    // Print results
    const isValid = printResults(errors, warnings, mode);
    
    // Exit with appropriate code
    process.exit(isValid ? 0 : 1);
    
  } catch (error) {
    console.error(`${colors.red}❌ Environment validation failed with error:${colors.reset}`);
    console.error(error);
    process.exit(1);
  }
}

// Run validation if this script is executed directly
const isMainModule = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMainModule) {
  main();
}

export { validateEnvironment, loadEnvironmentFiles };