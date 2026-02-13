import type { CartItem } from '../types';

/**
 * Filters coupons that are applicable to a specific item based on constraints.
 *
 * @param coupons - Array of all available coupons
 * @param itemId - ID of the item to check applicability for
 * @returns Array of applicable coupons
 *
 * @example
 * ```typescript
 * const applicable = filterApplicableCoupons(allCoupons, 'plan-123');
 * // Returns only coupons with item_price_ids containing 'plan-123'
 * ```
 */
export function filterApplicableCoupons(coupons: any[], itemId: string): any[] {
  if (!coupons || !Array.isArray(coupons)) return [];
  if (!itemId) return [];

  return coupons.filter((coupon) =>
    coupon?.item_constraints?.some(
      (constraint: any) =>
        constraint?.constraint === 'specific' &&
        Array.isArray(constraint?.item_price_ids) &&
        constraint.item_price_ids.includes(itemId)
    )
  );
}

/**
 * Validates a cart item for completeness and correctness.
 *
 * @param item - Cart item to validate
 * @returns True if valid, false otherwise
 *
 * @example
 * ```typescript
 * if (validateCartItem(item)) {
 *   // Proceed with checkout
 * }
 * ```
 */
export function validateCartItem(item: CartItem): boolean {
  // Must have valid ID
  if (!item?.id || typeof item.id !== 'string' || item.id.trim() === '') {
    return false;
  }

  // Must have valid quantity
  if (!item?.quantity || typeof item.quantity !== 'number' || item.quantity < 1) {
    return false;
  }

  // Must have valid item type
  if (!item?.item_type || typeof item.item_type !== 'string') {
    return false;
  }

  // Must have valid price
  if (item?.price !== undefined && (typeof item.price !== 'number' || item.price < 0)) {
    return false;
  }

  return true;
}

/**
 * Validates payment amount to ensure it's positive and within acceptable range.
 *
 * @param amount - Amount to validate (in smallest currency unit, e.g., paise)
 * @param currency - Currency code (default: 'SAR')
 * @returns True if valid, false otherwise
 */
export function validatePaymentAmount(amount: number, currency: string = 'SAR'): boolean {
  // Must be a number
  if (typeof amount !== 'number' || isNaN(amount)) {
    return false;
  }

  // Must be positive
  if (amount <= 0) {
    return false;
  }

  // Must be within reasonable range (max 1 million in major currency units)
  const maxAmount = 1_000_000 * 100; // 1M in paise/halalas
  if (amount > maxAmount) {
    return false;
  }

  return true;
}

/**
 * Validates coupon code format.
 *
 * @param couponId - Coupon ID to validate
 * @returns True if valid, false otherwise
 */
export function validateCouponId(couponId: string | undefined): boolean {
  if (!couponId) return true; // Optional field
  if (couponId === 'none') return true; // Special value for "no coupon"

  // Must be non-empty string
  if (typeof couponId !== 'string' || couponId.trim() === '') {
    return false;
  }

  return true;
}

/**
 * Validates entire cart for checkout readiness.
 *
 * @param cartItems - Array of cart items
 * @returns Object with validation result and error messages
 *
 * @example
 * ```typescript
 * const validation = validateCart(cartItems);
 * if (!validation.isValid) {
 *   console.error(validation.errors);
 * }
 * ```
 */
export function validateCart(cartItems: CartItem[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Must have items
  if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
    errors.push('Cart is empty');
    return { isValid: false, errors };
  }

  // Validate each item
  cartItems.forEach((item, index) => {
    if (!validateCartItem(item)) {
      errors.push(`Invalid item at index ${index}: ${item?.id || 'unknown'}`);
    }
  });

  // For subscription changes, must have exactly one plan
  const planItems = cartItems.filter((item) => item.item_type === 'plan');
  if (planItems.length > 1) {
    errors.push('Cart cannot contain multiple plans');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates subscription data for completeness.
 *
 * @param subscription - Subscription data to validate
 * @returns True if valid, false otherwise
 */
export function validateSubscription(subscription: any): boolean {
  if (!subscription) return false;

  // Must have plan data
  if (!subscription.plan) return false;

  // Plan must have required fields
  const { plan } = subscription;
  if (!plan.id || !plan.name) return false;

  // Dates should be valid if present
  if (plan.startDate && isNaN(Date.parse(plan.startDate))) return false;
  if (plan.endDate && isNaN(Date.parse(plan.endDate))) return false;

  return true;
}

/**
 * Checks if a plan upgrade/downgrade is valid.
 *
 * @param currentPlan - Current active plan
 * @param newPlan - New plan to switch to
 * @returns Object with validation result and reason
 */
export function validatePlanChange(
  currentPlan: any,
  newPlan: any
): {
  isValid: boolean;
  reason?: string;
} {
  // Must have both plans
  if (!currentPlan || !newPlan) {
    return { isValid: false, reason: 'Missing plan data' };
  }

  // Cannot change to same plan
  if (currentPlan.id === newPlan.id) {
    return { isValid: false, reason: 'Cannot change to the same plan' };
  }

  // Both plans must have valid IDs
  if (!currentPlan.id || !newPlan.id) {
    return { isValid: false, reason: 'Invalid plan ID' };
  }

  return { isValid: true };
}
