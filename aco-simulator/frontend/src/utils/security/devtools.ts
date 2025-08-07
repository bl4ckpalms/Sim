/**
 * Development Tools Security
 * Prevents healthcare data exposure in development tools and browser console
 */

import { isDevelopment, isProduction, getConfig } from '../environment';

/**
 * Console security levels
 */
export enum ConsoleSecurityLevel {
  /** Allow all console output */
  NONE = 'none',
  /** Filter sensitive data from console */
  FILTER = 'filter',
  /** Block all console output */
  BLOCK = 'block'
}

/**
 * Sensitive data patterns to filter from console output
 */
const SENSITIVE_PATTERNS = [
  // Healthcare identifiers
  /\b\d{3}-\d{2}-\d{4}\b/g, // SSN
  /\b\d{3}-\d{3}-\d{4}\b/g, // Phone numbers
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, // Email addresses
  
  // Medical record numbers and IDs
  /\b(MRN|mrn|medical.?record.?number)[:\s]*\w+/gi,
  /\b(patient.?id|patientid)[:\s]*\w+/gi,
  /\b(member.?id|memberid)[:\s]*\w+/gi,
  
  // Financial information
  /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, // Credit card numbers
  /\b\d{9}\b/g, // Bank routing numbers
  
  // API keys and tokens
  /\b(api.?key|apikey|token|secret|password)[:\s]*[\w\-\.]+/gi,
  /\bbearer\s+[\w\-\.]+/gi,
  
  // Addresses
  /\b\d{1,5}\s+\w+\s+(street|st|avenue|ave|road|rd|drive|dr|lane|ln|boulevard|blvd)\b/gi,
  
  // Dates of birth
  /\b(dob|date.?of.?birth)[:\s]*\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/gi
];

/**
 * Original console methods for restoration
 */
const originalConsole = {
  log: console.log,
  warn: console.warn,
  error: console.error,
  info: console.info,
  debug: console.debug,
  trace: console.trace,
  table: console.table,
  group: console.group,
  groupCollapsed: console.groupCollapsed,
  groupEnd: console.groupEnd
};

/**
 * Filters sensitive data from console arguments
 */
function filterSensitiveData(args: any[]): any[] {
  return args.map(arg => {
    if (typeof arg === 'string') {
      let filtered = arg;
      
      SENSITIVE_PATTERNS.forEach(pattern => {
        filtered = filtered.replace(pattern, '[REDACTED]');
      });
      
      return filtered;
    } else if (typeof arg === 'object' && arg !== null) {
      return filterSensitiveObject(arg);
    }
    
    return arg;
  });
}

/**
 * Recursively filters sensitive data from objects
 */
function filterSensitiveObject(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => filterSensitiveObject(item));
  }
  
  const filtered: any = {};
  
  Object.keys(obj).forEach(key => {
    const lowerKey = key.toLowerCase();
    
    // Check if key indicates sensitive data
    const sensitiveKeys = [
      'ssn', 'social', 'password', 'token', 'secret', 'key',
      'mrn', 'patientid', 'memberid', 'dob', 'dateofbirth',
      'email', 'phone', 'address', 'creditcard', 'bankaccount'
    ];
    
    if (sensitiveKeys.some(sensitiveKey => lowerKey.includes(sensitiveKey))) {
      filtered[key] = '[REDACTED]';
    } else {
      const value = obj[key];
      
      if (typeof value === 'string') {
        let filteredValue = value;
        SENSITIVE_PATTERNS.forEach(pattern => {
          filteredValue = filteredValue.replace(pattern, '[REDACTED]');
        });
        filtered[key] = filteredValue;
      } else {
        filtered[key] = filterSensitiveObject(value);
      }
    }
  });
  
  return filtered;
}

/**
 * Creates a secure console method wrapper
 */
function createSecureConsoleMethod(
  originalMethod: (...args: any[]) => void,
  level: ConsoleSecurityLevel
) {
  return function(...args: any[]) {
    if (level === ConsoleSecurityLevel.BLOCK) {
      return; // Block all output
    }
    
    if (level === ConsoleSecurityLevel.FILTER) {
      const filteredArgs = filterSensitiveData(args);
      originalMethod.apply(console, filteredArgs);
    } else {
      originalMethod.apply(console, args);
    }
  };
}

/**
 * Applies console security based on configuration
 */
function applyConsoleSecurity(level: ConsoleSecurityLevel): void {
  if (level === ConsoleSecurityLevel.NONE) {
    return; // No security applied
  }
  
  // Override console methods with secure versions
  console.log = createSecureConsoleMethod(originalConsole.log, level);
  console.warn = createSecureConsoleMethod(originalConsole.warn, level);
  console.error = createSecureConsoleMethod(originalConsole.error, level);
  console.info = createSecureConsoleMethod(originalConsole.info, level);
  console.debug = createSecureConsoleMethod(originalConsole.debug, level);
  console.trace = createSecureConsoleMethod(originalConsole.trace, level);
  console.table = createSecureConsoleMethod(originalConsole.table, level);
  console.group = createSecureConsoleMethod(originalConsole.group, level);
  console.groupCollapsed = createSecureConsoleMethod(originalConsole.groupCollapsed, level);
}

/**
 * Restores original console methods
 */
export function restoreConsole(): void {
  Object.assign(console, originalConsole);
}

/**
 * Detects if developer tools are open
 */
function detectDevTools(): boolean {
  try {
    // Method 1: Check for console.clear override
    const originalClear = console.clear;
    let devToolsOpen = false;
    
    console.clear = function() {
      devToolsOpen = true;
      originalClear.apply(console);
    };
    
    // Trigger console.clear
    console.clear();
    
    // Restore original
    console.clear = originalClear;
    
    if (devToolsOpen) {
      return true;
    }
    
    // Method 2: Check window dimensions vs screen dimensions
    const threshold = 160; // Pixels
    const widthThreshold = window.outerWidth - window.innerWidth > threshold;
    const heightThreshold = window.outerHeight - window.innerHeight > threshold;
    
    return widthThreshold || heightThreshold;
  } catch (error) {
    // If detection fails, assume dev tools might be open
    return true;
  }
}

/**
 * Handles developer tools detection
 */
function handleDevToolsDetection(): void {
  if (!isProduction()) {
    return; // Allow dev tools in non-production environments
  }
  
  const config = getConfig();
  
  if (detectDevTools()) {
    // Clear sensitive data from memory
    if (window.sessionStorage) {
      window.sessionStorage.clear();
    }
    
    if (window.localStorage) {
      // Only clear non-essential items
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && !key.startsWith('essential_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => window.localStorage.removeItem(key));
    }
    
    // Show warning message
    console.warn('🚨 HEALTHCARE DATA PROTECTION: Developer tools detected. Sensitive data has been cleared for HIPAA compliance.');
    
    // Optionally redirect or show modal
    if (config.ENABLE_DEVTOOLS === false) {
      // Create overlay container
      const overlay = document.createElement('div');
      overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: #f5f5f5;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: Arial, sans-serif;
        z-index: 9999;
      `;

      // Create modal container
      const modal = document.createElement('div');
      modal.style.cssText = `
        background: white;
        padding: 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        max-width: 500px;
        text-align: center;
      `;

      // Create title
      const title = document.createElement('h2');
      title.style.cssText = 'color: #d32f2f; margin-bottom: 1rem;';
      title.textContent = '🔒 Healthcare Data Protection';

      // Create message paragraphs
      const message1 = document.createElement('p');
      message1.style.cssText = 'margin-bottom: 1rem;';
      message1.textContent = 'Developer tools have been detected. For HIPAA compliance and patient data protection, this application cannot run with developer tools open.';

      const message2 = document.createElement('p');
      message2.style.cssText = 'color: #666; font-size: 0.9rem;';
      message2.textContent = 'Please close developer tools and refresh the page to continue.';

      // Create refresh button
      const button = document.createElement('button');
      button.style.cssText = `
        background: #1976d2;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 4px;
        cursor: pointer;
        margin-top: 1rem;
      `;
      button.textContent = 'Refresh Page';
      button.addEventListener('click', () => window.location.reload());

      // Assemble the modal
      modal.appendChild(title);
      modal.appendChild(message1);
      modal.appendChild(message2);
      modal.appendChild(button);

      // Assemble the overlay
      overlay.appendChild(modal);

      // Clear body and add overlay
      while (document.body.firstChild) {
        document.body.removeChild(document.body.firstChild);
      }
      document.body.appendChild(overlay);
    }
  }
}

/**
 * Prevents right-click context menu in production
 */
function preventContextMenu(): void {
  if (!isProduction()) {
    return;
  }
  
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    console.warn('🚨 Right-click disabled for healthcare data protection');
  });
  
  // Prevent F12, Ctrl+Shift+I, Ctrl+U, etc.
  document.addEventListener('keydown', (e) => {
    // F12
    if (e.key === 'F12') {
      e.preventDefault();
      console.warn('🚨 Developer tools access disabled for healthcare data protection');
    }
    
    // Ctrl+Shift+I (Dev Tools)
    if (e.ctrlKey && e.shiftKey && e.key === 'I') {
      e.preventDefault();
      console.warn('🚨 Developer tools access disabled for healthcare data protection');
    }
    
    // Ctrl+U (View Source)
    if (e.ctrlKey && e.key === 'u') {
      e.preventDefault();
      console.warn('🚨 View source disabled for healthcare data protection');
    }
    
    // Ctrl+Shift+C (Element Inspector)
    if (e.ctrlKey && e.shiftKey && e.key === 'C') {
      e.preventDefault();
      console.warn('🚨 Element inspector disabled for healthcare data protection');
    }
  });
}

/**
 * Clears sensitive data from global objects
 */
function clearSensitiveGlobals(): void {
  // Clear any global variables that might contain sensitive data
  const sensitiveGlobals = [
    'patientData',
    'memberInfo',
    'healthcareData',
    'phi',
    'pii',
    'medicalRecords'
  ];
  
  sensitiveGlobals.forEach(globalVar => {
    if ((window as any)[globalVar]) {
      delete (window as any)[globalVar];
    }
  });
  
  // Clear React DevTools data if present
  if ((window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__) {
    try {
      (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__.onCommitFiberRoot = null;
      (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__.onCommitFiberUnmount = null;
    } catch (error) {
      // Ignore errors
    }
  }
}

/**
 * Gets the appropriate console security level
 */
function getConsoleSecurityLevel(): ConsoleSecurityLevel {
  const config = getConfig();
  
  if (isProduction()) {
    return config.ENABLE_PHI_LOGGING ? ConsoleSecurityLevel.FILTER : ConsoleSecurityLevel.BLOCK;
  } else if (isDevelopment()) {
    return ConsoleSecurityLevel.FILTER; // Always filter in development
  } else {
    return ConsoleSecurityLevel.FILTER; // Staging and other environments
  }
}

/**
 * Initializes development tools security
 */
export function initializeDevToolsSecurity(): void {
  console.log('🛠️ Initializing development tools security...');
  
  try {
    const securityLevel = getConsoleSecurityLevel();
    
    // Apply console security
    applyConsoleSecurity(securityLevel);
    
    // Set up dev tools detection
    if (isProduction()) {
      // Check immediately
      handleDevToolsDetection();
      
      // Check periodically
      setInterval(handleDevToolsDetection, 1000);
      
      // Prevent context menu and keyboard shortcuts
      preventContextMenu();
    }
    
    // Clear sensitive globals
    clearSensitiveGlobals();
    
    // Set up beforeunload handler to clear sensitive data
    window.addEventListener('beforeunload', () => {
      clearSensitiveGlobals();
      
      if (window.sessionStorage) {
        window.sessionStorage.clear();
      }
    });
    
    // Log configuration in development
    if (isDevelopment()) {
      console.log('🛠️ Development Tools Security Configuration:');
      console.log('- Console security level:', securityLevel);
      console.log('- Dev tools detection:', isProduction() ? 'enabled' : 'disabled');
      console.log('- Context menu prevention:', isProduction() ? 'enabled' : 'disabled');
      console.log('- Sensitive data filtering: enabled');
    }
    
    console.log('✅ Development tools security initialized');
  } catch (error) {
    console.error('❌ Development tools security initialization failed:', error);
    throw error;
  }
}

/**
 * Manually clears all sensitive data (for logout)
 */
export function clearAllSensitiveData(): void {
  try {
    // Clear storage
    if (window.sessionStorage) {
      window.sessionStorage.clear();
    }
    
    if (window.localStorage) {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && !key.startsWith('essential_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => window.localStorage.removeItem(key));
    }
    
    // Clear globals
    clearSensitiveGlobals();
    
    // Clear any cached data
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => {
          caches.delete(name).catch(error => {
            console.error('Failed to delete cache:', name, error);
          });
        });
      }).catch(error => {
        console.error('Failed to get cache keys:', error);
      });
    }
    
    console.log('🧹 All sensitive data cleared');
  } catch (error) {
    console.error('❌ Failed to clear sensitive data:', error);
  }
}