import type { Theme } from '@mui/material/styles';
import { healthcareTheme } from './index';

/**
 * Theme utility functions for the healthcare application
 */

/**
 * Get responsive spacing based on breakpoint
 * @param theme - Material-UI theme object
 * @param mobile - Spacing value for mobile
 * @param tablet - Spacing value for tablet
 * @param desktop - Spacing value for desktop
 * @returns Responsive spacing object
 */
export const getResponsiveSpacing = (
  theme: Theme,
  mobile: number,
  tablet: number,
  desktop: number
) => ({
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(mobile),
  },
  [theme.breakpoints.between('sm', 'lg')]: {
    padding: theme.spacing(tablet),
  },
  [theme.breakpoints.up('lg')]: {
    padding: theme.spacing(desktop),
  },
});

/**
 * Get healthcare status colors based on performance metrics
 * @param status - Performance status ('excellent', 'good', 'fair', 'poor')
 * @returns Color value from theme palette
 */
export const getHealthcareStatusColor = (
  status: 'excellent' | 'good' | 'fair' | 'poor'
): string => {
  switch (status) {
    case 'excellent':
      return healthcareTheme.palette.success.main;
    case 'good':
      return healthcareTheme.palette.primary.main;
    case 'fair':
      return healthcareTheme.palette.warning.main;
    case 'poor':
      return healthcareTheme.palette.error.main;
    default:
      return healthcareTheme.palette.text.secondary;
  }
};

/**
 * Get accessible focus styles for interactive elements
 * @param theme - Material-UI theme object
 * @returns Focus style object with WCAG 2.1 AA compliance
 */
export const getAccessibleFocusStyles = (theme: Theme) => ({
  '&:focus-visible': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: '2px',
    borderRadius: theme.shape.borderRadius,
  },
});

/**
 * Get healthcare card elevation styles
 * @param theme - Material-UI theme object
 * @param level - Elevation level (1-3)
 * @returns Box shadow styles for healthcare cards
 */
export const getHealthcareCardElevation = (theme: Theme, level: 1 | 2 | 3) => {
  const elevations = {
    1: '0 2px 4px rgba(0,0,0,0.08)',
    2: '0 4px 8px rgba(0,0,0,0.12)',
    3: '0 8px 16px rgba(0,0,0,0.16)',
  };

  return {
    boxShadow: elevations[level],
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: theme.spacing(1.5),
  };
};

/**
 * Get responsive typography styles for healthcare data
 * @param theme - Material-UI theme object
 * @param variant - Typography variant
 * @returns Responsive typography styles
 */
export const getResponsiveTypography = (
  theme: Theme,
  variant: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body1' | 'body2'
) => ({
  ...theme.typography[variant],
  [theme.breakpoints.down('md')]: {
    fontSize: `calc(${theme.typography[variant].fontSize} * 0.9)`,
  },
  [theme.breakpoints.down('sm')]: {
    fontSize: `calc(${theme.typography[variant].fontSize} * 0.8)`,
  },
});

/**
 * Healthcare-specific color utilities
 */
export const healthcareColors = {
  // Quality measure colors
  qualityExcellent: healthcareTheme.palette.success.main,
  qualityGood: healthcareTheme.palette.primary.main,
  qualityFair: healthcareTheme.palette.warning.main,
  qualityPoor: healthcareTheme.palette.error.main,

  // Financial performance colors
  savingsPositive: healthcareTheme.palette.success.main,
  savingsNeutral: healthcareTheme.palette.text.secondary,
  savingsNegative: healthcareTheme.palette.error.main,

  // Risk adjustment colors
  riskLow: healthcareTheme.palette.success.light,
  riskMedium: healthcareTheme.palette.warning.light,
  riskHigh: healthcareTheme.palette.error.light,

  // Background colors for data visualization
  backgroundPrimary: healthcareTheme.palette.background.default,
  backgroundSecondary: healthcareTheme.palette.background.paper,
  backgroundAccent: healthcareTheme.palette.primary.light + '10', // 10% opacity
};

/**
 * WCAG 2.1 AA compliant color contrast checker
 * @param foreground - Foreground color (hex)
 * @param background - Background color (hex)
 * @returns Boolean indicating if contrast meets AA standards
 */
export const meetsWCAGContrast = (
  foreground: string,
  background: string
): boolean => {
  // This is a simplified implementation
  // In a production app, you'd use a proper color contrast library
  const getLuminance = (hex: string): number => {
    const rgb = parseInt(hex.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;

    const rgbValues = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });

    if (rgbValues.length !== 3) {
      throw new Error('Invalid RGB values');
    }

    const [rs, gs, bs] = rgbValues as [number, number, number];
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);
  const contrast = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

  return contrast >= 4.5; // WCAG AA standard
};

export default {
  getResponsiveSpacing,
  getHealthcareStatusColor,
  getAccessibleFocusStyles,
  getHealthcareCardElevation,
  getResponsiveTypography,
  healthcareColors,
  meetsWCAGContrast,
};
