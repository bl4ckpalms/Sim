/**
 * @fileoverview LoadingSpinner component tests
 * Tests for accessibility, visual states, and healthcare-specific loading indicators
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from './LoadingSpinner';

describe('LoadingSpinner Component', () => {
  it('should render with default props', () => {
    render(<LoadingSpinner />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveAttribute('aria-label', 'Loading...');
  });

  it('should render with custom size', () => {
    render(<LoadingSpinner size={60} />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toBeInTheDocument();
  });

  it('should render with custom message', () => {
    const customMessage = 'Loading healthcare data...';
    render(<LoadingSpinner message={customMessage} />);
    
    expect(screen.getByText(customMessage)).toBeInTheDocument();
  });

  it('should be accessible with ARIA attributes', () => {
    render(<LoadingSpinner message="Processing ACO simulation" />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toHaveAttribute('aria-live', 'polite');
    expect(spinner).toHaveAttribute('aria-busy', 'true');
  });

  it('should render with full screen overlay', () => {
    render(<LoadingSpinner fullScreen />);
    
    const overlay = screen.getByTestId('loading-overlay');
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveStyle('position: fixed');
  });

  it('should render healthcare-specific loading states', () => {
    const { rerender } = render(
      <LoadingSpinner message="Validating CMS data..." />
    );
    
    expect(screen.getByText('Validating CMS data...')).toBeInTheDocument();
    
    rerender(
      <LoadingSpinner message="Processing FHIR resources..." />
    );
    
    expect(screen.getByText('Processing FHIR resources...')).toBeInTheDocument();
  });

  it('should handle empty message gracefully', () => {
    render(<LoadingSpinner message="" />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toHaveAttribute('aria-label', 'Loading...');
  });
});