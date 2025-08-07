import { createTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

import { DESIGN_TOKENS } from './tokens';
import { healthcarePalette } from './palette';
import { healthcareTypography } from './typography';
import { createComponentOverrides } from './components';

/**
 * Create the healthcare-focused theme
 * Combines all theme modules into a cohesive Material-UI theme
 */
export const healthcareTheme: Theme = createTheme({
  palette: healthcarePalette,
  typography: healthcareTypography,

  breakpoints: {
    values: DESIGN_TOKENS.breakpoints,
  },

  components: createComponentOverrides(),

  spacing: 8, // 8px base unit

  shape: {
    borderRadius: DESIGN_TOKENS.spacing.borderRadius,
  },

  zIndex: DESIGN_TOKENS.zIndex,
});

export default healthcareTheme;
