import { useRef, useEffect, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useAppDispatch, useAppSelector } from 'src/hook/hooks';

import { useEstimateMutation } from '../slice/billingApi';
import { mapCartToPayload } from '../utils/payload-mappers';
import { useBillingErrorHandler } from './use-billing-error-handler';
import {
  addToCart,
  clearCart,
  removeFromCart,
  setEstimateResult,
  setDialogVisibility,
} from '../slice/billingSlice';

import type { CartItem } from '../types';

interface UseBillingCartProps {
  addonsData: any[]; // The grouped addons data to look up prices/labels
  noActivePlan?: boolean;
}

export function useBillingCart({ addonsData, noActivePlan = false }: UseBillingCartProps) {
  const { t } = useTranslate('translation');
  const dispatch = useAppDispatch();
  const { handleError } = useBillingErrorHandler();

  // ✅ Redux State
  const {
    cartItems,
    estimateResult: estimateItem,
    dialogs,
  } = useAppSelector((state) => state.billing);

  // Helper for dialog compatibility (mimics useBoolean)
  const paymentDialog = {
    value: dialogs.payment,
    onTrue: () => dispatch(setDialogVisibility({ key: 'payment', value: true })),
    onFalse: () => dispatch(setDialogVisibility({ key: 'payment', value: false })),
    onToggle: () => dispatch(setDialogVisibility({ key: 'payment', value: !dialogs.payment })),
  };

  // API
  const [estimate, { isLoading: isEstimateLoading }] = useEstimateMutation();
  const currentRequestRef = useRef<any>(null);

  // Core checkout/estimate logic
  const runEstimate = useCallback(
    async (updatedList: CartItem[]) => {
      // Abort previous request
      if (currentRequestRef.current) {
        currentRequestRef.current.abort();
      }

      if (updatedList.length === 0) {
        dispatch(setEstimateResult(null));
        return;
      }

      const payload = {
        items: mapCartToPayload(updatedList),
      };

      const request = estimate(payload);
      currentRequestRef.current = request;

      try {
        const response = await request.unwrap();
        if (response?.data?.estimate) {
          dispatch(setEstimateResult(response.data.estimate));
        } else {
          dispatch(setEstimateResult(null));
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          handleError(err, 'Estimating cart total', { silent: false });
          dispatch(setEstimateResult(null));
        }
      }
    },
    [dispatch, estimate, handleError]
  );

  // Trigger estimate whenever cartItems change (with effect instead of manual timeouts)
  useEffect(() => {
    if (cartItems.length > 0) {
      const timeoutId = setTimeout(() => {
        runEstimate(cartItems);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
    dispatch(setEstimateResult(null));
    return undefined;
  }, [cartItems, runEstimate, dispatch]);

  const handleAddToCart = useCallback(
    (newItem: any) => {
      // Find existing metadata
      const addonGroup = addonsData.find((a) => a.item_type === newItem.AddonType);

      // Handle case where newItem.currentBuddle might be undefined or different structure
      const selectedOption = addonGroup?.options?.find(
        (opt: any) => opt.value === newItem.currentBuddle || opt.id === newItem.id
      );

      if (!selectedOption) {
        console.warn('Could not find option for', newItem);
        return;
      }

      const newId = selectedOption.id;

      dispatch(
        addToCart({
          ...newItem,
          id: newId,
          item_type: newItem.AddonType === 'charge' ? 'Bundle' : newItem.AddonType,
          price: selectedOption.price,
          quantity: newItem.quantity || 1,
          label: selectedOption.label,
          couponId: newItem.couponId && newItem.couponId !== 'none' ? newItem.couponId : undefined,
          index: cartItems.length + 1,
        })
      );
    },
    [addonsData, cartItems.length, dispatch]
  );

  const handleRemoveFromCart = useCallback(
    (indexToRemove: number) => {
      const itemToRemove = cartItems[indexToRemove];

      if (noActivePlan && itemToRemove?.item_type === 'plan') {
        dispatch(clearCart());
        return;
      }

      dispatch(removeFromCart({ id: itemToRemove.id, item_type: itemToRemove.item_type }));
    },
    [cartItems, noActivePlan, dispatch]
  );

  const initiatePurchase = () => {
    if (cartItems.length === 0) return;
    paymentDialog.onTrue();
  };

  const handleClearCart = () => {
    dispatch(clearCart());
  };

  return {
    cartItems,
    estimateItem,
    isEstimateLoading,
    paymentDialog,
    addToCart: handleAddToCart,
    removeFromCart: handleRemoveFromCart,
    initiatePurchase,
    clearCart: handleClearCart,
  };
}
