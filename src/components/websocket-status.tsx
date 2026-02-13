import React from 'react';

import { Chip, Tooltip } from '@mui/material';

import { useWebSocket } from 'src/contexts/websocket-context';

import { Iconify } from 'src/components/iconify';

export const WebSocketStatus: React.FC = () => {
  const { status } = useWebSocket();

  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          color: 'success' as const,
          icon: 'mdi:check-circle',
          label: 'Connected',
          tooltip: 'Real-time connection active',
        };
      case 'connecting':
        return {
          color: 'warning' as const,
          icon: 'mdi:loading',
          label: 'Connecting',
          tooltip: 'Establishing connection...',
        };
      case 'disconnected':
        return {
          color: 'error' as const,
          icon: 'mdi:close-circle',
          label: 'Disconnected',
          tooltip: 'Connection lost. Attempting to reconnect...',
        };
      case 'error':
        return {
          color: 'error' as const,
          icon: 'mdi:alert-circle',
          label: 'Error',
          tooltip: 'Connection error occurred',
        };
      default:
        return {
          color: 'default' as const,
          icon: 'mdi:help-circle',
          label: 'Unknown',
          tooltip: 'Unknown connection status',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <Tooltip title={config.tooltip}>
      <Chip
        size="small"
        color={config.color}
        label={config.label}
        icon={<Iconify icon={config.icon} width={16} />}
        sx={{
          height: 24,
          fontSize: '0.75rem',
          '& .MuiChip-icon': {
            marginLeft: '4px',
          },
        }}
      />
    </Tooltip>
  );
};
