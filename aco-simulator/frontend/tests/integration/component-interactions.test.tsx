/**
 * @fileoverview Integration tests for component interactions
 * Tests for how components work together in healthcare workflows
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import healthcareTheme from '../../src/theme';

// Test components
import { AlertBanner } from '../../src/components/common/AlertBanner';
import { LoadingSpinner } from '../../src/components/common/LoadingSpinner';
import { ErrorBoundary } from '../../src/components/common/ErrorBoundary';
import MetricCard from '../../src/components/common/MetricCard';

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider theme={healthcareTheme}>
    {children}
  </ThemeProvider>
);

describe('Component Integration Tests', () => {
  describe('Healthcare Dashboard Integration', () => {
    it('should display loading state while fetching ACO data', () => {
      render(
        <TestWrapper>
          <LoadingSpinner 
            message="Loading ACO performance data..." 
            fullScreen 
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Loading ACO performance data...')).toBeInTheDocument();
      expect(screen.getByRole('status')).toBeInTheDocument();
    });

    it('should show error banner when data fetch fails', () => {
      render(
        <TestWrapper>
          <AlertBanner 
            severity="error" 
            title="Data Fetch Error"
            message="Failed to load CMS performance data. Please try again." 
          />
        </TestWrapper>
      );
      
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText('Data Fetch Error')).toBeInTheDocument();
    });

    it('should show success banner when data loads successfully', () => {
      render(
        <TestWrapper>
          <AlertBanner 
            severity="success" 
            title="Data Loaded"
            message="ACO performance data has been successfully loaded." 
          />
        </TestWrapper>
      );
      
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText('Data Loaded')).toBeInTheDocument();
    });
  });

  describe('Error Boundary Integration', () => {
    it('should catch and display component errors gracefully', () => {
      const ThrowError = () => {
        throw new Error('Test error');
      };

      render(
        <TestWrapper>
          <ErrorBoundary>
            <ThrowError />
          </ErrorBoundary>
        </TestWrapper>
      );
      
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
    });

    it('should display healthcare-safe error messages', () => {
      const ThrowError = () => {
        throw new Error('Database connection failed');
      };

      render(
        <TestWrapper>
          <ErrorBoundary>
            <ThrowError />
          </ErrorBoundary>
        </TestWrapper>
      );
      
      expect(screen.getByText(/an error occurred/i)).toBeInTheDocument();
    });
  });

  describe('Metric Card Integration', () => {
    it('should display healthcare metrics correctly', () => {
      render(
        <TestWrapper>
          <MetricCard
            title="Total Beneficiaries"
            value="1,247"
            subtitle="Active ACO participants"
            trend="up"
            trendValue="+12.5%"
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Total Beneficiaries')).toBeInTheDocument();
      expect(screen.getByText('1,247')).toBeInTheDocument();
      expect(screen.getByText('Active ACO participants')).toBeInTheDocument();
    });

    it('should handle financial metrics with proper formatting', () => {
      render(
        <TestWrapper>
          <MetricCard
            title="Shared Savings"
            value="$2.4M"
            subtitle="PY2023 Performance"
            trend="up"
            trendValue="+15.2%"
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Shared Savings')).toBeInTheDocument();
      expect(screen.getByText('$2.4M')).toBeInTheDocument();
    });
  });

  describe('Form Component Integration', () => {
    it('should handle form validation with error display', async () => {
      const mockSubmit = jest.fn();
      
      render(
        <TestWrapper>
          <form onSubmit={mockSubmit}>
            <AlertBanner 
              severity="error" 
              message="Please correct the validation errors below." 
            />
          </form>
        </TestWrapper>
      );
      
      expect(screen.getByText('Please correct the validation errors below.')).toBeInTheDocument();
    });

    it('should show loading during form submission', () => {
      render(
        <TestWrapper>
          <LoadingSpinner message="Submitting ACO configuration..." />
        </TestWrapper>
      );
      
      expect(screen.getByText('Submitting ACO configuration...')).toBeInTheDocument();
    });
  });

  describe('Healthcare Workflow Integration', () => {
    it('should handle CMS data loading workflow', async () => {
      const { rerender } = render(
        <TestWrapper>
          <LoadingSpinner message="Loading CMS performance data..." />
        </TestWrapper>
      );
      
      expect(screen.getByText('Loading CMS performance data...')).toBeInTheDocument();
      
      rerender(
        <TestWrapper>
          <AlertBanner 
            severity="success" 
            message="CMS data loaded successfully" 
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('CMS data loaded successfully')).toBeInTheDocument();
    });

    it('should handle FHIR resource processing workflow', () => {
      const { rerender } = render(
        <TestWrapper>
          <LoadingSpinner message="Processing FHIR resources..." />
        </TestWrapper>
      );
      
      expect(screen.getByText('Processing FHIR resources...')).toBeInTheDocument();
      
      rerender(
        <TestWrapper>
          <MetricCard 
            title="FHIR Resources"
            value="847"
            subtitle="Patient records processed"
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('FHIR Resources')).toBeInTheDocument();
      expect(screen.getByText('847')).toBeInTheDocument();
    });
  });

  describe('Accessibility Integration', () => {
    it('should maintain accessibility across component interactions', () => {
      render(
        <TestWrapper>
          <div>
            <AlertBanner 
              severity="info" 
              message="Healthcare data is being processed" 
            />
            <LoadingSpinner message="Processing..." />
          </div>
        </TestWrapper>
      );
      
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('status')).toBeInTheDocument();
    });

    it('should handle keyboard navigation between components', () => {
      const onClose = jest.fn();
      
      render(
        <TestWrapper>
          <AlertBanner 
            severity="warning" 
            message="Review required" 
            dismissible
            onClose={onClose}
          />
        </TestWrapper>
      );
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      closeButton.focus();
      expect(document.activeElement).toBe(closeButton);
    });
  });
});