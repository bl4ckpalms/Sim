/**
 * Healthcare-Specific Test Utilities
 * Provides testing helpers for ACO simulation and healthcare components
 */

import React, { ReactElement } from 'react';
import { render, RenderOptions, RenderResult } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createTheme } from '@mui/material/styles';

// Healthcare-focused theme for testing
const testTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2', // Healthcare blue
    },
    secondary: {
      main: '#4caf50', // Healthcare green
    },
    error: {
      main: '#f44336', // Medical red
    },
    warning: {
      main: '#ff9800', // Medical orange
    },
    background: {
      default: '#ffffff',
      paper: '#f8f9fa',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

// Test wrapper component
interface TestProvidersProps {
  children: React.ReactNode;
  queryClient?: QueryClient;
}

const TestProviders: React.FC<TestProvidersProps> = ({ 
  children, 
  queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  })
}) => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={testTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  );
};

// Custom render function with providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  queryClient?: QueryClient;
}

export const renderWithProviders = (
  ui: ReactElement,
  options: CustomRenderOptions = {}
): RenderResult => {
  const { queryClient, ...renderOptions } = options;

  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <TestProviders queryClient={queryClient}>{children}</TestProviders>
  );

  return render(ui, { wrapper: Wrapper, ...renderOptions });
};

// Healthcare data validation utilities
export const healthcareTestUtils = {
  // Validate currency formatting
  validateCurrencyFormat: (value: string): boolean => {
    const currencyRegex = /^\$[\d,]+(\.\d{2})?$/;
    return currencyRegex.test(value);
  },

  // Validate percentage formatting
  validatePercentageFormat: (value: string): boolean => {
    const percentageRegex = /^\d+(\.\d{1,2})?%$/;
    return percentageRegex.test(value);
  },

  // Validate beneficiary count (positive integer)
  validateBeneficiaryCount: (count: number): boolean => {
    return Number.isInteger(count) && count > 0;
  },

  // Validate ACO identifier format
  validateACOIdentifier: (id: string): boolean => {
    const acoIdRegex = /^ACO-\d+$/;
    return acoIdRegex.test(id);
  },

  // Validate quality score (0-100 range)
  validateQualityScore: (score: number): boolean => {
    return typeof score === 'number' && score >= 0 && score <= 100;
  },

  // Validate financial amount (positive number)
  validateFinancialAmount: (amount: number): boolean => {
    return typeof amount === 'number' && amount >= 0;
  },

  // Generate test ACO configuration
  generateTestACOConfig: () => ({
    organizationId: 'test-aco-123',
    name: 'Test ACO Healthcare System',
    model: 'MSSP' as const,
    track: 'BASIC' as const,
    level: 'E' as const,
    beneficiaryCount: 5000,
    historicalExpenditure: 50000000,
    qualityScores: {
      'ACO-1': 8.95,
      'ACO-2': 92.5,
      'ACO-3': 85.2,
      'ACO-4': 78.9,
    },
  }),

  // Generate test simulation results
  generateTestSimulationResults: () => ({
    financialResults: {
      totalExpenditure: 48500000,
      benchmark: 50000000,
      grossSavings: 1500000,
      sharedSavings: 750000,
      qualityBonus: 50000,
      netSavings: 800000,
    },
    qualityResults: {
      overallScore: 85.5,
      measureScores: {
        'ACO-1': 8.95,
        'ACO-2': 92.5,
        'ACO-3': 85.2,
        'ACO-4': 78.9,
      },
    },
    riskAnalysis: {
      confidenceInterval: [600000, 1000000] as [number, number],
      probabilityOfSavings: 0.85,
      riskScore: 'LOW' as const,
    },
  }),
};

// Accessibility testing utilities
export const a11yTestUtils = {
  // Check for required ARIA attributes
  validateARIAAttributes: (element: HTMLElement): boolean => {
    const requiredAttributes = ['aria-label', 'aria-labelledby', 'aria-describedby'];
    return requiredAttributes.some(attr => element.hasAttribute(attr));
  },

  // Check for proper heading hierarchy
  validateHeadingHierarchy: (container: HTMLElement): boolean => {
    const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
    let previousLevel = 0;
    
    for (const heading of headings) {
      const currentLevel = parseInt(heading.tagName.charAt(1));
      if (currentLevel > previousLevel + 1) {
        return false; // Skipped heading level
      }
      previousLevel = currentLevel;
    }
    
    return true;
  },

  // Check for keyboard navigation support
  validateKeyboardNavigation: (element: HTMLElement): boolean => {
    return element.tabIndex >= 0;
  },

  // Check color contrast (simplified check)
  validateColorContrast: (element: HTMLElement): boolean => {
    const styles = window.getComputedStyle(element);
    const backgroundColor = styles.backgroundColor;
    const color = styles.color;
    
    // Simplified check - in real implementation, would calculate actual contrast ratio
    return backgroundColor !== color && backgroundColor !== 'transparent';
  },
};

// Security testing utilities
export const securityTestUtils = {
  // Check for XSS vulnerabilities in rendered content
  validateXSSProtection: (content: string): boolean => {
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
    ];
    
    return !xssPatterns.some(pattern => pattern.test(content));
  },

  // Validate input sanitization
  validateInputSanitization: (input: string, sanitized: string): boolean => {
    const dangerousPatterns = [
      /<script/gi,
      /javascript:/gi,
      /on\w+=/gi,
      /<iframe/gi,
      /<object/gi,
      /<embed/gi,
    ];
    
    return !dangerousPatterns.some(pattern => pattern.test(sanitized));
  },

  // Check for sensitive data exposure
  validateDataPrivacy: (data: any): boolean => {
    const sensitivePatterns = [
      /\b\d{3}-\d{2}-\d{4}\b/, // SSN
      /\b\d{16}\b/, // Credit card
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/, // Email
    ];
    
    const dataString = JSON.stringify(data);
    return !sensitivePatterns.some(pattern => pattern.test(dataString));
  },
};

// Performance testing utilities
export const performanceTestUtils = {
  // Measure component render time
  measureRenderTime: async (renderFn: () => Promise<void>): Promise<number> => {
    const startTime = performance.now();
    await renderFn();
    const endTime = performance.now();
    return endTime - startTime;
  },

  // Check for memory leaks (simplified)
  checkMemoryUsage: (): number => {
    if ('memory' in performance) {
      return (performance as any).memory.usedJSHeapSize;
    }
    return 0;
  },

  // Validate bundle size expectations
  validateBundleSize: (actualSize: number, expectedMaxSize: number): boolean => {
    return actualSize <= expectedMaxSize;
  },
};

// Export all utilities
export * from '@testing-library/react';
export { renderWithProviders as render };
export { testTheme };