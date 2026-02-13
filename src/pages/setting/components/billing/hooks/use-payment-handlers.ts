import { useCallback } from 'react';

import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

/**
 * Payment response data interface
 */
export interface PaymentResponse {
  id: string;
  status: 'paid' | 'failed' | 'cancelled' | 'pending' | string;
  message?: string;
}

/**
 * Options for payment handlers
 */
interface UsePaymentHandlersOptions {
  /** Callback to execute on successful payment */
  onSuccessCallback?: (data: PaymentResponse) => void;
  /** Callback to execute on failed payment */
  onFailureCallback?: (data: PaymentResponse) => void;
  /** Clear cart on successful payment */
  clearCartOnSuccess?: boolean;
  /** Function to clear cart */
  clearCart?: () => void;
  /** Redirect path on successful payment */
  redirectOnSuccess?: string;
  /** Refetch data on successful payment */
  refetchOnSuccess?: () => void;
  /** Show success toast (default: true) */
  showSuccessToast?: boolean;
  /** Show failure toast (default: true) */
  showFailureToast?: boolean;
}

/**
 * Custom hook for handling payment success/failure callbacks.
 * Provides standardized payment result handling across the billing module.
 *
 * @example
 * ```typescript
 * const { handlePaymentSuccess, handlePaymentClose } = usePaymentHandlers({
 *   clearCartOnSuccess: true,
 *   clearCart: clearCartFunction,
 *   refetchOnSuccess: refetchData,
 * });
 *
 * <PaymentDialog
 *   onSuccess={handlePaymentSuccess}
 *   onClose={handlePaymentClose}
 * />
 * ```
 */
export function usePaymentHandlers(options: UsePaymentHandlersOptions = {}) {
  const { t } = useTranslate('translation');
  const router = useRouter();

  const {
    onSuccessCallback,
    onFailureCallback,
    clearCartOnSuccess = false,
    clearCart,
    redirectOnSuccess,
    refetchOnSuccess,
    showSuccessToast = true,
    showFailureToast = true,
  } = options;

  /**
   * Handles successful payment
   */
  const handlePaymentSuccess = useCallback(
    (data: PaymentResponse) => {
      const { status } = data;

      if (status === 'paid') {
        // Show success toast
        if (showSuccessToast) {
          toast.success(t('PAYMENT_SUCCESS'));
        }

        // Clear cart if requested
        if (clearCartOnSuccess && clearCart) {
          clearCart();
        }

        // Refetch data if requested
        if (refetchOnSuccess) {
          refetchOnSuccess();
        }

        // Execute custom success callback
        if (onSuccessCallback) {
          onSuccessCallback(data);
        }

        // Redirect if path provided
        if (redirectOnSuccess) {
          setTimeout(() => {
            router.push(redirectOnSuccess);
          }, 1000);
        }
      } else if (status === 'failed' || status === 'cancelled') {
        // Show failure toast
        if (showFailureToast) {
          toast.error(data.message || t('PAYMENT_FAILED'));
        }

        // Execute custom failure callback
        if (onFailureCallback) {
          onFailureCallback(data);
        }
      } else {
        // Unknown status - log warning
        console.warn('Unknown payment status:', status, data);
      }
    },
    [
      t,
      clearCartOnSuccess,
      clearCart,
      refetchOnSuccess,
      onSuccessCallback,
      onFailureCallback,
      redirectOnSuccess,
      router,
      showSuccessToast,
      showFailureToast,
    ]
  );

  /**
   * Handles payment dialog close
   * Clears cart if payment was successful or failed
   */
  const handlePaymentClose = useCallback(
    (status?: string) => {
      const resetStatuses = ['success', 'failed'];

      if (resetStatuses.includes(status || '')) {
        // Clear cart on close after success/failure
        if (clearCartOnSuccess && clearCart) {
          clearCart();
        }
      }
    },
    [clearCartOnSuccess, clearCart]
  );

  /**
   * Handles payment failure explicitly
   */
  const handlePaymentFailure = useCallback(
    (data: PaymentResponse) => {
      if (showFailureToast) {
        toast.error(data.message || t('PAYMENT_FAILED'));
      }

      if (onFailureCallback) {
        onFailureCallback(data);
      }
    },
    [t, showFailureToast, onFailureCallback]
  );

  return {
    handlePaymentSuccess,
    handlePaymentClose,
    handlePaymentFailure,
  };
}
