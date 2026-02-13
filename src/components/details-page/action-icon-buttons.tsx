import React from 'react';

import { Box, alpha, Tooltip, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

export function ActionIconButtons(props: {
  actions: Array<{
    key: string;
    label: string;
    icon: string;
    visible: boolean;
    onClick?: () => void;
  }>;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
      {props.actions
        .filter((a) => a.visible)
        .map((a) => (
          <Tooltip key={a.key} title={a.label} arrow placement="top">
            <IconButton
              size="medium"
              onClick={a.onClick}
              sx={(theme) => ({
                width: 36,
                height: 36,
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                color: theme.palette.common.white,
                transition: 'all 0.3s ease',
                '&:hover:not(:disabled)': {
                  transform: 'translateY(-3px)',
                  background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                },
                '&:disabled': {
                  background: alpha(theme.palette.text.disabled, 0.2),
                  color: alpha(theme.palette.text.disabled, 0.5),
                },
              })}
            >
              <Iconify icon={a.icon} width={20} />
            </IconButton>
          </Tooltip>
        ))}
    </Box>
  );
}
