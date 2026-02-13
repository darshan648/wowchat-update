import type { LabelColor } from 'src/components/label/types';

import React from 'react';

import { Stack } from '@mui/material';

import { Label } from 'src/components/label';

type Props = {
  status?: string;
  priority?: string;
  statusColors: Record<string, LabelColor>;
  priorityColors: Record<string, LabelColor>;
  t: (key: string) => string;
};

export function StatusPriorityChips({ status, priority, statusColors, priorityColors, t }: Props) {
  return (
    <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
      {status && (
        <Label color={statusColors[status.toLowerCase()] || 'default'}>
          {t(status.toUpperCase().replace(/ /g, '_'))}
        </Label>
      )}

      {priority && (
        <Label color={priorityColors[priority.toLowerCase()] || 'default'}>
          {t(priority.toUpperCase().replace(/ /g, '_'))}
        </Label>
      )}
    </Stack>
  );
}
