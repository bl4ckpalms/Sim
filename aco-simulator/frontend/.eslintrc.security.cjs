module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  extends: [
    'plugin:security/recommended',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  plugins: ['security'],
  rules: {
    // Enhanced security rules for healthcare applications
    'security/detect-object-injection': 'error',
    'security/detect-non-literal-regexp': 'error',
    'security/detect-unsafe-regex': 'error',
    'security/detect-buffer-noassert': 'error',
    'security/detect-child-process': 'error',
    'security/detect-disable-mustache-escape': 'error',
    'security/detect-eval-with-expression': 'error',
    'security/detect-no-csrf-before-method-override': 'error',
    'security/detect-non-literal-fs-filename': 'error',
    'security/detect-non-literal-require': 'error',
    'security/detect-possible-timing-attacks': 'error',
    'security/detect-pseudoRandomBytes': 'error',
    
    // XSS Prevention
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-new-func': 'error',
    'no-script-url': 'error',
    
    // Prevent PHI exposure
    'no-console': 'error',
    'no-debugger': 'error',
    'no-alert': 'error',
    
    // Secure storage restrictions
    'no-restricted-globals': [
      'error',
      {
        name: 'localStorage',
        message: 'localStorage can persist PHI. Use secure, encrypted storage methods'
      },
      {
        name: 'sessionStorage', 
        message: 'sessionStorage can persist PHI. Use secure, encrypted storage methods'
      }
    ],
    
    // Dangerous DOM manipulation
    'no-restricted-syntax': [
      'error',
      {
        selector: 'MemberExpression[property.name="innerHTML"]',
        message: 'innerHTML can lead to XSS vulnerabilities. Use textContent or DOMPurify'
      },
      {
        selector: 'CallExpression[callee.property.name="insertAdjacentHTML"]',
        message: 'insertAdjacentHTML can lead to XSS vulnerabilities. Use DOMPurify'
      }
    ],
  },
  ignorePatterns: [
    'dist',
    'build', 
    'node_modules',
    '*.config.js',
    '*.config.ts',
  ],
  overrides: [
    {
      files: ['src/theme/**/*.ts', 'src/theme/**/*.tsx'],
      rules: {
        'security/detect-object-injection': 'off', // Theme utilities use legitimate object property access
      },
    },
  ],
};