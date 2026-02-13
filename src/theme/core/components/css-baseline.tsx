import type { Theme, Components } from '@mui/material/styles';

import { varAlpha } from 'minimal-shared/utils';

// ----------------------------------------------------------------------

const MuiCssBaseline: Components<Theme>['MuiCssBaseline'] = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    body: ({ theme }: { theme: Theme }) => ({
      backgroundColor: theme.vars.palette.background.paper,
      backgroundImage: `linear-gradient(135deg,
      ${varAlpha(theme.vars.palette.common.whiteChannel, 1)} 0%,
      ${varAlpha(theme.vars.palette.primary.lightChannel, 0.08)} 40%,
      ${varAlpha(theme.vars.palette.primary.mainChannel, 0.06)} 80%,
      ${varAlpha(theme.vars.palette.info.lightChannel, 0.05)} 100%)`,
      borderRadius: theme.shape.borderRadius,
      ...theme.applyStyles('dark', {
        // Dark mode → still keep it soft, not harsh
        backgroundImage: `linear-gradient(135deg,
        ${varAlpha(theme.vars.palette.common.whiteChannel, 0.95)} 0%,
        ${varAlpha(theme.vars.palette.primary.lightChannel, 0.1)} 40%,
        ${varAlpha(theme.vars.palette.primary.mainChannel, 0.08)} 80%,
        ${varAlpha(theme.vars.palette.info.lightChannel, 0.06)} 100%)`,
      }),
    }),

  },
};

// ----------------------------------------------------------------------

export const cssBaseline = { MuiCssBaseline };
