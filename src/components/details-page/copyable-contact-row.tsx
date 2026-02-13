import React from 'react';

import { Stack, Typography } from '@mui/material';

import { Iconify } from 'src/components/iconify';

export function CopyableContactRow(props: { icon: string; value: string; onCopy: () => void }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1}
      sx={{
        p: 1,
        borderRadius: 2,
        backgroundColor: 'background.default',
        cursor: 'pointer',
        '&:hover': { backgroundColor: 'action.hover' },
      }}
      onClick={props.onCopy}
    >
      <Iconify icon={props.icon} width={20} color="primary.main" />
      <Typography variant="body2" sx={{ flex: 1, wordBreak: 'break-all' }}>
        {props.value}
      </Typography>
      <Iconify icon="mdi:content-copy" width={16} color="text.disabled" />
    </Stack>
  );
}
