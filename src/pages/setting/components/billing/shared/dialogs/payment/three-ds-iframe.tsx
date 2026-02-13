import { useEffect, type RefObject } from 'react';

import { Box, Stack, Button, Typography, LinearProgress } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

/**
 * Props for ThreeDSIframe component
 */
interface ThreeDSIframeProps {
  url: string;
  iframeRef: RefObject<HTMLIFrameElement>;
  onMessage: (event: MessageEvent) => void;
  onCancel: () => void;
}

/**
 * 3D Secure authentication iframe component.
 * Displays bank's 3DS challenge in an iframe and handles completion.
 *
 * @example
 * ```typescript
 * <ThreeDSIframe
 *   url={threeDSUrl}
 *   iframeRef={iframeRef}
 *   onMessage={handleIframeMessage}
 *   onCancel={handleRetry}
 * />
 * ```
 */
export function ThreeDSIframe({ url, iframeRef, onMessage, onCancel }: ThreeDSIframeProps) {
  const { t } = useTranslate('translation');

  // Listen for iframe messages
  useEffect(() => {
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onMessage]);

  return (
    <Box>
      {/* Header */}
      <Stack spacing={2} sx={{ mb: 3 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Iconify icon="solar:shield-check-bold" width={24} color="primary.main" />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {t('3DS_AUTHENTICATION')}
          </Typography>
        </Stack>

        <Typography variant="body2" color="text.secondary">
          {t('3DS_AUTHENTICATION_DESC')}
        </Typography>

        <LinearProgress sx={{ borderRadius: 1 }} />
      </Stack>

      {/* Iframe */}
      <Box
        sx={{
          width: '100%',
          height: 500,
          borderRadius: 2,
          overflow: 'hidden',
          border: (theme) => `1px solid ${theme.palette.divider}`,
          bgcolor: 'background.neutral',
        }}
      >
        <iframe
          ref={iframeRef}
          src={url}
          title="3D Secure Authentication"
          width="100%"
          height="100%"
          style={{ border: 'none' }}
          sandbox="allow-same-origin allow-scripts allow-forms allow-top-navigation"
        />
      </Box>

      {/* Cancel Button */}
      <Stack direction="row" justifyContent="center" sx={{ mt: 3 }}>
        <Button
          variant="outlined"
          color="error"
          onClick={onCancel}
          startIcon={<Iconify icon="solar:close-circle-bold" />}
        >
          {t('CANCEL_AUTHENTICATION')}
        </Button>
      </Stack>

      {/* Help Text */}
      <Box
        sx={{
          mt: 3,
          p: 2,
          borderRadius: 2,
          bgcolor: 'info.lighter',
          border: (theme) => `1px solid ${theme.palette.info.light}`,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <Iconify icon="solar:info-circle-bold" width={20} color="info.main" />
          <Typography variant="caption" color="info.darker">
            {t('3DS_HELP_TEXT')}
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
}
