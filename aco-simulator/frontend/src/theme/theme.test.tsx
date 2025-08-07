// React import not needed for theme tests
import { render, screen } from '@testing-library/react';
import { Typography } from '@mui/material';
import { HealthcareThemeProvider } from './ThemeProvider';
import { healthcareTheme } from './index';
import { getHealthcareStatusColor, meetsWCAGContrast } from './utils';

describe('Healthcare Theme', () => {
  test('renders with healthcare theme provider', () => {
    render(
      <HealthcareThemeProvider>
        <Typography variant='h1' data-testid='test-typography'>
          Test Healthcare Theme
        </Typography>
      </HealthcareThemeProvider>
    );

    const typography = screen.getByTestId('test-typography');
    expect(typography).toBeInTheDocument();
  });

  test('has correct healthcare color palette', () => {
    expect(healthcareTheme.palette.primary.main).toBe('#1976d2');
    expect(healthcareTheme.palette.secondary.main).toBe('#4caf50');
    expect(healthcareTheme.palette.error.main).toBe('#f44336');
    expect(healthcareTheme.palette.warning.main).toBe('#ff9800');
  });

  test('has responsive breakpoints configured', () => {
    expect(healthcareTheme.breakpoints.values.xs).toBe(0);
    expect(healthcareTheme.breakpoints.values.sm).toBe(600);
    expect(healthcareTheme.breakpoints.values.md).toBe(960);
    expect(healthcareTheme.breakpoints.values.lg).toBe(1280);
    expect(healthcareTheme.breakpoints.values.xl).toBe(1920);
  });

  test('has healthcare-appropriate typography', () => {
    expect(healthcareTheme.typography.fontFamily).toContain('-apple-system');
    expect(healthcareTheme.typography.h1?.fontSize).toBe('2.5rem');
    expect(healthcareTheme.typography.h1?.fontWeight).toBe(600);
    expect(healthcareTheme.typography.body1?.lineHeight).toBe(1.6);
  });

  test('healthcare status colors work correctly', () => {
    expect(getHealthcareStatusColor('excellent')).toBe(
      healthcareTheme.palette.success.main
    );
    expect(getHealthcareStatusColor('good')).toBe(
      healthcareTheme.palette.primary.main
    );
    expect(getHealthcareStatusColor('fair')).toBe(
      healthcareTheme.palette.warning.main
    );
    expect(getHealthcareStatusColor('poor')).toBe(
      healthcareTheme.palette.error.main
    );
  });

  test('WCAG contrast checker works', () => {
    // Test high contrast (should pass)
    expect(meetsWCAGContrast('#000000', '#ffffff')).toBe(true);

    // Test low contrast (should fail)
    expect(meetsWCAGContrast('#cccccc', '#ffffff')).toBe(false);
  });

  test('component customizations are applied', () => {
    // Test button minimum height for accessibility
    expect(
      healthcareTheme.components?.MuiButton?.styleOverrides?.root
    ).toHaveProperty('minHeight', 44);

    // Test card border radius
    expect(
      healthcareTheme.components?.MuiCard?.styleOverrides?.root
    ).toHaveProperty('borderRadius', 12);
  });

  test('accessibility features are configured', () => {
    // Test focus styles
    const buttonStyles =
      healthcareTheme.components?.MuiButton?.styleOverrides?.root;
    expect(buttonStyles).toHaveProperty('&:focus-visible');

    // Test minimum touch target size
    expect(buttonStyles).toHaveProperty('minHeight', 44);
  });
});
