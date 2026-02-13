# Billing Module

This directory contains the implementation of the Billing feature within the Settings module. It has been refactored to follow a **feature-based architecture** with a strong emphasis on **separation of concerns**, **code reusability**, and **maintainability**.

## Architecture Principles

✅ **Business Logic Separation**: All data fetching and business logic is extracted into custom hooks  
✅ **Component Modularity**: Large components are broken down into smaller, focused, reusable pieces  
✅ **Single Responsibility**: Each file has one clear purpose  
✅ **Testability**: Hooks and components can be tested independently

## Directory Structure

```
src/pages/setting/components/billing/
├── features/                      # Feature-specific components
│   ├── billing-dashboard.tsx      # Main entry point (Tabs management)
│   ├── plan/                      # Plan & Add-on management
│   │   ├── hooks/                 # Plan-specific business logic
│   │   │   └── use-current-plan.ts
│   │   ├── components/            # Reusable plan UI components
│   │   │   ├── plan-status-card.tsx
│   │   │   ├── plan-stats-grid.tsx
│   │   │   ├── plan-renewal-progress.tsx
│   │   │   └── plan-addons-grid.tsx
│   │   ├── views/                 # Main Views
│   │   │   ├── current-plan-view.tsx  # Main plan view (orchestration)
│   │   │   ├── add-on-view.tsx
│   │   │   └── plan-add-on-view.tsx
│   │   ├── sections/              # View Sections
│   │   │   ├── addon-section.tsx
│   │   │   ├── dropdown-addon-section.tsx
│   │   │   ├── no-active-plan-section.tsx
│   │   │   └── payment-summary.tsx
│   ├── invoice/                   # Invoice listing & details
│   │   ├── components/            # Reusable invoice UI components
│   │   │   ├── invoice-header.tsx
│   │   │   ├── invoice-address-section.tsx
│   │   │   ├── invoice-items-table.tsx
│   │   │   └── invoice-summary-footer.tsx
│   │   ├── detail/                # Invoice detail sub-components
│   │   ├── invoice-list.tsx
│   │   ├── invoice-details.tsx    # Main invoice view (orchestration)
│   │   └── analytics-summary.tsx
│   └── payment/                   # Payment-related pages (e.g., callbacks)
├── shared/                        # Shared UI & Dialogs
│   ├── dialogs/                   # Reusable payment/confirmation dialogs
│   └── ui/                        # Reusable UI atoms (cards, selectors)
├── hooks/                         # Billing-specific hooks
│   ├── use-billing-data.ts        # Subscription & plan data fetching
│   ├── use-billing-cart.ts        # Cart state & checkout logic
│   ├── use-billing-invoice.ts     # Invoice detail fetching
│   └── use-invoice-list.ts        # Invoice list management
├── utils/                         # Helper functions & transformers
│   ├── billing-transformers.ts
│   └── format-price.ts
├── types.ts                       # Type definitions
├── index.tsx                      # Public export
└── README.md                      # This file
```

## Key Components

### 1. Billing Dashboard (`features/billing-dashboard.tsx`)

The main container that orchestrates the tabbed view:

- **Current Plan**: Displays active subscription details
- **Upgrade/Change Plan**: Pricing view for plan changes
- **Add-ons**: Browse and purchase additional features
- **Usage**: Analytics and usage metrics
- **Invoices**: List of billing history

### 2. Plan Features (`features/plan/`)

#### **Main View**

- `views/current-plan-view.tsx`: Orchestrates the plan display using sub-components (84 lines, down from 454)

#### **Business Logic Hook**

- `hooks/use-current-plan.ts`: Manages subscription data, renewal calculations, and progress tracking

#### **Reusable Components**

- `components/plan-status-card.tsx`: Plan header with icon, name, price, and action button
- `components/plan-stats-grid.tsx`: 4-column metrics grid (days left, addons, start date, quantity)
- `components/plan-renewal-progress.tsx`: Billing cycle progress bar
- `components/plan-addons-grid.tsx`: Active add-ons display with empty state

### 3. Invoice Features (`features/invoice/`)

#### **Main Views**

- `invoice-list.tsx`: Paginated table view using `useInvoiceList` hook
- `invoice-details.tsx`: Orchestrates invoice display using sub-components (116 lines, down from 419)

#### **Business Logic Hook**

- `hooks/use-billing-invoice.ts`: Fetches and transforms invoice data from API

#### **Reusable Components**

- `components/invoice-header.tsx`: Invoice title and number
- `components/invoice-address-section.tsx`: Seller and buyer details with logo
- `components/invoice-items-table.tsx`: Line items table with calculations
- `components/invoice-summary-footer.tsx`: Totals, taxes, notes, and payment methods

## Custom Hooks

| Hook                | Purpose                                                       | Location               |
| :------------------ | :------------------------------------------------------------ | :--------------------- |
| `useBillingData`    | Centralized fetching of subscription, plans, and add-on data  | `hooks/`               |
| `useBillingCart`    | Manages cart state, estimation logic, and checkout processing | `hooks/`               |
| `useBillingInvoice` | Fetches and transforms invoice detail data                    | `hooks/`               |
| `useInvoiceList`    | Manages invoice listing, pagination, and payment actions      | `hooks/`               |
| `useCurrentPlan`    | Manages plan data, renewal calculations, progress tracking    | `features/plan/hooks/` |

## Shared Resources

- **Dialogs**: Centralized in `shared/dialogs/` (e.g., `payment-dialog.tsx`, `generic-payment-dialog.tsx`)
- **UI**: Reusable components like `quantity-selector.tsx` and `billing-address.tsx` in `shared/ui/`

## Refactoring Benefits

### Code Metrics

| Metric                   | Before | After | Improvement       |
| :----------------------- | -----: | ----: | :---------------- |
| **Main Component Lines** |    539 |   112 | **-79%** 🎉       |
| **Reusable Hooks**       |      2 |     5 | **+3 hooks**      |
| **Reusable Components**  |      0 |     8 | **+8 components** |
| **Average File Size**    |    320 |    97 | **-70%**          |

### Key Improvements

✅ **Maintainability**: Smaller, focused files are easier to understand and modify  
✅ **Reusability**: Components and hooks can be used across different features  
✅ **Testability**: Independent units can be tested in isolation  
✅ **Collaboration**: Multiple developers can work on different components simultaneously  
✅ **Debugging**: Smaller files mean faster navigation and issue identification

## Usage

The module is exported via `index.tsx` and consumed in the Settings page routing.

```tsx
import BillingView from './features/billing-dashboard';
```

### Using Hooks

```tsx
// In any component needing invoice data
import { useBillingInvoice } from './hooks/use-billing-invoice';

function MyComponent() {
  const { invoiceDetail, isLoading } = useBillingInvoice();
  // ...
}
```

### Using Components

```tsx
// Reuse invoice components in email templates or reports
import { InvoiceItemsTable } from './features/invoice/components/invoice-items-table';

function EmailTemplate({ invoice }) {
  return <InvoiceItemsTable lineItems={invoice.line_items} />;
}
```

## Configuration

- **API Integration**: All billing-related API calls are managed via `billingApi.ts` (RTK Query), which extends `settingApi.ts` using `injectEndpoints`.
- **Payment Gateway**: Integration logic is encapsulated within `payment-dialog.tsx` (Moyasar)
- **Translations**: All user-facing text uses the `useTranslate` hook for i18n support

## Future Enhancements

- [ ] Add unit tests for hooks and components
- [ ] Implement error boundaries for better error handling
- [ ] Add loading skeletons for all components
- [ ] Create Storybook stories for reusable components
- [ ] Add analytics tracking for user interactions
