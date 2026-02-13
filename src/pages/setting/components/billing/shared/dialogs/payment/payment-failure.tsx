import { m } from 'framer-motion';

import { Box, Stack, Button, Avatar, Typography, Alert } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

/**
 * Props for PaymentFailure component
 */
interface PaymentFailureProps {
  errorMessage: string;
  transactionId?: string;
  onRetry: () => void;
  onClose: () => void;
}

/**
 * Payment failure state component.
 * Displays error message, transaction ID (if available), and retry/close actions.
 *
 * @example
 * ```typescript
 * <PaymentFailure
 *   errorMessage="Card declined"
 *   transactionId="txn_123456"
 *   onRetry={handleRetry}
 *   onClose={handleClose}
 * />
 * ```
 */
export function PaymentFailure({
  errorMessage,
  transactionId,
  onRetry,
  onClose,
}: PaymentFailureProps) {
  const { t } = useTranslate('translation');

  return (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Stack spacing={3} alignItems="center">
        {/* Error Animation */}
        <m.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        >
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: 'error.main',
            }}
          >
            <Iconify icon="solar:close-circle-bold" width={48} color="common.white" />
          </Avatar>
        </m.div>

        {/* Error Message */}
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {t('PAYMENT_FAILED')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('PAYMENT_FAILED_DESC')}
          </Typography>
        </Box>

        {/* Error Details */}
        <Alert severity="error" sx={{ width: '100%' }}>
          <Typography variant="body2">{errorMessage}</Typography>
        </Alert>

        {/* Transaction ID (if available) */}
        {transactionId && (
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: 'background.neutral',
              border: (theme) => `1px solid ${theme.palette.divider}`,
              width: '100%',
            }}
          >
            <Typography variant="caption" color="text.secondary" display="block">
              {t('TRANSACTION_ID')}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontFamily: 'monospace',
                fontWeight: 600,
              }}
            >
              {transactionId}
            </Typography>
          </Box>
        )}

        {/* Help Text */}
        <Box
          sx={{
            p: 2,
            borderRadius: 2,
            bgcolor: 'warning.lighter',
            border: (theme) => `1px solid ${theme.palette.warning.light}`,
            width: '100%',
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Iconify icon="solar:info-circle-bold" width={20} color="warning.main" />
            <Typography variant="caption" color="warning.darker">
              {t('PAYMENT_FAILED_HELP')}
            </Typography>
          </Stack>
        </Box>

        {/* Action Buttons */}
        <Stack direction="row" spacing={2} sx={{ width: '100%', mt: 2 }}>
          <Button variant="outlined" size="large" onClick={onClose} fullWidth>
            {t('CLOSE')}
          </Button>
          <Button
            variant="contained"
            size="large"
            onClick={onRetry}
            fullWidth
            startIcon={<Iconify icon="solar:restart-bold" />}
          >
            {t('TRY_AGAIN')}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
