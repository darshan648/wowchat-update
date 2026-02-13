import { Autocomplete, TextField } from '@mui/material';

import { useTranslate } from 'src/locales';

import { filterApplicableCoupons } from '../../../utils/billing-validators';

/**
 * Props for CouponSelector component
 */
export interface CouponSelectorProps {
  /** All available coupons */
  coupons: any[];
  /** ID of the selected item to filter coupons for */
  selectedItemId: string;
  /** Currently selected coupon ID */
  value?: string;
  /** Callback when coupon selection changes */
  onChange: (couponId: string) => void;
  /** Disable the selector */
  disabled?: boolean;
  /** Show only if user is tenant */
  isTenant?: boolean;
  /** Label for the field */
  label?: string;
  /** Placeholder text */
  placeholder?: string;
}

/**
 * Reusable coupon selector component.
 * Automatically filters coupons based on item constraints.
 *
 * @example
 * ```typescript
 * <CouponSelector
 *   coupons={allCoupons}
 *   selectedItemId={selectedPlan.id}
 *   value={selectedCoupon}
 *   onChange={handleCouponChange}
 *   isTenant={isTenant}
 * />
 * ```
 */
export function CouponSelector({
  coupons,
  selectedItemId,
  value = 'none',
  onChange,
  disabled = false,
  isTenant = false,
  label,
  placeholder,
}: CouponSelectorProps) {
  const { t } = useTranslate('translation');

  // Don't show coupon selector for non-tenant users
  if (!isTenant) {
    return null;
  }

  // Filter applicable coupons
  const applicableCoupons =
    selectedItemId && selectedItemId !== 'none'
      ? filterApplicableCoupons(coupons || [], selectedItemId)
      : [];

  // Build options list with "none" option
  const options = [
    {
      id: 'none',
      name: t('NO_APPLICABLE_COUPONS'),
      label: t('NO_APPLICABLE_COUPONS'),
    },
    ...applicableCoupons,
  ];

  // Find selected option
  const selectedOption = options.find((opt) => opt.id === value) || options[0];

  return (
    <Autocomplete
      options={options}
      value={selectedOption}
      onChange={(_, newValue) => {
        onChange(newValue?.id || 'none');
      }}
      getOptionLabel={(option) => option.label || option.name || ''}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      disabled={disabled || applicableCoupons.length === 0}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label || t('SELECT_COUPON')}
          placeholder={placeholder || t('CHOOSE_COUPON')}
          helperText={
            applicableCoupons.length === 0 ? t('NO_COUPONS_AVAILABLE') : t('COUPON_HELPER_TEXT')
          }
        />
      )}
      sx={{ width: '100%' }}
    />
  );
}
