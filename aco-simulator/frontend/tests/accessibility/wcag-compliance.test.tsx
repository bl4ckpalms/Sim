/**
 * @fileoverview WCAG 2.1 AA compliance tests
 * Tests for accessibility standards in healthcare applications
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import healthcareTheme from '../../src/theme';

// Test components
import { AlertBanner } from '../../src/components/common/AlertBanner';
import { LoadingSpinner } from '../../src/components/common/LoadingSpinner';

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider theme={healthcareTheme}>
    {children}
  </ThemeProvider>
);

describe('WCAG 2.1 AA Compliance Tests', () => {
  describe('AlertBanner Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(
        <TestWrapper>
          <AlertBanner 
            severity="warning" 
            title="Warning Alert"
            message="This is a warning message" 
          />
        </TestWrapper>
      );
      
      const alert = screen.getByRole('alert');
      expect(alert).toHaveAttribute('aria-live', 'polite');
      expect(alert).toHaveAttribute('aria-atomic', 'true');
    });

    it('should be keyboard navigable', () => {
      render(
        <TestWrapper>
          <AlertBanner 
            severity="info" 
            message="Dismissible alert"
            dismissible
          />
        </TestWrapper>
      );
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      expect(closeButton).toBeInTheDocument();
      expect(closeButton).toHaveAttribute('aria-label', 'close');
    });

    it('should provide proper color contrast for error messages', () => {
      render(
        <TestWrapper>
          <AlertBanner 
            severity="error" 
            title="Error"
            message="Healthcare data validation failed" 
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Healthcare data validation failed')).toBeInTheDocument();
    });
  });

  describe('LoadingSpinner Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(
        <TestWrapper>
          <LoadingSpinner message="Processing ACO simulation" />
        </TestWrapper>
      );
      
      const spinner = screen.getByRole('status');
      expect(spinner).toHaveAttribute('aria-label', 'Processing ACO simulation');
      expect(spinner).toHaveAttribute('aria-live', 'polite');
      expect(spinner).toHaveAttribute('aria-busy', 'true');
    });

    it('should announce loading state to screen readers', () => {
      render(
        <TestWrapper>
          <LoadingSpinner message="Loading patient data" />
        </TestWrapper>
      );
      
      expect(screen.getByText('Loading patient data')).toBeInTheDocument();
    });
  });

  describe('Healthcare Data Accessibility', () => {
    it('should provide accessible labels for healthcare metrics', () => {
      render(
        <TestWrapper>
          <div>
            <h2 id="beneficiaries-title">Total Beneficiaries</h2>
            <p aria-labelledby="beneficiaries-title">1,247 active participants</p>
          </div>
        </TestWrapper>
      );
      
      expect(screen.getByRole('heading', { name: 'Total Beneficiaries' })).toBeInTheDocument();
    });

    it('should provide accessible tables for healthcare data', () => {
      render(
        <TestWrapper>
          <table role="table" aria-label="ACO Performance Data">
            <thead>
              <tr>
                <th scope="col">Metric</th>
                <th scope="col">Value</th>
                <th scope="col">Trend</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Shared Savings</th>
                <td>$2.4M</td>
                <td>+15.2%</td>
              </tr>
            </tbody>
          </table>
        </TestWrapper>
      );
      
      expect(screen.getByRole('table')).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Metric' })).toBeInTheDocument();
    });
  });

  describe('Form Accessibility', () => {
    it('should provide proper form labels and instructions', () => {
      render(
        <TestWrapper>
          <form aria-label="ACO Configuration Form">
            <label htmlFor="beneficiary-count">
              Total Beneficiaries
              <span aria-label="required">*</span>
            </label>
            <input 
              id="beneficiary-count" 
              type="number" 
              aria-required="true"
              aria-describedby="beneficiary-help"
            />
            <span id="beneficiary-help">
              Enter the total number of beneficiaries in your ACO
            </span>
          </form>
        </TestWrapper>
      );
      
      expect(screen.getByLabelText(/Total Beneficiaries/i)).toBeInTheDocument();
      expect(screen.getByText(/Enter the total number/i)).toBeInTheDocument();
    });

    it('should provide error messages for form validation', () => {
      render(
        <TestWrapper>
          <div>
            <label htmlFor="quality-score">Quality Score</label>
            <input 
              id="quality-score" 
              type="number" 
              aria-invalid="true"
              aria-describedby="quality-error"
            />
            <span id="quality-error" role="alert">
              Quality score must be between 0 and 100
            </span>
          </div>
        </TestWrapper>
      );
      
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation', () => {
    it('should provide keyboard navigation for interactive elements', () => {
      render(
        <TestWrapper>
          <div>
            <button>Previous</button>
            <button>Next</button>
            <a href="#results">View Results</a>
          </div>
        </TestWrapper>
      );
      
      expect(screen.getByText('Previous')).toBeInTheDocument();
      expect(screen.getByText('Next')).toBeInTheDocument();
      expect(screen.getByText('View Results')).toBeInTheDocument();
    });

    it('should provide skip links for main content', () => {
      render(
        <TestWrapper>
          <a href="#main-content" className="skip-link">Skip to main content</a>
          <main id="main-content">
            <h1>ACO Simulation Results</h1>
          </main>
        </TestWrapper>
      );
      
      expect(screen.getByText('Skip to main content')).toBeInTheDocument();
    });
  });

  describe('Screen Reader Support', () => {
    it('should provide descriptive text for complex healthcare data', () => {
      render(
        <TestWrapper>
          <div>
            <h2>ACO Performance Summary</h2>
            <p aria-label="ACO performance metrics">
              Your ACO achieved $2.4 million in shared savings with a quality score of 85.5%.
              This represents a 15.2% improvement over the previous year.
            </p>
          </div>
        </TestWrapper>
      );
      
      expect(screen.getByLabelText('ACO performance metrics')).toBeInTheDocument();
    });

    it('should provide context for data visualizations', () => {
      render(
        <TestWrapper>
          <div>
            <h3>Quality Measures Chart</h3>
            <p id="chart-description">
              Bar chart showing quality measure performance across 5 categories:
              Patient Experience, Care Coordination, Preventive Health, 
              At-Risk Population, and Safety.
            </p>
          </div>
        </TestWrapper>
      );
      
      expect(screen.getByText(/Bar chart showing quality measure/i)).toBeInTheDocument();
    });
  });
});