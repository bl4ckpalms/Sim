/**
 * Design tokens for the healthcare ACO simulator
 * Centralized constants for colors, spacing, shadows, and other design values
 */

export const DESIGN_TOKENS = {
  colors: {
    // Primary healthcare colors
    healthcareBlue: '#1976d2',
    healthcareGreen: '#4caf50',
    medicalRed: '#f44336',
    medicalOrange: '#ff9800',
    informationBlue: '#2196f3',

    // Neutral colors
    white: '#ffffff',
    black: '#000000',
    grayDark: '#212121',
    grayMedium: '#757575',
    grayLight: '#bdbdbd',
    grayDivider: '#e0e0e0',
    backgroundPaper: '#fafafa',
  },

  spacing: {
    touchTarget: 44, // WCAG 2.1 AA minimum touch target size
    borderRadius: 8,
    borderRadiusLarge: 12,
    borderRadiusChip: 16,
    padding: 16,
    tabHeight: 48,
  },

  shadows: {
    light: '0 2px 4px rgba(0,0,0,0.08)',
    medium: '0 4px 8px rgba(0,0,0,0.12)',
    heavy: '0 8px 16px rgba(0,0,0,0.16)',
    button: '0 2px 4px rgba(0,0,0,0.1)',
    buttonHover: '0 4px 8px rgba(0,0,0,0.15)',
  },

  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),
  },

  breakpoints: {
    xs: 0, // Mobile (not primary target)
    sm: 600, // Small tablet
    md: 960, // Large tablet
    lg: 1280, // Desktop
    xl: 1920, // Large desktop
  },

  zIndex: {
    mobileStepper: 1000,
    fab: 1050,
    speedDial: 1050,
    appBar: 1100,
    drawer: 1200,
    modal: 1300,
    snackbar: 1400,
    tooltip: 1500,
  },
} as const;

export type DesignTokens = typeof DESIGN_TOKENS;
