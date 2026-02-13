import type { TemplateCardProps } from 'src/pages/setting/utils/linetemplate.type';

import { alpha, Box } from '@mui/material';

export function TemplateCard({ layout, isSelected, onClick }: TemplateCardProps) {
  return (
    <Box
      sx={{
        border: (theme) =>
          `2px solid ${isSelected ? theme.palette.primary.main : theme.palette.divider}`,
        borderRadius: '4px',
        background: (theme) =>
          isSelected ? alpha(theme.palette.primary.main, 0.08) : theme.palette.background.paper,
        cursor: 'pointer',
        transition: 'all 0.2s',
        overflow: 'hidden',
        aspectRatio: '1',
      }}
      onClick={onClick}
    >
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          padding: '4px',
          gap: '4px',
        }}
      >
        {layout.boxes.map((box: any, idx: any) => (
          <Box
            key={idx}
            sx={{
              background: (theme) => theme.palette.background.neutral,
              border: (theme) => `1px solid ${theme.palette.divider}`,
              borderRadius: '2px',
              flex: box.flex,
            }}
          />
        ))}
      </Box>
    </Box>
  );
}
