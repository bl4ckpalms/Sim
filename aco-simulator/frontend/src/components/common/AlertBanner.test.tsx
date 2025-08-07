/**
 * @fileoverview AlertBanner component tests
 * Tests for accessibility, visual states, and healthcare-specific alert types
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AlertBanner } from './AlertBanner';

describe('AlertBanner Component', () => {
  it('should render success alert', () => {
    render(
      <AlertBanner 
        severity="success" 
        message="ACO Simulation Complete" 
      />
    );
    
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Success')).toBeInTheDocument();
    expect(screen.getByText('ACO Simulation Complete')).toBeInTheDocument();
  });

  it('should render error alert', () => {
    render(
      <AlertBanner 
        severity="error" 
        title="Validation Error" 
        message="Please check your ACO configuration parameters." 
      />
    );
    
    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText('Validation Error')).toBeInTheDocument();
  });

  it('should render warning alert', () => {
    render(
      <AlertBanner 
        severity="warning" 
        title="Data Quality Warning" 
        message="Some CMS data may be incomplete." 
      />
    );
    
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Data Quality Warning')).toBeInTheDocument();
  });

  it('should render info alert', () => {
    render(
      <AlertBanner 
        severity="info" 
        title="Healthcare Compliance" 
        message="All data processing follows HIPAA guidelines." 
      />
    );
    
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Healthcare Compliance')).toBeInTheDocument();
  });

  it('should be dismissible', () => {
    const onClose = jest.fn();
    render(
      <AlertBanner 
        severity="info" 
        message="This can be dismissed" 
        dismissible
        onClose={onClose}
      />
    );
    
    const closeButton = screen.getByRole('button', { name: /close/i });
    expect(closeButton).toBeInTheDocument();
    
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });

  it('should handle healthcare-specific alerts', () => {
    const { rerender } = render(
      <AlertBanner 
        severity="error" 
        message="PHI Access Denied: Insufficient permissions to access patient data." 
      />
    );
    
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('PHI Access Denied: Insufficient permissions to access patient data.')).toBeInTheDocument();
    
    rerender(
      <AlertBanner 
        severity="success" 
        message="FHIR Data Sync Complete: All FHIR resources have been synchronized successfully." 
      />
    );
    
    expect(screen.getByText('Success')).toBeInTheDocument();
  });

  it('should render with custom action', () => {
    const customAction = <button>Custom Action</button>;
    render(
      <AlertBanner 
        severity="warning" 
        message="Action required" 
        action={customAction}
      />
    );
    
    expect(screen.getByText('Custom Action')).toBeInTheDocument();
  });

  it('should handle open/close state', () => {
    const { rerender } = render(
      <AlertBanner 
        severity="info" 
        message="This alert can be controlled" 
        open={true}
      />
    );
    
    expect(screen.getByRole('alert')).toBeInTheDocument();
    
    rerender(
      <AlertBanner 
        severity="info" 
        message="This alert can be controlled" 
        open={false}
      />
    );
    
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('should render with custom className', () => {
    render(
      <AlertBanner 
        severity="info" 
        message="Custom styled alert" 
        className="custom-alert"
      />
    );
    
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});