import type { Theme } from '@mui/material/styles';

// ----------------------------------------------------------------------

type ReturnType = {
  fieldSx: object;
  selectSx: object;
};

export function useStepStyles(theme: Theme): ReturnType {
  const fieldSx = {
    borderRadius: 2,
    border: `1px solid ${theme.palette.divider}20`,
    background: `${theme.palette.background.paper}e6`,
    transition: 'all 0.3s ease',
    '&:hover': {
      borderColor: `${theme.palette.primary.main}66`,
      background: theme.palette.background.paper,
    },
    '&.Mui-focused': {
      borderColor: theme.palette.primary.main,
      boxShadow: `0 0 0 3px ${theme.palette.primary.main}1a`,
      background: theme.palette.background.paper,
    },
  };

  const selectSx = {
    '& .MuiOutlinedInput-root': {
      ...fieldSx,
    },
  };

  return { fieldSx, selectSx };
}
