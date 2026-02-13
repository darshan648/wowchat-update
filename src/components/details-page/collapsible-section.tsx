import React from 'react';

import { Box, Stack, Collapse } from '@mui/material';

import { CollapsibleSectionHeader } from 'src/components/singlefieldedit/collapsibleSectionHeader';

type Props = {
  title: string;
  icon: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
};

export function CollapsibleSection({ title, icon, expanded, onToggle, children }: Props) {
  return (
    <Box>
      <CollapsibleSectionHeader title={title} icon={icon} expanded={expanded} onToggle={onToggle} />

      <Collapse in={expanded}>
        <Stack spacing={2} sx={{ mt: 2 }}>
          {children}
        </Stack>
      </Collapse>
    </Box>
  );
}
