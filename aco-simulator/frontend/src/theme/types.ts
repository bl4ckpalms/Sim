import type { Theme } from '@mui/material/styles';

/**
 * Extended theme interface for healthcare-specific customizations
 */
export interface HealthcareTheme extends Theme {
  // Healthcare-specific palette extensions
  palette: Theme['palette'] & {
    healthcare: {
      qualityExcellent: string;
      qualityGood: string;
      qualityFair: string;
      qualityPoor: string;
      savingsPositive: string;
      savingsNeutral: string;
      savingsNegative: string;
      riskLow: string;
      riskMedium: string;
      riskHigh: string;
    };
  };
}

/**
 * Healthcare status types for consistent color coding
 */
export type HealthcareStatus = 'excellent' | 'good' | 'fair' | 'poor';

/**
 * Financial performance status types
 */
export type FinancialStatus = 'positive' | 'neutral' | 'negative';

/**
 * Risk level types for ACO risk adjustment
 */
export type RiskLevel = 'low' | 'medium' | 'high';

/**
 * Theme configuration options
 */
export interface ThemeConfig {
  mode: 'light' | 'dark';
  primaryColor: string;
  secondaryColor: string;
  fontSize: 'small' | 'medium' | 'large';
  density: 'comfortable' | 'compact';
}

/**
 * Responsive breakpoint values
 */
export interface HealthcareBreakpoints {
  xs: number; // Mobile (not primary target)
  sm: number; // Small tablet
  md: number; // Large tablet
  lg: number; // Desktop
  xl: number; // Large desktop
}

/**
 * Typography scale for healthcare applications
 */
export interface HealthcareTypography {
  fontFamily: string;
  fontSize: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    xxl: string;
  };
  fontWeight: {
    light: number;
    regular: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  lineHeight: {
    tight: number;
    normal: number;
    relaxed: number;
  };
  letterSpacing: {
    tight: string;
    normal: string;
    wide: string;
  };
}

/**
 * Spacing scale for consistent layout
 */
export interface HealthcareSpacing {
  xs: number; // 4px
  sm: number; // 8px
  md: number; // 16px
  lg: number; // 24px
  xl: number; // 32px
  xxl: number; // 48px
}

/**
 * Shadow system for depth and hierarchy
 */
export interface HealthcareShadows {
  none: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
}

/**
 * Border radius system
 */
export interface HealthcareBorderRadius {
  none: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: string;
}

/**
 * Z-index scale for proper layering
 */
export interface HealthcareZIndex {
  hide: number;
  auto: string;
  base: number;
  docked: number;
  dropdown: number;
  sticky: number;
  banner: number;
  overlay: number;
  modal: number;
  popover: number;
  skipLink: number;
  toast: number;
  tooltip: number;
}

export type { HealthcareTheme as default };
