import type { Theme, SxProps } from '@mui/material/styles';

export const getCommonInputStyles = (theme: Theme, isEditing: boolean): SxProps<Theme> => ({
  '& .MuiOutlinedInput-root': {
    border: 'none !important',
    boxShadow: 'none !important',
    transition: theme.transitions.create(['background-color', 'box-shadow', 'border-color'], {
      duration: theme.transitions.duration.shorter,
    }),
    backgroundColor: isEditing
      ? theme.palette.mode === 'light'
        ? 'common.white'
        : 'rgba(255, 255, 255, 0.04)'
      : 'transparent',
    '& fieldset': { border: 'none !important' },
    '&:hover fieldset': { border: 'none !important' },
    '&.Mui-focused fieldset': { border: 'none !important' },
    ...(isEditing &&
      {
        // Input-specific editing styles if any
      }),
  },
  '& .MuiInputBase-input': {
    padding: '4px 8px',
    fontSize: '0.925rem',
    fontWeight: theme.typography.fontWeightMedium,
  },
});
