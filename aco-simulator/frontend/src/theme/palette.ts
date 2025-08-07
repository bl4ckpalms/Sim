import { DESIGN_TOKENS } from './tokens';

/**
 * Healthcare-focused color palette
 * Defines the color scheme for the ACO simulator application
 */
export const healthcarePalette = {
  primary: {
    main: DESIGN_TOKENS.colors.healthcareBlue,
    light: '#42a5f5',
    dark: '#1565c0',
    contrastText: DESIGN_TOKENS.colors.white,
  },
  secondary: {
    main: DESIGN_TOKENS.colors.healthcareGreen,
    light: '#81c784',
    dark: '#388e3c',
    contrastText: DESIGN_TOKENS.colors.white,
  },
  error: {
    main: DESIGN_TOKENS.colors.medicalRed,
    light: '#ef5350',
    dark: '#d32f2f',
    contrastText: DESIGN_TOKENS.colors.white,
  },
  warning: {
    main: DESIGN_TOKENS.colors.medicalOrange,
    light: '#ffb74d',
    dark: '#f57c00',
    contrastText: DESIGN_TOKENS.colors.black,
  },
  info: {
    main: DESIGN_TOKENS.colors.informationBlue,
    light: '#64b5f6',
    dark: DESIGN_TOKENS.colors.healthcareBlue,
    contrastText: DESIGN_TOKENS.colors.white,
  },
  success: {
    main: DESIGN_TOKENS.colors.healthcareGreen,
    light: '#81c784',
    dark: '#388e3c',
    contrastText: DESIGN_TOKENS.colors.white,
  },
  background: {
    default: DESIGN_TOKENS.colors.white,
    paper: DESIGN_TOKENS.colors.backgroundPaper,
  },
  text: {
    primary: DESIGN_TOKENS.colors.grayDark,
    secondary: DESIGN_TOKENS.colors.grayMedium,
    disabled: DESIGN_TOKENS.colors.grayLight,
  },
  divider: DESIGN_TOKENS.colors.grayDivider,
} as const;
