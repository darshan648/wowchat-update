import { Box, Divider, Typography } from '@mui/material';

import { getContrastYIQ } from 'src/pages/chat/components/shared/misc/chat-label';

import { Label } from 'src/components/label';

export function ContactLabels({ labels, t }: { labels: any[]; t: (key: string) => string }) {
  return (
    <>
      <Divider />
      <Box>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', fontWeight: 500, display: 'block', mb: 1 }}
        >
          {t('LABELS')}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {labels.map((label, idx) => (
            <Label
              key={idx}
              variant="soft"
              sx={{
                backgroundColor: label?.labelColor,
                color: getContrastYIQ(label?.labelColor),
                fontSize: '0.75rem',
                py: 0.5,
              }}
            >
              {label.labelName}
            </Label>
          ))}
        </Box>
      </Box>
    </>
  );
}
