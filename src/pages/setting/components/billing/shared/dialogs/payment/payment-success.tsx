import { m } from 'framer-motion';

import { Box, Stack, Button, Avatar, Typography, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { formatPrice } from '../../../utils/format-price';

/**
 * Props for PaymentSuccess component
 */
interface PaymentSuccessProps {
  transactionId: string;
  amount?: number;
  currency?: string;
  onClose: () => void;
  onCopyTransactionId?: () => void;
}

/**
 * Payment success state component.
 * Displays success animation, transaction details, and actions.
 *
 * @example
 * ```typescript
 * <PaymentSuccess
 *   transactionId="txn_123456"
 *   amount={50000}
 *   currency="SAR"
 *   onClose={handleClose}
 * />
 * ```
 */
export function PaymentSuccess({
  transactionId,
  amount,
  currency = 'SAR',
  onClose,
  onCopyTransactionId,
}: PaymentSuccessProps) {
  const { t } = useTranslate('translation');

  const handleCopy = () => {
    navigator.clipboard.writeText(transactionId);
    if (onCopyTransactionId) {
      onCopyTransactionId();
    }
  };

  return (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Stack spacing={3} alignItems="center">
        {/* Success Animation */}
        <m.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        >
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: 'success.main',
            }}
          >
            <Iconify icon="solar:check-circle-bold" width={48} color="common.white" />
          </Avatar>
        </m.div>

        {/* Success Message */}
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {t('PAYMENT_SUCCESSFUL')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('PAYMENT_SUCCESS_DESC')}
          </Typography>
        </Box>

        {/* Amount (if provided) */}
        {amount && (
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: 'success.lighter',
              border: (theme) => `1px solid ${theme.palette.success.light}`,
            }}
          >
            <Typography variant="caption" color="text.secondary" display="block">
              {t('AMOUNT_PAID')}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'success.darker' }}>
              {currency} {formatPrice(amount)}
            </Typography>
          </Box>
        )}

        {/* Transaction ID */}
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
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Box>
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
              <IconButton size="small" onClick={handleCopy}>
                <Iconify icon="solar:copy-bold" width={20} />
              </IconButton>
            </Stack>
          </Box>
        )}

        {/* Close Button */}
        <Button variant="contained" size="large" onClick={onClose} fullWidth sx={{ mt: 2 }}>
          {t('DONE')}
        </Button>
      </Stack>
    </Box>
  );
}
