import { useRef, useState, useCallback } from 'react';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

import { useProcessPaymentMutation } from '../../../slice/billingApi';
import { useBillingErrorHandler } from '../../../hooks/use-billing-error-handler';

/**
 * Payment flow states
 */
export type PaymentState =
  | 'idle' // Initial state - show card form
  | 'processing' // Processing payment
  | '3ds' // 3D Secure authentication in progress
  | 'success' // Payment successful
  | 'failure'; // Payment failed

/**
 * Card form values interface
 */
export interface CardFormValues {
  name: string;
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvc: string;
}

/**
 * Props for usePaymentFlow hook
 */
interface UsePaymentFlowProps {
  estimateItem: any;
  actionPayload?: any;
  cardDetailsKey?: string;
  isSuperAdmin?: boolean;
  onSuccess?: (response: any) => void;
  onClose: (status?: any) => void;
}

/**
 * Custom hook for managing payment flow state and logic.
 * Handles card tokenization, 3DS authentication, and payment processing.
 *
 * @example
 * ```typescript
 * const paymentFlow = usePaymentFlow({
 *   estimateItem,
 *   actionPayload,
 *   onSuccess: handleSuccess,
 *   onClose: handleClose
 * });
 *
 * // In component:
 * <CardForm onSubmit={paymentFlow.handleTokenize} />
 * ```
 */
export function usePaymentFlow({
  estimateItem,
  actionPayload,
  cardDetailsKey,
  isSuperAdmin = false,
  onSuccess,
  onClose,
}: UsePaymentFlowProps) {
  const { t } = useTranslate('translation');
  const { handlePaymentError } = useBillingErrorHandler();

  // State
  const [state, setState] = useState<PaymentState>('idle');
  const [transactionId, setTransactionId] = useState<string>('');
  const [threeDSUrl, setThreeDSUrl] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // API
  const [processPayment, { isLoading }] = useProcessPaymentMutation();
  const iframeRef = useRef<HTMLIFrameElement>(null);

  /**
   * Builds the addOns array from actionPayload
   */
  const buildAddOns = useCallback(() => {
    if (!actionPayload) return [];

    if (Array.isArray(actionPayload.addOns)) {
      return actionPayload.addOns;
    }

    if (actionPayload.addOns && typeof actionPayload.addOns === 'object') {
      return [actionPayload.addOns];
    }

    return [];
  }, [actionPayload]);

  /**
   * Builds the complete payment payload
   */
  const buildPayload = useCallback(
    (extra: any = {}) => {
      const basePayload: any = {
        ...extra,
        ...(isSuperAdmin && { isSuperAdmin }),
      };

      // Add action-specific fields
      if (cardDetailsKey === 'AddOrChangeSubscriptionPlan') {
        basePayload.planId = actionPayload?.planId || '';
        basePayload.packagesId = actionPayload?.packagesId || '';
        if (actionPayload?.couponId && actionPayload.couponId !== 'none') {
          basePayload.couponId = actionPayload.couponId;
        }
      }

      // Add addOns if present
      const addOns = buildAddOns();
      if (addOns.length > 0) {
        basePayload.addOns = addOns;
      }

      return basePayload;
    },
    [actionPayload, cardDetailsKey, isSuperAdmin, buildAddOns]
  );

  /**
   * Handles card tokenization and initiates payment
   */
  const handleTokenize = useCallback(
    async (values: CardFormValues | 'confirmed') => {
      try {
        setState('processing');
        setErrorMessage('');

        let payload: any;

        if (values === 'confirmed') {
          // Confirmation flow (e.g., after 3DS)
          payload = buildPayload({
            transactionId,
          });
        } else {
          // Initial card submission
          const { name, cardNumber, expiryMonth, expiryYear, cvc } = values;

          payload = buildPayload({
            cardDetails: {
              name,
              number: cardNumber.replace(/\s/g, ''),
              expiryMonth,
              expiryYear,
              cvc,
            },
          });
        }

        const response = await processPayment(payload).unwrap();

        if (response?.data?.status === 'initiated') {
          // 3DS authentication required
          const url = response.data.transaction?.source?.transaction_url;
          if (url) {
            setThreeDSUrl(url);
            setTransactionId(response.data.transaction?.id || '');
            setState('3ds');
          } else {
            throw new Error('3DS URL not provided');
          }
        } else if (response?.data?.status === 'paid' || response?.success) {
          // Payment successful
          setState('success');
          setTransactionId(response.data?.transaction?.id || response.data?.id || '');

          toast.success(t('PAYMENT_SUCCESS'));

          if (onSuccess) {
            onSuccess(response.data);
          }

          // Auto-close after 2 seconds
          setTimeout(() => {
            onClose('success');
          }, 2000);
        } else {
          // Payment failed
          setState('failure');
          setErrorMessage(response?.data?.message || t('PAYMENT_FAILED'));
          handlePaymentError(response, 'Payment processing');
        }
      } catch (error: any) {
        console.error('❌ Payment error:', error);
        setState('failure');

        const message = error?.data?.message || error?.message || t('PAYMENT_FAILED');
        setErrorMessage(message);
        handlePaymentError(error, 'Payment processing');
      }
    },
    [buildPayload, processPayment, transactionId, t, onSuccess, onClose, handlePaymentError]
  );

  /**
   * Handles 3DS completion
   */
  const handle3DSComplete = useCallback(
    async (result: any) => {
      if (result?.status === 'authorized' || result?.status === 'paid') {
        // Confirm the payment
        await handleTokenize('confirmed');
      } else {
        setState('failure');
        setErrorMessage(t('3DS_AUTHENTICATION_FAILED'));
        toast.error(t('3DS_AUTHENTICATION_FAILED'));
      }
    },
    [handleTokenize, t]
  );

  /**
   * Handles iframe messages for 3DS
   */
  const handleIframeMessage = useCallback(
    (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;

        if (data?.type === '3ds_complete' || data?.status) {
          handle3DSComplete(data);
        }
      } catch (error) {
        console.error('Error parsing iframe message:', error);
      }
    },
    [handle3DSComplete]
  );

  /**
   * Handles retry after failure
   */
  const handleRetry = useCallback(() => {
    setState('idle');
    setErrorMessage('');
    setTransactionId('');
    setThreeDSUrl('');
  }, []);

  /**
   * Handles dialog close
   */
  const handleClose = useCallback(() => {
    if (state === 'processing') {
      // Prevent closing during processing
      return;
    }

    const status = state === 'success' ? 'success' : state === 'failure' ? 'failed' : undefined;
    onClose(status);

    // Reset state after close
    setTimeout(() => {
      setState('idle');
      setErrorMessage('');
      setTransactionId('');
      setThreeDSUrl('');
    }, 300);
  }, [state, onClose]);

  return {
    // State
    state,
    transactionId,
    threeDSUrl,
    errorMessage,
    isLoading,
    iframeRef,

    // Handlers
    handleTokenize,
    handle3DSComplete,
    handleIframeMessage,
    handleRetry,
    handleClose,

    // Helpers
    estimateItem,
  };
}
