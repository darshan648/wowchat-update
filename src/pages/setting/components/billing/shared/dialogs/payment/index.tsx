import { Dialog, IconButton, DialogTitle, DialogContent } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { CardForm } from './card-form';
import { ThreeDSIframe } from './three-ds-iframe';
import { PaymentSuccess } from './payment-success';
import { PaymentFailure } from './payment-failure';
import { usePaymentFlow } from './use-payment-flow';
import { PaymentProcessing } from './payment-processing';

/**
 * Props for PaymentDialog component
 */
export interface PaymentDialogProps {
  open: boolean;
  onClose: (status?: any) => void;
  estimateItem: any;
  selectedPlan?: any;
  currency?: string;
  onSuccess?: (response: any) => void;
  cardDetailsKey?: string;
  actionPayload?: any;
  isSuperAdmin?: boolean;
}

/**
 * Refactored payment dialog component.
 * Orchestrates the payment flow through multiple states:
 * - idle: Show card form
 * - processing: Show loading indicator
 * - 3ds: Show 3D Secure authentication
 * - success: Show success message
 * - failure: Show error message with retry option
 *
 * @example
 * ```typescript
 * <PaymentDialog
 *   open={isOpen}
 *   onClose={handleClose}
 *   estimateItem={estimate}
 *   currency="SAR"
 *   onSuccess={handleSuccess}
 *   actionPayload={payload}
 * />
 * ```
 */
export function PaymentDialog({
  open,
  onClose,
  estimateItem,
  selectedPlan,
  currency = 'SAR',
  onSuccess,
  cardDetailsKey,
  actionPayload,
  isSuperAdmin = false,
}: PaymentDialogProps) {
  const { t } = useTranslate('translation');

  // Use payment flow hook for state management
  const paymentFlow = usePaymentFlow({
    estimateItem,
    actionPayload,
    cardDetailsKey,
    isSuperAdmin,
    onSuccess,
    onClose,
  });

  // Get dialog title based on state
  const getDialogTitle = () => {
    switch (paymentFlow.state) {
      case 'processing':
        return t('PROCESSING_PAYMENT');
      case '3ds':
        return t('SECURE_AUTHENTICATION');
      case 'success':
        return t('PAYMENT_SUCCESSFUL');
      case 'failure':
        return t('PAYMENT_FAILED');
      default:
        return t('PAYMENT_DETAILS');
    }
  };

  // Prevent closing during processing
  const handleClose = () => {
    if (paymentFlow.state === 'processing') {
      return;
    }
    paymentFlow.handleClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
        },
      }}
    >
      {/* Dialog Title */}
      <DialogTitle sx={{ pb: 2 }}>
        {getDialogTitle()}

        {/* Close Button (disabled during processing) */}
        {paymentFlow.state !== 'processing' && (
          <IconButton
            aria-label="close"
            onClick={handleClose}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: 'grey.500',
            }}
          >
            <Iconify icon="solar:close-circle-bold" />
          </IconButton>
        )}
      </DialogTitle>

      {/* Dialog Content */}
      <DialogContent sx={{ pt: 0 }}>
        {/* Idle State - Show Card Form */}
        {paymentFlow.state === 'idle' && (
          <CardForm onSubmit={paymentFlow.handleTokenize} isLoading={paymentFlow.isLoading} />
        )}

        {/* Processing State - Show Loading */}
        {paymentFlow.state === 'processing' && <PaymentProcessing />}

        {/* 3DS State - Show Authentication Iframe */}
        {paymentFlow.state === '3ds' && (
          <ThreeDSIframe
            url={paymentFlow.threeDSUrl}
            iframeRef={paymentFlow.iframeRef}
            onMessage={paymentFlow.handleIframeMessage}
            onCancel={paymentFlow.handleRetry}
          />
        )}

        {/* Success State - Show Success Message */}
        {paymentFlow.state === 'success' && (
          <PaymentSuccess
            transactionId={paymentFlow.transactionId}
            amount={estimateItem?.total}
            currency={currency}
            onClose={handleClose}
            onCopyTransactionId={() => {
              // Optional: Add analytics or toast
            }}
          />
        )}

        {/* Failure State - Show Error Message */}
        {paymentFlow.state === 'failure' && (
          <PaymentFailure
            errorMessage={paymentFlow.errorMessage}
            transactionId={paymentFlow.transactionId}
            onRetry={paymentFlow.handleRetry}
            onClose={handleClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

// Export for backward compatibility
export default PaymentDialog;
