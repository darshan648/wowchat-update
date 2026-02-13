import { Box, useTheme, Typography, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

interface QuotedMessageProps {
  message: any;
  onCancel: () => void;
}

export function QuotedMessage({ message, onCancel }: QuotedMessageProps) {
  const theme = useTheme();

  if (!message) return null;

  return (
    <Box sx={{ borderRadius: 1, mt: 1, p: 1, position: 'relative', zIndex: '100000' }}>
      <Box
        sx={{
          borderLeft: `3px solid ${theme.palette.primary.main}`,
          pl: 1,
          bgcolor: theme.palette.action.hover,
          borderRadius: 1,
          maxHeight: 120,
          overflow: 'hidden',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          <Typography variant="caption" color="primary" fontWeight="bold">
            Replying to
          </Typography>
          <Typography
            variant="body2"
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {message.text || message.caption || 'Media message'}
          </Typography>
        </Box>
        <Box sx={{ p: 1 }}>
          <IconButton
            size="small"
            onClick={onCancel}
            sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
          >
            <Iconify icon="mingcute:close-line" width={14} />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
}
