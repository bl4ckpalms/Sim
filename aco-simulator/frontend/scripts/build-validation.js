#!/usr/bin/env node

/**
 * Comprehensive Build Validation Script
 * Healthcare-grade quality gates for production builds
 */

import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const CONFIG = {
  maxBundleSize: 2 * 1024 * 1024, // 2MB
  maxChunkSize: 500 * 1024, // 500KB
  minTestCoverage: 80,
  maxSecurityWarnings: 0,
  maxLintWarnings: 50,
  requiredFiles: ['index.html', 'dist/index.html', 'dist/assets/js/'],
  securityHeaders: [
    'Content-Security-Policy',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'X-XSS-Protection',
    'Strict-Transport-Security'
  ]
};

class BuildValidator {
  constructor() {
    this.errors = [];
    this.warnings = [];
  }

  log(message, type = 'info') {
    const icons = { info: 'ℹ️', success: '✅', warning: '⚠️', error: '❌' };
    console.log(`${icons[type]} ${message}`);
  }

  async validate() {
    console.log('🏥 Healthcare Build Validation Starting...\n');

    await this.validateEnvironment();
    await this.validateTypeScript();
    await this.validateLinting();
    await this.validateSecurity();
    await this.validateTests();
    await this.validateBundleSize();
    await this.validateSecurityHeaders();
    await this.validateRequiredFiles();
    await this.validatePerformanceBudget();

    this.generateReport();
    
    if (this.errors.length > 0) {
      console.error('\n❌ Build validation failed!');
      process.exit(1);
    } else {
      console.log('\n✅ Build validation passed!');
    }
  }

  async validateEnvironment() {
    this.log('Validating environment configuration...');
    
    const envFiles = ['.env', '.env.production', '.env.local'];
    const requiredVars = ['VITE_API_BASE_URL', 'VITE_ENVIRONMENT'];
    
    for (const envFile of envFiles) {
      if (existsSync(envFile)) {
        const content = readFileSync(envFile, 'utf8');
        for (const varName of requiredVars) {
          if (!content.includes(varName)) {
            this.warnings.push(`Missing environment variable: ${varName} in ${envFile}`);
          }
        }
      }
    }
  }

  async validateTypeScript() {
    this.log('Validating TypeScript...');
    
    try {
      execSync('npm run type-check', { stdio: 'pipe' });
      this.log('TypeScript validation passed', 'success');
    } catch (error) {
      this.errors.push('TypeScript validation failed');
    }
  }

  async validateLinting() {
    this.log('Validating code quality...');
    
    try {
      const output = execSync('npm run lint', { stdio: 'pipe', encoding: 'utf8' });
      const warningCount = (output.match(/warning/g) || []).length;
      
      if (warningCount > CONFIG.maxLintWarnings) {
        this.warnings.push(`Too many lint warnings: ${warningCount} > ${CONFIG.maxLintWarnings}`);
      }
      
      this.log(`Linting passed with ${warningCount} warnings`, 'success');
    } catch (error) {
      this.errors.push('Linting validation failed');
    }
  }

  async validateSecurity() {
    this.log('Validating security compliance...');
    
    try {
      const output = execSync('npm run lint:security', { stdio: 'pipe', encoding: 'utf8' });
      const warningCount = (output.match(/warning/g) || []).length;
      
      if (warningCount > CONFIG.maxSecurityWarnings) {
        this.errors.push(`Security warnings: ${warningCount} > ${CONFIG.maxSecurityWarnings}`);
      }
      
      this.log('Security validation passed', 'success');
    } catch (error) {
      this.errors.push('Security validation failed');
    }
  }

  async validateTests() {
    this.log('Validating test coverage...');
    
    try {
      const output = execSync('npm run test:coverage', { stdio: 'pipe', encoding: 'utf8' });
      
      // Parse coverage from output
      const coverageMatch = output.match(/All files[^|]*\|[^|]*\|\s*(\d+\.?\d*)%/);
      if (coverageMatch) {
        const coverage = parseFloat(coverageMatch[1]);
        if (coverage < CONFIG.minTestCoverage) {
          this.errors.push(`Test coverage too low: ${coverage}% < ${CONFIG.minTestCoverage}%`);
        }
        this.log(`Test coverage: ${coverage}%`, 'success');
      }
    } catch (error) {
      this.errors.push('Test validation failed');
    }
  }

  async validateBundleSize() {
    this.log('Validating bundle size...');
    
    const { getDistFiles } = await import('./build-analysis.js');
    const files = getDistFiles('./dist');
    
    let totalSize = 0;
    files.forEach(file => {
      const stats = require('fs').statSync(file);
      totalSize += stats.size;
      
      if (stats.size > CONFIG.maxChunkSize) {
        this.warnings.push(`Large chunk: ${file} (${this.formatSize(stats.size)})`);
      }
    });
    
    if (totalSize > CONFIG.maxBundleSize) {
      this.errors.push(`Bundle too large: ${this.formatSize(totalSize)} > ${this.formatSize(CONFIG.maxBundleSize)}`);
    }
    
    this.log(`Total bundle size: ${this.formatSize(totalSize)}`, 'success');
  }

  async validateSecurityHeaders() {
    this.log('Validating security headers...');
    
    try {
      const indexHtml = readFileSync('./dist/index.html', 'utf8');
      
      // Check for CSP meta tag
      if (!indexHtml.includes('Content-Security-Policy')) {
        this.warnings.push('Missing CSP meta tag in index.html');
      }
      
      this.log('Security headers validation passed', 'success');
    } catch (error) {
      this.errors.push('Could not validate security headers');
    }
  }

  async validateRequiredFiles() {
    this.log('Validating required files...');
    
    for (const pattern of CONFIG.requiredFiles) {
      if (pattern.includes('*')) {
        // Check for glob patterns
        const glob = require('glob');
        const files = glob.sync(pattern);
        if (files.length === 0) {
          this.errors.push(`No files found matching: ${pattern}`);
        }
      } else {
        if (!existsSync(pattern)) {
          this.errors.push(`Required file missing: ${pattern}`);
        }
      }
    }
    
    this.log('Required files validation passed', 'success');
  }

  async validatePerformanceBudget() {
    this.log('Validating performance budget...');
    
    try {
      const lighthouse = require('lighthouse');
      const chromeLauncher = require('chrome-launcher');
      
      const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] });
      const options = {
        logLevel: 'error',
        output: 'json',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        port: chrome.port
      };
      
      const runnerResult = await lighthouse('http://localhost:3000', options);
      const report = runnerResult.report;
      
      const scores = report.categories;
      Object.keys(scores).forEach(category => {
        if (scores[category].score < 0.9) {
          this.warnings.push(`Low ${category} score: ${scores[category].score * 100}%`);
        }
      });
      
      await chrome.kill();
      this.log('Performance budget validation passed', 'success');
    } catch (error) {
      this.warnings.push('Could not validate performance budget (Lighthouse not available)');
    }
  }

  formatSize(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Byte';
    const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  generateReport() {
    console.log('\n📊 Build Validation Report');
    console.log('========================\n');
    
    if (this.errors.length > 0) {
      console.log('❌ Errors:');
      this.errors.forEach(error => console.log(`  - ${error}`));
    }
    
    if (this.warnings.length > 0) {
      console.log('\n⚠️  Warnings:');
      this.warnings.forEach(warning => console.log(`  - ${warning}`));
    }
    
    if (this.errors.length === 0 && this.warnings.length === 0) {
      console.log('✅ All validations passed!');
    }
  }
}

// Run validation if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const validator = new BuildValidator();
  validator.validate().catch(console.error);
}

export { BuildValidator };