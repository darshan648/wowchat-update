import { Box, Stack, Typography, CircularProgress } from '@mui/material';

import { useTranslate } from 'src/locales';

/**
 * Props for PaymentProcessing component
 */
interface PaymentProcessingProps {
  message?: string;
}

/**
 * Payment processing state component.
 * Displays loading indicator and processing message.
 *
 * @example
 * ```typescript
 * <PaymentProcessing message="Processing your payment..." />
 * ```
 */
export function PaymentProcessing({ message }: PaymentProcessingProps) {
  const { t } = useTranslate('translation');

  return (
    <Box sx={{ textAlign: 'center', py: 6 }}>
      <Stack spacing={3} alignItems="center">
        <CircularProgress size={60} thickness={4} />

        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            {message || t('PROCESSING_PAYMENT')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('PLEASE_WAIT')}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}
