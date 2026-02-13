import type { ButtonProps } from '@mui/material/Button';

import { varAlpha } from 'minimal-shared/utils';

import { buttonClasses } from '@mui/material/Button';
import {
  type Theme,
  type CSSObject,
  type Components,
  type ComponentsVariants,
  alpha,
} from '@mui/material/styles';
// import { loadingButtonClasses } from '@mui/lab/LoadingButton';

// ----------------------------------------------------------------------

/**
 * TypeScript (type definition and extension)
 * @to {@link file://./../../extend-theme-types.d.ts}
 */

export type ButtonExtendVariant = {
  soft: true;
};

// ----------------------------------------------------------------------

const COLORS = ['primary', 'secondary', 'info', 'success', 'warning', 'error'] as const;

type PaletteColor = (typeof COLORS)[number];

// ----------------------------------------------------------------------

function styleColors(ownerState: ButtonProps, styles: (val: PaletteColor) => CSSObject) {
  const outputStyle = COLORS.reduce((acc, color) => {
    if (!ownerState.disabled && ownerState.color === color) {
      acc = styles(color);
    }
    return acc;
  }, {});

  return outputStyle;
}

// ----------------------------------------------------------------------

const MuiButtonBase: Components<Theme>['MuiButtonBase'] = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { root: ({ theme }) => ({ fontFamily: theme.typography.fontFamily }) },
};

// ----------------------------------------------------------------------

const softVariant: Record<string, ComponentsVariants<Theme>['MuiButton']> = {
  colors: COLORS.map((color) => ({
    props: ({ ownerState }) =>
      !ownerState.disabled && ownerState.variant === 'soft' && ownerState.color === color,
    style: ({ theme }) => ({
      color: theme.vars.palette[color].dark,
      backgroundColor: varAlpha(theme.vars.palette[color].mainChannel, 0.16),
      '&:hover': { backgroundColor: varAlpha(theme.vars.palette[color].mainChannel, 0.32) },
      ...theme.applyStyles('dark', {
        color: theme.vars.palette[color].light,
      }),
    }),
  })),
  base: [
    {
      props: ({ ownerState }) => ownerState.variant === 'soft',
      style: ({ theme }) => ({
        backgroundColor: varAlpha(theme.vars.palette.grey['500Channel'], 0.08),
        '&:hover': { backgroundColor: varAlpha(theme.vars.palette.grey['500Channel'], 0.24) },
        [`&.${buttonClasses.disabled}`]: {
          backgroundColor: theme.vars.palette.action.disabledBackground,
        },
        // [`& .${loadingButtonClasses.loadingIndicatorStart}`]: { left: 14 },
        // [`& .${loadingButtonClasses.loadingIndicatorEnd}`]: { right: 14 },
        // [`&.${buttonClasses.sizeSmall}`]: {
        //   [`& .${loadingButtonClasses.loadingIndicatorStart}`]: { left: 10 },
        //   [`& .${loadingButtonClasses.loadingIndicatorEnd}`]: { right: 10 },
        // },
      }),
    },
  ],
};

const MuiButton: Components<Theme>['MuiButton'] = {
  defaultProps: { disableElevation: true, color: 'primary' },
  styleOverrides: {
    root: ({ theme, ownerState }) => ({
      borderRadius: 20,
      fontWeight: 'unset',
      fontSize: '1rem',
      textTransform: 'none',
      background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
      // boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.3)}`,
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden',
      color: theme.palette.common.white,

      // Hover effect
      '&:hover:not(:disabled)': {
        transform: 'translateY(-2px)',
        // boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.4)}`,
        background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
      },

      // Disabled state
      '&:disabled': {
        background: alpha(theme.palette.text.disabled, 0.2),
        color: alpha(theme.palette.text.disabled, 0.5),
        transform: 'none',
        boxShadow: 'none',
      },

      // Size overrides (optional)
      ...(ownerState.size === 'small' && { height: 30, padding: '0 8px' }),
      ...(ownerState.size === 'large' && { height: 48, padding: '0 16px' }),
    }),
  },
};

// ----------------------------------------------------------------------

export const button = { MuiButtonBase, MuiButton };
