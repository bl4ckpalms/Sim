#!/usr/bin/env node

/**
 * Security Configuration Validation Script
 * Validates that all security configurations are properly set up
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ANSI color codes for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

function log(message, color = 'white') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'blue');
}

/**
 * Validates that required security files exist
 */
function validateSecurityFiles() {
  logInfo('Validating security files...');
  
  const requiredFiles = [
    'src/utils/security/index.ts',
    'src/utils/security/csp.ts',
    'src/utils/security/xss.ts',
    'src/utils/security/cookies.ts',
    'src/utils/security/cors.ts',
    'src/utils/security/devtools.ts'
  ];
  
  let allFilesExist = true;
  
  requiredFiles.forEach(file => {
    const filePath = path.join(__dirname, '..', file);
    if (fs.existsSync(filePath)) {
      logSuccess(`Security file exists: ${file}`);
    } else {
      logError(`Missing security file: ${file}`);
      allFilesExist = false;
    }
  });
  
  return allFilesExist;
}

/**
 * Validates package.json dependencies
 */
function validateDependencies() {
  logInfo('Validating security dependencies...');
  
  const packageJsonPath = path.join(__dirname, '..', 'package.json');
  
  if (!fs.existsSync(packageJsonPath)) {
    logError('package.json not found');
    return false;
  }
  
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
  
  const requiredDependencies = [
    'dompurify',
    '@types/dompurify'
  ];
  
  let allDependenciesPresent = true;
  
  requiredDependencies.forEach(dep => {
    if (dependencies[dep]) {
      logSuccess(`Security dependency present: ${dep}@${dependencies[dep]}`);
    } else {
      logError(`Missing security dependency: ${dep}`);
      allDependenciesPresent = false;
    }
  });
  
  return allDependenciesPresent;
}

/**
 * Validates environment configuration
 */
function validateEnvironmentConfig() {
  logInfo('Validating environment configuration...');
  
  const envFiles = [
    '.env.example',
    '.env.development',
    '.env.production'
  ];
  
  let allEnvFilesValid = true;
  
  envFiles.forEach(envFile => {
    const envPath = path.join(__dirname, '..', envFile);
    
    if (!fs.existsSync(envPath)) {
      logError(`Missing environment file: ${envFile}`);
      allEnvFilesValid = false;
      return;
    }
    
    const envContent = fs.readFileSync(envPath, 'utf8');
    
    // Check for required security environment variables
    const requiredSecurityVars = [
      'VITE_ENABLE_SECURITY_HEADERS',
      'VITE_CSP_REPORT_URI',
      'VITE_ENABLE_PHI_LOGGING',
      'VITE_AUDIT_LOG_ENABLED'
    ];
    
    let fileValid = true;
    
    requiredSecurityVars.forEach(varName => {
      if (envContent.includes(varName)) {
        logSuccess(`Security variable present in ${envFile}: ${varName}`);
      } else {
        logWarning(`Security variable missing in ${envFile}: ${varName}`);
        // Don't mark as invalid for missing variables in example file
        if (envFile !== '.env.example') {
          fileValid = false;
        }
      }
    });
    
    if (!fileValid) {
      allEnvFilesValid = false;
    }
  });
  
  return allEnvFilesValid;
}

/**
 * Validates Vite configuration
 */
function validateViteConfig() {
  logInfo('Validating Vite security configuration...');
  
  const viteConfigPath = path.join(__dirname, '..', 'vite.config.ts');
  
  if (!fs.existsSync(viteConfigPath)) {
    logError('vite.config.ts not found');
    return false;
  }
  
  const viteConfig = fs.readFileSync(viteConfigPath, 'utf8');
  
  const requiredSecurityHeaders = [
    'X-Content-Type-Options',
    'X-Frame-Options',
    'X-XSS-Protection',
    'Referrer-Policy',
    'Permissions-Policy',
    'Content-Security-Policy'
  ];
  
  let allHeadersPresent = true;
  
  requiredSecurityHeaders.forEach(header => {
    if (viteConfig.includes(header)) {
      logSuccess(`Security header configured: ${header}`);
    } else {
      logError(`Missing security header: ${header}`);
      allHeadersPresent = false;
    }
  });
  
  // Check for CSP directives
  const requiredCSPDirectives = [
    'default-src',
    'script-src',
    'style-src',
    'img-src',
    'connect-src',
    'font-src',
    'object-src',
    'base-uri',
    'form-action',
    'frame-ancestors'
  ];
  
  requiredCSPDirectives.forEach(directive => {
    if (viteConfig.includes(directive)) {
      logSuccess(`CSP directive configured: ${directive}`);
    } else {
      logWarning(`CSP directive missing: ${directive}`);
    }
  });
  
  return allHeadersPresent;
}

/**
 * Validates HTML template security
 */
function validateHTMLTemplate() {
  logInfo('Validating HTML template security...');
  
  const htmlPath = path.join(__dirname, '..', 'index.html');
  
  if (!fs.existsSync(htmlPath)) {
    logError('index.html not found');
    return false;
  }
  
  const htmlContent = fs.readFileSync(htmlPath, 'utf8');
  
  let isValid = true;
  
  // Check for CSP meta tag
  if (htmlContent.includes('Content-Security-Policy')) {
    logSuccess('CSP meta tag present in HTML');
  } else {
    logError('CSP meta tag missing in HTML');
    isValid = false;
  }
  
  // Check for viewport meta tag
  if (htmlContent.includes('viewport')) {
    logSuccess('Viewport meta tag present');
  } else {
    logWarning('Viewport meta tag missing');
  }
  
  // Check for description meta tag
  if (htmlContent.includes('description')) {
    logSuccess('Description meta tag present');
  } else {
    logWarning('Description meta tag missing');
  }
  
  return isValid;
}

/**
 * Validates TypeScript configuration for security
 */
function validateTypeScriptConfig() {
  logInfo('Validating TypeScript security configuration...');
  
  const tsconfigPath = path.join(__dirname, '..', 'tsconfig.json');
  
  if (!fs.existsSync(tsconfigPath)) {
    logError('tsconfig.json not found');
    return false;
  }
  
  try {
    // Simple check for strict mode in the file content
    const tsconfigContent = fs.readFileSync(tsconfigPath, 'utf8');
    
    if (tsconfigContent.includes('"strict": true')) {
      logSuccess('TypeScript strict mode enabled');
    } else {
      logWarning('TypeScript strict mode not explicitly enabled');
    }
    
    // Check for other security-related options
    const securityChecks = [
      { option: 'noImplicitAny', pattern: '"noImplicitAny"' },
      { option: 'noImplicitReturns', pattern: '"noImplicitReturns"' },
      { option: 'noFallthroughCasesInSwitch', pattern: '"noFallthroughCasesInSwitch"' }
    ];
    
    securityChecks.forEach(({ option, pattern }) => {
      if (tsconfigContent.includes(pattern)) {
        logSuccess(`TypeScript ${option} configured`);
      } else {
        logInfo(`TypeScript ${option} not explicitly configured (may be included in strict mode)`);
      }
    });
    
    return true;
  } catch (error) {
    logWarning('Could not parse TypeScript configuration, but file exists');
    return true; // Don't fail validation for parsing issues
  }
}

/**
 * Main validation function
 */
function main() {
  log('🔐 ACO Simulator Security Configuration Validation', 'cyan');
  log('=' .repeat(60), 'cyan');
  
  const validations = [
    { name: 'Security Files', fn: validateSecurityFiles },
    { name: 'Dependencies', fn: validateDependencies },
    { name: 'Environment Config', fn: validateEnvironmentConfig },
    { name: 'Vite Config', fn: validateViteConfig },
    { name: 'HTML Template', fn: validateHTMLTemplate },
    { name: 'TypeScript Config', fn: validateTypeScriptConfig }
  ];
  
  let allValid = true;
  const results = [];
  
  validations.forEach(({ name, fn }) => {
    log(`\n📋 ${name}:`, 'magenta');
    const isValid = fn();
    results.push({ name, isValid });
    
    if (!isValid) {
      allValid = false;
    }
  });
  
  // Summary
  log('\n' + '=' .repeat(60), 'cyan');
  log('📊 Validation Summary:', 'cyan');
  
  results.forEach(({ name, isValid }) => {
    if (isValid) {
      logSuccess(`${name}: PASSED`);
    } else {
      logError(`${name}: FAILED`);
    }
  });
  
  log('\n' + '=' .repeat(60), 'cyan');
  
  if (allValid) {
    logSuccess('🎉 All security validations passed!');
    logInfo('Your ACO Simulator frontend is properly configured for healthcare data security.');
    process.exit(0);
  } else {
    logError('❌ Some security validations failed!');
    logError('Please address the issues above before deploying to production.');
    process.exit(1);
  }
}

// Run the validation
main();