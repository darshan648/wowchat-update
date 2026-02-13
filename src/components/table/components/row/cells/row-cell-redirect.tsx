import { Box, Tooltip, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  row: any;
  handleOpenConversation?: (row: any) => void;
  t: (key: string) => string;
};

// ----------------------------------------------------------------------

export function RowCellRedirect({ row, handleOpenConversation, t }: Props) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        minHeight: 40, // Ensure minimum height for proper centering
      }}
    >
      <Tooltip title={t('REDIRECT_INBOX')}>
        <IconButton
          onClick={() => handleOpenConversation?.(row)}
          sx={{
            p: 1,
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              backgroundColor: 'action.hover',
              transform: 'scale(1.1)',
            },
          }}
        >
          <Iconify icon="tabler-message-forward" width={24} height={24} />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
