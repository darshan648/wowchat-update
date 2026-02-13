import { filterApplicableCoupons } from '../utils/billing-validators';

export const BILLING_FIELD_CONFIGS = {
  coupon: {
    name: 'couponId',
    label: 'SELECT_COUPON',
    defaultValue: 'none',
    validation: {
      required: false,
    },
    getOptions: (allCoupons: any[], selectedItemId: string) => [
      { id: 'none', label: 'NO_APPLICABLE_COUPONS' },
      ...filterApplicableCoupons(allCoupons, selectedItemId),
    ],
  },
  quantity: {
    name: 'quantity',
    label: 'QUANTITY',
    defaultValue: 1,
    validation: {
      required: true,
      min: 1,
      max: 999,
    },
  },
  addon: {
    name: 'addonId',
    label: 'SELECT_ADDON',
    validation: {
      required: true,
    },
  },
};

export function getFieldConfig(fieldName: keyof typeof BILLING_FIELD_CONFIGS) {
  return BILLING_FIELD_CONFIGS[fieldName];
}
