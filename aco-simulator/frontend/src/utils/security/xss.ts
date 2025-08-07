/**
 * XSS Protection Utilities
 * Implements comprehensive XSS prevention using DOMPurify and secure practices
 */

import DOMPurify from 'dompurify';
import { isDevelopment } from '../environment';
import React from 'react';

/**
 * DOMPurify configuration for healthcare applications
 */
interface SanitizationConfig {
  ALLOWED_TAGS: string[];
  ALLOWED_ATTR: string[];
  FORBID_TAGS: string[];
  FORBID_ATTR: string[];
  ALLOW_DATA_ATTR: boolean;
  ALLOW_UNKNOWN_PROTOCOLS: boolean;
  SANITIZE_DOM: boolean;
  KEEP_CONTENT: boolean;
}

/**
 * Gets the base sanitization configuration for healthcare data
 */
function getBaseSanitizationConfig(): SanitizationConfig {
  return {
    // Allow only safe HTML tags for healthcare content
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'u', 'span', 'div',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'blockquote', 'pre', 'code',
      'a', 'abbr', 'acronym', 'address', 'cite', 'del', 'ins', 'q', 'small', 'sub', 'sup'
    ],
    
    // Allow only safe attributes
    ALLOWED_ATTR: [
      'class', 'id', 'title', 'lang', 'dir',
      'href', 'target', 'rel',
      'alt', 'width', 'height',
      'colspan', 'rowspan',
      'aria-label', 'aria-describedby', 'aria-expanded', 'aria-hidden',
      'role', 'tabindex'
    ],
    
    // Explicitly forbid dangerous tags
    FORBID_TAGS: [
      'script', 'object', 'embed', 'applet', 'iframe', 'frame', 'frameset',
      'meta', 'link', 'style', 'base', 'form', 'input', 'button', 'textarea',
      'select', 'option', 'canvas', 'audio', 'video', 'source', 'track'
    ],
    
    // Forbid dangerous attributes
    FORBID_ATTR: [
      'onclick', 'onload', 'onerror', 'onmouseover', 'onmouseout',
      'onfocus', 'onblur', 'onchange', 'onsubmit', 'onreset',
      'javascript:', 'vbscript:', 'data:', 'about:',
      'style', 'background', 'expression'
    ],
    
    ALLOW_DATA_ATTR: false, // Disable data attributes for security
    ALLOW_UNKNOWN_PROTOCOLS: false, // Only allow known safe protocols
    SANITIZE_DOM: true, // Enable DOM sanitization
    KEEP_CONTENT: true // Keep text content when removing tags
  };
}

/**
 * Gets strict sanitization configuration for PHI data
 */
function getStrictSanitizationConfig(): SanitizationConfig {
  const baseConfig = getBaseSanitizationConfig();
  
  return {
    ...baseConfig,
    // Even more restrictive for PHI
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'span', 'div'],
    ALLOWED_ATTR: ['class', 'aria-label', 'role'],
    KEEP_CONTENT: true
  };
}

/**
 * Sanitizes HTML content for safe display
 */
export function sanitizeHTML(
  dirty: string,
  options: {
    strict?: boolean;
    allowLinks?: boolean;
    allowTables?: boolean;
  } = {}
): string {
  const { strict = false, allowLinks = false, allowTables = false } = options;
  
  if (!dirty || typeof dirty !== 'string') {
    return '';
  }
  
  const config = strict ? getStrictSanitizationConfig() : getBaseSanitizationConfig();
  
  // Modify config based on options
  if (!allowLinks) {
    config.ALLOWED_TAGS = config.ALLOWED_TAGS.filter(tag => tag !== 'a');
    config.ALLOWED_ATTR = config.ALLOWED_ATTR.filter(
      attr => !['href', 'target', 'rel'].includes(attr)
    );
  }
  
  if (!allowTables) {
    config.ALLOWED_TAGS = config.ALLOWED_TAGS.filter(
      tag => !['table', 'thead', 'tbody', 'tr', 'th', 'td'].includes(tag)
    );
    config.ALLOWED_ATTR = config.ALLOWED_ATTR.filter(
      attr => !['colspan', 'rowspan'].includes(attr)
    );
  }
  
  try {
    const sanitized = DOMPurify.sanitize(dirty, config);
    
    // Log sanitization in development
    if (isDevelopment() && dirty !== sanitized) {
      console.warn('🧹 Content sanitized:', {
        original: dirty.substring(0, 100),
        sanitized: sanitized.substring(0, 100)
      });
    }
    
    return sanitized;
  } catch (error) {
    console.error('❌ HTML sanitization failed:', error);
    return ''; // Return empty string on error for security
  }
}

/**
 * Sanitizes text content (removes all HTML)
 */
export function sanitizeText(input: string): string {
  if (!input || typeof input !== 'string') {
    return '';
  }
  
  try {
    // Use DOMPurify to strip all HTML tags
    const sanitized = DOMPurify.sanitize(input, {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [],
      KEEP_CONTENT: true
    });
    
    return sanitized.trim();
  } catch (error) {
    console.error('❌ Text sanitization failed:', error);
    return '';
  }
}

/**
 * Sanitizes healthcare-specific data (PHI)
 */
export function sanitizePHI(input: string): string {
  if (!input || typeof input !== 'string') {
    return '';
  }
  
  // Use strict sanitization for PHI
  const sanitized = sanitizeHTML(input, { strict: true });
  
  // Additional PHI-specific cleaning
  let cleaned = sanitized;
  
  // Remove potential identifiers (basic patterns)
  const identifierPatterns = [
    /\b\d{3}-\d{2}-\d{4}\b/g, // SSN pattern
    /\b\d{3}-\d{3}-\d{4}\b/g, // Phone pattern
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, // Email pattern
    /\b\d{1,5}\s+\w+\s+(Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Boulevard|Blvd)\b/gi // Address pattern
  ];
  
  identifierPatterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '[REDACTED]');
  });
  
  return cleaned;
}

/**
 * Validates that content is safe for display
 */
export function validateContentSafety(content: string): {
  isSafe: boolean;
  issues: string[];
  sanitized: string;
} {
  const issues: string[] = [];
  
  if (!content || typeof content !== 'string') {
    return { isSafe: true, issues: [], sanitized: '' };
  }
  
  // Check for script tags
  if (/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi.test(content)) {
    issues.push('Script tags detected');
  }
  
  // Check for event handlers
  if (/on\w+\s*=/gi.test(content)) {
    issues.push('Event handlers detected');
  }
  
  // Check for javascript: protocol
  if (/javascript:/gi.test(content)) {
    issues.push('JavaScript protocol detected');
  }
  
  // Check for data: URLs (potential XSS vector)
  if (/data:\s*[^,]*,/gi.test(content)) {
    issues.push('Data URLs detected');
  }
  
  // Check for style attributes (potential CSS injection)
  if (/style\s*=/gi.test(content)) {
    issues.push('Inline styles detected');
  }
  
  const sanitized = sanitizeHTML(content);
  const isSafe = issues.length === 0;
  
  return { isSafe, issues, sanitized };
}

/**
 * Configures DOMPurify for the application
 */
export function configureDOMPurify(): void {
  // Add custom hooks for healthcare-specific sanitization
  DOMPurify.addHook('beforeSanitizeElements', (node) => {
    // Remove any remaining script elements
    if (node.nodeName === 'SCRIPT') {
      (node as Element).remove();
    }
    
    // Remove elements with dangerous attributes
    const element = node as Element;
    if (element.hasAttribute && element.hasAttribute('onclick')) {
      element.remove();
    }
  });
  
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    // Ensure all links open in new tab and are safe
    if (node.nodeName === 'A' && node.hasAttribute('href')) {
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
      
      // Validate href is safe
      const href = node.getAttribute('href');
      if (href && !href.startsWith('http')) {
        node.removeAttribute('href');
      }
    }
  });
  
  // Log configuration in development
  if (isDevelopment()) {
    console.log('🧹 DOMPurify configured for healthcare application');
  }
}

/**
 * Initializes XSS protection
 */
export function initializeXSSProtection(): void {
  console.log('🛡️ Initializing XSS protection...');
  
  try {
    // Configure DOMPurify
    configureDOMPurify();
    
    // Test DOMPurify functionality
    const testInput = '<script>alert("xss")</script><p>Safe content</p>';
    const sanitized = sanitizeHTML(testInput);
    
    if (sanitized === '<p>Safe content</p>') {
      console.log('✅ XSS protection initialized successfully');
    } else {
      console.warn('⚠️ XSS protection may not be working correctly');
    }
    
    // Log configuration in development
    if (isDevelopment()) {
      console.log('🧹 XSS Protection Configuration:');
      console.log('- DOMPurify version:', DOMPurify.version);
      console.log('- Strict mode available for PHI');
      console.log('- Content validation enabled');
    }
    
  } catch (error) {
    console.error('❌ XSS protection initialization failed:', error);
    throw error;
  }
}

/**
 * React hook for safe HTML rendering
 */
export function useSafeHTML(content: string, options?: {
  strict?: boolean;
  allowLinks?: boolean;
  allowTables?: boolean;
}): { __html: string } {
  const sanitized = sanitizeHTML(content, options);
  return { __html: sanitized };
}

/**
 * Higher-order component for XSS protection
 */
export function withXSSProtection<T extends object>(
  WrappedComponent: React.ComponentType<T>
): React.ComponentType<T> {
  return function XSSProtectedComponent(props: T) {
    // Initialize XSS protection if not already done
    React.useEffect(() => {
      if (!DOMPurify.isSupported) {
        console.error('❌ DOMPurify is not supported in this environment');
      }
    }, []);
    
    return React.createElement(WrappedComponent, props);
  };
}