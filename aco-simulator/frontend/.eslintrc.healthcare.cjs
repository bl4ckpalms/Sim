module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
    ecmaFeatures: {
      jsx: true,
    },
  },
  plugins: ['@typescript-eslint', 'react', 'react-hooks'],
  rules: {
    // HIPAA compliance and PHI protection rules
    'no-console': 'warn', // Prevent accidental PHI logging
    'no-debugger': 'error',
    'no-alert': 'error',
    
    // Enhanced TypeScript strict mode for healthcare data safety
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': 'error',
    '@typescript-eslint/no-non-null-assertion': 'error',
    '@typescript-eslint/prefer-nullish-coalescing': 'error',
    '@typescript-eslint/prefer-optional-chain': 'error',
    '@typescript-eslint/no-floating-promises': 'error',
    '@typescript-eslint/await-thenable': 'error',
    '@typescript-eslint/no-misused-promises': 'error',
    '@typescript-eslint/require-await': 'error',
    '@typescript-eslint/no-unnecessary-type-assertion': 'error',
    '@typescript-eslint/prefer-as-const': 'error',
    
    // XSS Prevention and secure coding practices for healthcare
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-new-func': 'error',
    'no-script-url': 'error',
    'no-restricted-globals': [
      'error',
      {
        name: 'localStorage',
        message: 'localStorage can persist PHI. Use secure, encrypted storage methods for healthcare data'
      },
      {
        name: 'sessionStorage',
        message: 'sessionStorage can persist PHI. Use secure, encrypted storage methods for healthcare data'
      },
    ],
    'no-restricted-syntax': [
      'error',
      {
        selector: 'CallExpression[callee.name="eval"]',
        message: 'eval() is prohibited in healthcare applications due to security risks'
      },
      {
        selector: 'MemberExpression[property.name="innerHTML"]',
        message: 'innerHTML can lead to XSS vulnerabilities with healthcare data. Use textContent or DOMPurify'
      },
      {
        selector: 'CallExpression[callee.property.name="insertAdjacentHTML"]',
        message: 'insertAdjacentHTML can lead to XSS vulnerabilities. Use DOMPurify for sanitization'
      },
      {
        selector: 'CallExpression[callee.name="setTimeout"][arguments.0.type="Literal"]',
        message: 'setTimeout with string argument can lead to code injection. Use function references'
      },
      {
        selector: 'CallExpression[callee.name="setInterval"][arguments.0.type="Literal"]',
        message: 'setInterval with string argument can lead to code injection. Use function references'
      }
    ],
    'no-restricted-properties': [
      'error',
      {
        object: 'window',
        property: 'eval',
        message: 'window.eval is prohibited in healthcare applications'
      },
      {
        object: 'global',
        property: 'eval',
        message: 'global.eval is prohibited in healthcare applications'
      }
    ],
    
    // React security and healthcare best practices
    'react/prop-types': 'off', // Using TypeScript for type safety
    'react/react-in-jsx-scope': 'off', // React 18+
    'react/jsx-uses-react': 'off', // React 18+
    'react/jsx-uses-vars': 'error',
    'react/jsx-no-script-url': 'error',
    'react/jsx-no-target-blank': 'error',
    'react/no-danger': 'error', // Prevent dangerouslySetInnerHTML
    'react/no-danger-with-children': 'error',
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    
    // Additional security and code quality rules
    'eqeqeq': ['error', 'always'],
    'curly': ['error', 'all'],
    'no-multi-str': 'error',
    'no-proto': 'error',
    'no-return-assign': 'error',
    'no-self-compare': 'error',
    'no-sequences': 'error',
    'no-throw-literal': 'error',
    'no-unmodified-loop-condition': 'error',
    'no-unused-expressions': 'error',
    'no-useless-call': 'error',
    'no-useless-concat': 'error',
    'prefer-const': 'error',
    'no-var': 'error',
    'radix': 'error',
    'yoda': 'error',
    
    // Healthcare-specific data handling rules
    'no-magic-numbers': [
      'warn',
      {
        ignore: [0, 1, -1, 2, 3, 4, 5, 8, 10, 12, 16, 44, 100, 255, 400, 500, 600, 960, 1280, 1920],
        ignoreArrayIndexes: true,
        ignoreDefaultValues: true,
        detectObjects: false
      }
    ],
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
  ignorePatterns: [
    'dist',
    'build',
    'node_modules',
    '*.config.js',
    '*.config.ts',
    'vite.config.ts',
    'jest.config.mjs',
  ],
  overrides: [
    {
      files: ['src/theme/**/*.ts', 'src/theme/**/*.tsx'],
      rules: {
        'no-magic-numbers': 'off', // Theme files naturally contain design tokens
      },
    },
  ],
};