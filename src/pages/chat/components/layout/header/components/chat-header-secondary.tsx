import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type ChatHeaderSecondaryProps = {
  participants: any;
  selectedProfileType: any;
  t: (key: string, params?: any) => string;
};

export function ChatHeaderSecondary({
  participants,
  selectedProfileType,
  t,
}: ChatHeaderSecondaryProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: { xs: 0.5, sm: 1 },
        flexWrap: { xs: 'wrap', sm: 'nowrap' },
      }}
    >
      <Typography
        noWrap
        component="span"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          maxWidth: { xs: '120px', sm: 'none' },
        }}
      >
        <Iconify
          icon={selectedProfileType?.icon || ''}
          sx={{
            width: { xs: '10px', sm: '12px' },
            height: { xs: '10px', sm: '12px' },
            color: 'var(--palette-text-secondary)',
          }}
        />

        <Typography
          component="span"
          sx={{
            fontSize: { xs: 10, sm: 12 },
            color: 'var(--palette-text-secondary)',
          }}
        >
          {participants?.channel?.channelName}
        </Typography>
      </Typography>
      <Typography
        noWrap
        component="span"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          borderLeft: { xs: 'none', sm: '1px solid' },
          borderColor: 'divider',
          pl: { xs: 0, sm: 0.5 },
        }}
      >
        <Label
          variant="soft"
          sx={{
            height: { xs: '14px', sm: '16px' },
            fontSize: { xs: '0.625rem', sm: '0.75rem' },
            px: { xs: 0.5, sm: 1 },
          }}
          color={participants?.status === 'OPEN' ? 'success' : 'error'}
        >
          {participants?.status === 'OPEN' ? t('OPEN') : t('CLOSE')}
        </Label>
      </Typography>
    </Box>
  );
}
