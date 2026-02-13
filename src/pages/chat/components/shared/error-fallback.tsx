import { Box, Stack, Button, Typography } from '@mui/material';

import { Iconify } from 'src/components/iconify';

interface ErrorFallbackProps {
  error?: Error;
  onReset?: () => void;
  message?: string;
}

export function ErrorFallback({ error, onReset, message }: ErrorFallbackProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 400,
        p: 3,
      }}
    >
      <Stack spacing={3} alignItems="center" maxWidth={400}>
        <Iconify icon="solar:danger-triangle-bold" width={64} sx={{ color: 'error.main' }} />

        <Typography variant="h5" textAlign="center">
          {message || 'Something went wrong'}
        </Typography>

        <Typography variant="body2" color="text.secondary" textAlign="center">
          We encountered an unexpected error. Please try again or contact support if the problem
          persists.
        </Typography>

        {error && process.env.NODE_ENV === 'development' && (
          <Box
            sx={{
              p: 2,
              bgcolor: 'background.neutral',
              borderRadius: 1,
              width: '100%',
              overflow: 'auto',
            }}
          >
            <Typography variant="caption" component="pre" sx={{ fontSize: 11 }}>
              {error.message}
            </Typography>
          </Box>
        )}

        <Stack direction="row" spacing={2}>
          {onReset && (
            <Button
              variant="contained"
              onClick={onReset}
              startIcon={<Iconify icon="solar:restart-bold" />}
            >
              Try Again
            </Button>
          )}

          <Button
            variant="outlined"
            onClick={() => window.location.reload()}
            startIcon={<Iconify icon="solar:refresh-bold" />}
          >
            Reload Page
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
