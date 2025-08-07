import type { TypographyOptions } from '@mui/material/styles/createTypography';
import { DESIGN_TOKENS } from './tokens';
import { healthcarePalette } from './palette';

/**
 * Typography variant factory function
 * Creates consistent typography variants with proper typing
 */
const createTypographyVariant = (
  fontSize: string,
  fontWeight: number,
  lineHeight: number,
  letterSpacing: string,
  color: string = healthcarePalette.text.primary
) => ({
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  color,
});

/**
 * Healthcare-appropriate typography system
 * Optimized for readability and accessibility in healthcare applications
 */
export const healthcareTypography: TypographyOptions = {
  fontFamily: DESIGN_TOKENS.typography.fontFamily,

  // Heading variants
  h1: createTypographyVariant('2.5rem', 600, 1.2, '-0.01562em'),
  h2: createTypographyVariant('2rem', 600, 1.3, '-0.00833em'),
  h3: createTypographyVariant('1.75rem', 500, 1.4, '0em'),
  h4: createTypographyVariant('1.5rem', 500, 1.4, '0.00735em'),
  h5: createTypographyVariant('1.25rem', 500, 1.5, '0em'),
  h6: createTypographyVariant('1.125rem', 500, 1.5, '0.0075em'),

  // Body text variants
  body1: createTypographyVariant('1rem', 400, 1.6, '0.00938em'),
  body2: createTypographyVariant(
    '0.875rem',
    400,
    1.5,
    '0.01071em',
    healthcarePalette.text.secondary
  ),

  // Interactive text variants
  button: {
    ...createTypographyVariant('0.875rem', 500, 1.75, '0.02857em'),
    textTransform: 'uppercase' as const,
  },

  // Utility text variants
  caption: createTypographyVariant(
    '0.75rem',
    400,
    1.66,
    '0.03333em',
    healthcarePalette.text.secondary
  ),

  overline: {
    ...createTypographyVariant(
      '0.75rem',
      400,
      2.66,
      '0.08333em',
      healthcarePalette.text.secondary
    ),
    textTransform: 'uppercase' as const,
  },
};
