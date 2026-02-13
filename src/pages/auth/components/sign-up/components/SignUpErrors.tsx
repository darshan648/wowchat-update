import { Box, Alert, Typography } from '@mui/material';

import type { SignUpErrorsProps } from '../types';

/**
 * Display form validation errors
 */
export function SignUpErrors({ formErrors }: SignUpErrorsProps) {
  if (formErrors.length === 0) return null;

  return (
    <Alert severity="error" sx={{ mb: 2 }}>
      <Box>
        {formErrors.map((error, index) => (
          <Typography key={index} variant="body2" sx={{ mb: 0.5 }}>
            • {error}
          </Typography>
        ))}
      </Box>
    </Alert>
  );
}
