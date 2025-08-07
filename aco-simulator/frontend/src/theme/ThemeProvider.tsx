import React from 'react';
import { ThemeProvider as MuiThemeProvider, CssBaseline } from '@mui/material';
import { healthcareTheme } from './index';

interface HealthcareThemeProviderProps {
  children: React.ReactNode;
}

/**
 * Healthcare Theme Provider Component
 *
 * Provides the healthcare-focused Material-UI theme to the entire application.
 * Includes CssBaseline for consistent cross-browser styling and accessibility features.
 *
 * Features:
 * - WCAG 2.1 AA compliant color contrasts
 * - Healthcare-appropriate typography and spacing
 * - Responsive breakpoints optimized for desktop and tablet
 * - Accessible focus indicators and touch targets
 */
export const HealthcareThemeProvider: React.FC<
  HealthcareThemeProviderProps
> = ({ children }) => {
  return (
    <MuiThemeProvider theme={healthcareTheme}>
      {/* CssBaseline provides consistent baseline styles across browsers */}
      <CssBaseline />
      {children}
    </MuiThemeProvider>
  );
};

export default HealthcareThemeProvider;
