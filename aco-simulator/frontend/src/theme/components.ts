import type { Components, Theme } from '@mui/material/styles';
import { DESIGN_TOKENS } from './tokens';
import { healthcarePalette } from './palette';

/**
 * Component-specific customizations for accessibility and healthcare UX
 * Ensures consistent styling across all Material-UI components
 */
export const createComponentOverrides = (): Components<Theme> => ({
  // Button customizations for accessibility
  MuiButton: {
    styleOverrides: {
      root: {
        minHeight: DESIGN_TOKENS.spacing.touchTarget,
        borderRadius: DESIGN_TOKENS.spacing.borderRadius,
        textTransform: 'none',
        fontWeight: 500,
        '&:focus-visible': {
          outline: `2px solid ${healthcarePalette.primary.main}`,
          outlineOffset: 2,
        },
      },
      contained: {
        boxShadow: DESIGN_TOKENS.shadows.button,
        '&:hover': {
          boxShadow: DESIGN_TOKENS.shadows.buttonHover,
        },
      },
    },
  },

  // Card customizations for healthcare data display
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: DESIGN_TOKENS.spacing.borderRadiusLarge,
        boxShadow: DESIGN_TOKENS.shadows.light,
        border: `1px solid ${healthcarePalette.divider}`,
        '&:hover': {
          boxShadow: DESIGN_TOKENS.shadows.medium,
        },
      },
    },
  },

  // Input field customizations for accessibility
  MuiTextField: {
    styleOverrides: {
      root: {
        '& .MuiOutlinedInput-root': {
          borderRadius: DESIGN_TOKENS.spacing.borderRadius,
          '&:focus-within': {
            outline: `2px solid ${healthcarePalette.primary.main}`,
            outlineOffset: 2,
          },
        },
        '& .MuiInputLabel-root': {
          fontWeight: 500,
        },
      },
    },
  },

  // Table customizations for healthcare data
  MuiTableCell: {
    styleOverrides: {
      root: {
        borderBottom: `1px solid ${healthcarePalette.divider}`,
        padding: DESIGN_TOKENS.spacing.padding,
      },
      head: {
        backgroundColor: healthcarePalette.background.paper,
        fontWeight: 600,
        color: healthcarePalette.text.primary,
      },
    },
  },

  // Chip customizations for status indicators
  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: DESIGN_TOKENS.spacing.borderRadiusChip,
        fontWeight: 500,
      },
    },
  },

  // Paper customizations for consistent elevation
  MuiPaper: {
    styleOverrides: {
      root: {
        borderRadius: DESIGN_TOKENS.spacing.borderRadiusLarge,
      },
      elevation1: {
        boxShadow: DESIGN_TOKENS.shadows.light,
      },
      elevation2: {
        boxShadow: DESIGN_TOKENS.shadows.medium,
      },
      elevation3: {
        boxShadow: DESIGN_TOKENS.shadows.heavy,
      },
    },
  },

  // AppBar customizations for navigation
  MuiAppBar: {
    styleOverrides: {
      root: {
        backgroundColor: healthcarePalette.background.paper,
        color: healthcarePalette.text.primary,
        boxShadow: DESIGN_TOKENS.shadows.light,
        borderBottom: `1px solid ${healthcarePalette.divider}`,
      },
    },
  },

  // Tab customizations for navigation
  MuiTab: {
    styleOverrides: {
      root: {
        textTransform: 'none',
        fontWeight: 500,
        minHeight: DESIGN_TOKENS.spacing.tabHeight,
        '&:focus-visible': {
          outline: `2px solid ${healthcarePalette.primary.main}`,
          outlineOffset: 2,
        },
      },
    },
  },
});
