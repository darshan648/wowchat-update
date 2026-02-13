import type { CartItem, BillingAddon } from '../types';

/**
 * Maps cart items to the API payload format for purchase operations.
 * Handles coupon filtering and ensures all required fields are present.
 *
 * @param cartItems - Array of cart items to map
 * @returns Array of formatted payload items
 *
 * @example
 * ```typescript
 * const payload = mapCartToPayload(cartItems);
 * // Returns: [{ id: '123', quantity: 2, item_type: 'addon', couponId: 'SAVE20' }]
 * ```
 */
export function mapCartToPayload(cartItems: CartItem[]): Array<{
  id: string;
  quantity: number;
  item_type: string;
  couponId?: string;
}> {
  return cartItems.map((item) => ({
    id: item?.id || '',
    quantity: item?.quantity || 1,
    item_type: item?.item_type || '',
    ...(item?.couponId &&
      item?.couponId !== 'none' && {
        couponId: item?.couponId,
      }),
  }));
}

/**
 * Maps a single plan to the API payload format for subscription changes.
 *
 * @param plan - Plan object to map
 * @returns Formatted plan payload
 *
 * @example
 * ```typescript
 * const payload = mapPlanToPayload(selectedPlan);
 * // Returns: { planId: '123', packagesId: '456', quantity: 5, couponId: 'SAVE20' }
 * ```
 */
export function mapPlanToPayload(plan: any): {
  planId: string;
  packagesId: string;
  quantity?: number;
  couponId?: string;
} {
  return {
    planId: plan?.id || '',
    packagesId: plan?.item_id || '',
    ...(plan?.quantity && { quantity: plan.quantity }),
    ...(plan?.couponId &&
      plan?.couponId !== 'none' && {
        couponId: plan?.couponId,
      }),
  };
}

/**
 * Maps a single addon to the API payload format.
 *
 * @param addon - Addon object to map
 * @returns Formatted addon payload
 */
export function mapAddonToPayload(addon: BillingAddon): {
  id: string;
  quantity: number;
  item_type: string;
  couponId?: string;
} {
  return {
    id: addon?.id || '',
    quantity: addon?.quantity || 1,
    item_type: addon?.item_type || '',
    ...(addon?.couponId &&
      addon?.couponId !== 'none' && {
        couponId: addon?.couponId,
      }),
  };
}

/**
 * Combines plan and addon payloads for subscription change operations.
 * Filters out plan items from addons to avoid duplication.
 *
 * @param plan - Selected plan
 * @param cartItems - All cart items including addons
 * @returns Combined payload with plan and addons
 *
 * @example
 * ```typescript
 * const payload = mapSubscriptionChangePayload(selectedPlan, cartItems);
 * // Returns: { planId: '123', packagesId: '456', addOns: [...] }
 * ```
 */
export function mapSubscriptionChangePayload(
  plan: any,
  cartItems: CartItem[]
): {
  planId: string;
  packagesId: string;
  quantity?: number;
  couponId?: string;
  addOns: Array<{
    id: string;
    quantity: number;
    item_type: string;
    couponId?: string;
  }>;
} {
  const planPayload = mapPlanToPayload(plan);
  const addonItems = cartItems.filter((item) => item.item_type !== 'plan');
  const addOnsPayload = mapCartToPayload(addonItems);

  return {
    ...planPayload,
    addOns: addOnsPayload,
  };
}

/**
 * Maps addon purchase payload (no plan change).
 *
 * @param cartItems - Cart items to purchase
 * @returns Addon purchase payload
 */
export function mapAddonPurchasePayload(cartItems: CartItem[]): {
  addOns: Array<{
    id: string;
    quantity: number;
    item_type: string;
    couponId?: string;
  }>;
} {
  return {
    addOns: mapCartToPayload(cartItems),
  };
}

/**
 * Validates and sanitizes cart items before mapping.
 * Removes invalid items and ensures data integrity.
 *
 * @param cartItems - Raw cart items
 * @returns Validated cart items
 */
export function sanitizeCartItems(cartItems: CartItem[]): CartItem[] {
  return cartItems.filter((item) => {
    // Must have valid ID
    if (!item?.id || item.id === 'none') return false;

    // Must have valid quantity
    if (!item?.quantity || item.quantity < 1) return false;

    // Must have valid item type
    if (!item?.item_type) return false;

    return true;
  });
}
