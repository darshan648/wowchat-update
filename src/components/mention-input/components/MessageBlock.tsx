import type { ResponsiveStyleValue } from '@mui/system';

import { Box, Typography } from '@mui/material';

import { markdownToHtml } from 'src/utils/commonUtils';

import { SafeHTML } from 'src/components/safe-html';

interface IMessageBlock {
  title?: string;
  children: React.ReactNode;
  maxHeight?: ResponsiveStyleValue<number | string>;
  variant?: 'solid' | 'dashed';
}

export const MessageBlock = ({
  title,
  children,
  maxHeight = 'clamp(120px, 22vh, 260px)',
  variant = 'solid',
}: IMessageBlock) => {
  const html = typeof children === 'string' ? markdownToHtml(children) : '';

  return (
    <Box
      sx={{
        my: 2,
        borderRadius: 1,
        bgcolor: variant === 'solid' ? 'background.default' : 'background.paper',
        border: variant === 'solid' ? '1px solid' : '1px dashed',
        borderColor: 'divider',
        overflow: 'hidden',
        minWidth: 0,
      }}
    >
      {title && (
        <Typography
          variant="caption"
          sx={{
            p: 1.5,
            pb: 1,
            display: 'block',
            color: 'text.secondary',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            bgcolor: variant === 'solid' ? 'background.default' : 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          {title}
        </Typography>
      )}

      <Box
        sx={{
          p: 1.5,
          pt: title ? 1 : 1.5,
          maxHeight,
          overflow: 'auto',
          minHeight: 0,
          minWidth: 0,
        }}
      >
        <Box
          sx={{
            fontSize: '0.875rem',
            lineHeight: 1.6,
            color: 'text.primary',
            wordBreak: 'break-word',
            overflowWrap: 'anywhere',
            minWidth: 0,

            '& img': { maxWidth: '100%', height: 'auto' },
            '& pre': { maxWidth: '100%', overflow: 'auto' },
            '& code': { maxWidth: '100%', wordBreak: 'break-word' },
            '& table': { maxWidth: '100%', display: 'block', overflow: 'auto' },

            '& p, & li, & span': {
              whiteSpace: 'pre-wrap',
            },
          }}
        >
          {typeof children === 'string' ? <SafeHTML html={html} /> : children}
        </Box>
      </Box>
    </Box>
  );
};
