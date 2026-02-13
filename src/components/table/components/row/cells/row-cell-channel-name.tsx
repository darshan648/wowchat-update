import { Box, Stack, Typography } from '@mui/material';

import { profileType } from 'src/pages/chat/utils/get-nav-item';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  value: string;
  row: any;
  isSelectRecordDialog?: boolean;
  isSupportReport?: boolean;
};

// ----------------------------------------------------------------------

export function RowCellChannelName({ value, row, isSelectRecordDialog, isSupportReport }: Props) {
  const selectedProfileType = profileType.find(
    (profile) => 'channelType' in row && profile.type === row.channelType
  );

  return (
    <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
      <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
        <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
          <Box sx={{ gap: 1, display: 'flex', alignItems: 'center' }}>
            <Iconify
              icon={selectedProfileType?.icon || ''}
              sx={{
                width: 25,
                height: 25,
                mr: 1,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  transform: 'scale(1.2)',
                },
              }}
            />
          </Box>
        </Stack>
      </Box>
      <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
        <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
          <Box sx={{ gap: 1, display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2"> {value}</Typography>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
