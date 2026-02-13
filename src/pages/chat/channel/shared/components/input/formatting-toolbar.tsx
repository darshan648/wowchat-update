import { Box, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

interface FormattingToolbarProps {
  onFormat: (formatType: 'bold' | 'italic' | 'strikethrough') => void;
  isVisible: boolean;
  position?: { bottom: number; left: number };
}

export function FormattingToolbar({ onFormat, isVisible, position }: FormattingToolbarProps) {
  if (!isVisible) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        mb: 1,
        position: 'absolute',
        bottom: position?.bottom || 65,
        left: position?.left || 25,
        zIndex: 99999,
      }}
    >
      <IconButton onClick={() => onFormat('bold')} sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}>
        <Iconify icon="carbon:text-bold" />
      </IconButton>
      <IconButton
        onClick={() => onFormat('italic')}
        sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
      >
        <Iconify icon="carbon:text-italic" />
      </IconButton>
      <IconButton
        onClick={() => onFormat('strikethrough')}
        sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
      >
        <Iconify icon="carbon:text-strikethrough" />
      </IconButton>
    </Box>
  );
}
