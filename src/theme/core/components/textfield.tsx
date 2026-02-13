import type { Theme, Components } from '@mui/material/styles';

import { alpha } from '@mui/material/styles';
import { inputBaseClasses, filledInputClasses, outlinedInputClasses } from '@mui/material';

// ----------------------------------------------------------------------
// Common Input Style (Shared across all variants)
const commonInputStyle = ({ theme }: { theme: Theme }) => ({
  borderRadius: 8,
  border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
  background: 'transparent',
  transition: 'all 0.3s ease',

  // Hover
  '&:hover': {
    borderColor: alpha(theme.palette.primary.main, 0.4),
    background: 'transparent',
  },

  // Focused (non-error)
  '&.Mui-focused': {
    // borderColor: theme.palette.primary.main,
    boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
    background: 'transparent',
    border: 'none',
  },

  // Error state
  '&.Mui-error': {
    borderColor: theme.palette.error.main,
    background: 'transparent',
    '&:hover': {
      borderColor: theme.palette.error.main,
      background: 'transparent',
    },
    '&.Mui-focused': {
      borderColor: theme.palette.error.main,
      boxShadow: `0 0 0 3px ${alpha(theme.palette.error.main, 0.1)}`,
      background: 'transparent',
    },
  },

  // Disabled
  [`&.${inputBaseClasses.disabled}`]: {
    background: 'transparent',
    borderColor: alpha(theme.palette.action.disabledBackground, 0.4),
    '& svg': { color: theme.palette.text.disabled },
  },
});

// ----------------------------------------------------------------------
// Outlined Inputs
const MuiOutlinedInput: Components<Theme>['MuiOutlinedInput'] = {
  styleOverrides: {
    root: ({ theme }) => ({
      ...commonInputStyle({ theme }),
      borderRadius: theme.shape.borderRadius * 2,

      [`& .${outlinedInputClasses.notchedOutline}`]: {
        borderColor: alpha(theme.palette.divider, 0.2),
        transition: 'all 0.3s ease',
      },

      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(theme.palette.primary.main, 0.4),
      },

      [`&.${outlinedInputClasses.focused} .${outlinedInputClasses.notchedOutline}`]: {
        borderColor: theme.palette.primary.main,
        boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
      },

      [`&.${outlinedInputClasses.error} .${outlinedInputClasses.notchedOutline}`]: {
        borderColor: theme.palette.error.main,
      },

      [`&.${outlinedInputClasses.focused}.${outlinedInputClasses.error} .${outlinedInputClasses.notchedOutline}`]:
        {
          borderColor: theme.palette.error.main,
          boxShadow: `0 0 0 3px ${alpha(theme.palette.error.main, 0.1)}`,
        },
    }),
  },
};

// ----------------------------------------------------------------------
// Filled Inputs
const MuiFilledInput: Components<Theme>['MuiFilledInput'] = {
  defaultProps: { disableUnderline: true },
  styleOverrides: {
    root: ({ theme }) => ({
      ...commonInputStyle({ theme }),
      borderRadius: theme.shape.borderRadius,
      background: 'transparent',

      '&:hover': { background: 'transparent' },

      [`&.${filledInputClasses.focused}`]: {
        background: 'transparent',
        boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
      },

      [`&.${filledInputClasses.error}`]: {
        background: 'transparent',
        boxShadow: `0 0 0 3px ${alpha(theme.palette.error.main, 0.1)}`,
      },

      [`&.${filledInputClasses.disabled}`]: {
        background: 'transparent',
      },
    }),
  },
};

// ----------------------------------------------------------------------
// Base Input
const MuiInputBase: Components<Theme>['MuiInputBase'] = {
  styleOverrides: {
    root: ({ theme }) => ({
      ...commonInputStyle({ theme }),
    }),
  },
};

// ----------------------------------------------------------------------
// TextField
const MuiTextField: Components<Theme>['MuiTextField'] = {
  styleOverrides: {
    root: ({ theme }) => ({
      ...commonInputStyle({ theme }),
      borderRadius: theme.shape.borderRadius * 2,

      [`& .${outlinedInputClasses.notchedOutline}`]: {
        borderColor: alpha(theme.palette.divider, 0.2),
        transition: 'all 0.3s ease',
      },

      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(theme.palette.primary.main, 0.4),
      },

      [`&.${outlinedInputClasses.focused} .${outlinedInputClasses.notchedOutline}`]: {
        borderColor: theme.palette.primary.main,
        boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
      },

      [`&.${outlinedInputClasses.error} .${outlinedInputClasses.notchedOutline}`]: {
        borderColor: theme.palette.error.main,
      },

      [`&.${outlinedInputClasses.focused}.${outlinedInputClasses.error} .${outlinedInputClasses.notchedOutline}`]:
        {
          borderColor: theme.palette.error.main,
          boxShadow: `0 0 0 3px ${alpha(theme.palette.error.main, 0.1)}`,
        },
    }),
  },
};

// ----------------------------------------------------------------------
export const textfield = {
  MuiInputBase,
  MuiFilledInput,
  MuiOutlinedInput,
  MuiTextField,
};
