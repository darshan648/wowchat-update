import { FieldConfig } from 'src/types/form-config.types';

export const discountFormConfig: FieldConfig[] = [
  {
    name: 'plan',
    label: 'ITEM',
    type: 'custom',
    gridSize: { xs: 12 },
  },
  {
    name: 'coupon',
    label: 'COUPON',
    type: 'custom',
    gridSize: { xs: 12 },
  },
  {
    name: 'status',
    label: 'ACTIVE',
    type: 'switch',
    gridSize: { xs: 6 },
  },
];
