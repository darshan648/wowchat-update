import type { Theme, Components } from '@mui/material/styles';

import { varAlpha } from 'minimal-shared/utils';

// ----------------------------------------------------------------------

const MuiAppBar: Components<Theme>['MuiAppBar'] = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { color: 'transparent' },

  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      boxShadow: 'none',
      backgroundColor: varAlpha(theme.vars.palette.background.paperChannel, 0.85),
      backdropFilter: 'blur(8px)',
      borderBottom: `1px solid ${theme.vars.palette.divider}`,
      ...theme.applyStyles('dark', {
        backgroundColor: varAlpha(theme.vars.palette.background.paperChannel, 0.9),
      }),
    }),
  },
};

// ----------------------------------------------------------------------

export const appBar = { MuiAppBar };
