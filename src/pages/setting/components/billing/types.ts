export interface BillingPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  period_unit: 'month' | 'year';
  features: string[];
  active?: boolean;
}

export interface BillingAddon {
  id: string;
  name: string;
  addonName?: string;
  price: number;
  label?: string;
  item_type: 'plan' | 'addon' | 'charge' | 'other';
  quantity?: number;
  amount?: number;
  currency_code?: string;
  couponId?: string;
}

export interface SubscriptionData {
  plan: {
    id: string;
    name?: string;
    startDate?: string;
    endDate?: string;
    currency?: string;
    unit_price?: number;
    period_unit?: string;
    quantity?: number;
    item_price_id?: string;
  } | null;
  addons: BillingAddon[];
}

export interface CartItem extends BillingAddon {
  index?: number;
  currentBuddle?: any; // Used in dropdown logic
  AddonType?: string; // Used for identifying type in UI
}
