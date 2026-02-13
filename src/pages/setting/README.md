# Settings Lists Implementation

This module contains multiple list views for configuring the application. All list views have been refactored to use the standardized `useListManager` hook (or equivalent optimized pattern).

## Refactored Lists

### 1. Users Implementation

| Type      | File                                                                 |
| :-------- | :------------------------------------------------------------------- |
| **View**  | [`components/users-list-view.tsx`](./components/users-list-view.tsx) |
| **Hook**  | [`hook/use-user-list.ts`](./hook/use-user-list.ts)                   |
| **Utils** | [`utils/transform-user-data.ts`](./utils/transform-user-data.ts)     |

---

### 2. Teams Implementation

| Type      | File                                                                 |
| :-------- | :------------------------------------------------------------------- |
| **View**  | [`components/teams-list-view.tsx`](./components/teams-list-view.tsx) |
| **Hook**  | [`hook/use-teams-list.ts`](./hook/use-teams-list.ts)                 |
| **Utils** | [`utils/transform-team-data.ts`](./utils/transform-team-data.ts)     |

---

### 3. WhatsApp Templates Implementation

| Type      | File                                                                                         |
| :-------- | :------------------------------------------------------------------------------------------- |
| **View**  | [`components/whatsapp-template-list-view.tsx`](./components/whatsapp-template-list-view.tsx) |
| **Hook**  | [`hook/use-whatsapp-template-list.ts`](./hook/use-whatsapp-template-list.ts)                 |
| **Utils** | [`utils/transform-whatsapp-template-data.ts`](./utils/transform-whatsapp-template-data.ts)   |

---

### 4. Custom Labels Implementation

| Type      | File                                                                               |
| :-------- | :--------------------------------------------------------------------------------- |
| **View**  | [`components/custom-label-list-view.tsx`](./components/custom-label-list-view.tsx) |
| **Hook**  | [`hook/use-custom-label-list.ts`](./hook/use-custom-label-list.ts)                 |
| **Utils** | [`utils/transform-setting-data.ts`](./utils/transform-setting-data.ts)             |

---

### 5. Webhooks Implementation

| Type      | File                                                                     |
| :-------- | :----------------------------------------------------------------------- |
| **View**  | [`components/webhook-list-view.tsx`](./components/webhook-list-view.tsx) |
| **Hook**  | [`hook/use-webhook-list.ts`](./hook/use-webhook-list.ts)                 |
| **Utils** | [`utils/transform-setting-data.ts`](./utils/transform-setting-data.ts)   |

---

### 6. DID Management Implementation

| Type      | File                                                                           |
| :-------- | :----------------------------------------------------------------------------- |
| **View**  | [`components/did-manage-list-view.tsx`](./components/did-manage-list-view.tsx) |
| **Hook**  | [`hook/use-did-list.ts`](./hook/use-did-list.ts)                               |
| **Utils** | [`utils/transform-setting-data.ts`](./utils/transform-setting-data.ts)         |

---

### 7. Discounts Implementation

| Type      | File                                                                                         |
| :-------- | :------------------------------------------------------------------------------------------- |
| **View**  | [`components/discount/discount-list-view.tsx`](./components/discount/discount-list-view.tsx) |
| **Hook**  | [`hook/use-discount-list.ts`](./hook/use-discount-list.ts)                                   |
| **Utils** | [`utils/transform-discount-data.ts`](./utils/transform-discount-data.ts)                     |

---

### 8. Line Templates Implementation

| Type      | File                                                                                                   |
| :-------- | :----------------------------------------------------------------------------------------------------- |
| **View**  | [`components/line-template/line-template-list.tsx`](./components/line-template/line-template-list.tsx) |
| **Hook**  | [`hook/use-line-template-list.ts`](./hook/use-line-template-list.ts)                                   |
| **Utils** | [`utils/transform-line-template-data.ts`](./utils/transform-line-template-data.ts)                     |

---

### 9. Custom Fields Implementation

| Type       | File                                                                                                             |
| :--------- | :--------------------------------------------------------------------------------------------------------------- |
| **View**   | [`components/custom-fields/custom-fields-list-view.tsx`](./components/custom-fields/custom-fields-list-view.tsx) |
| **Hook**   | [`hook/use-custom-field-list.ts`](./hook/use-custom-field-list.ts)                                               |
| **Legacy** | [`hook/useCustomField.ts`](./hook/useCustomField.ts) (Kept for consumer usage)                                   |
| **Utils**  | [`utils/transform-setting-data.ts`](./utils/transform-setting-data.ts) (Implicit via API)                        |

---

### 10. Billing Implementation

| Type      | File                                                                                                             |
| :-------- | :--------------------------------------------------------------------------------------------------------------- |
| **Dash**  | [`components/billing/features/billing-dashboard.tsx`](./components/billing/features/billing-dashboard.tsx)       |
| **Plan**  | [`components/billing/features/plan/`](./components/billing/features/plan/)                                       |
| **List**  | [`components/billing/features/invoice/invoice-list.tsx`](./components/billing/features/invoice/invoice-list.tsx) |
| **Hook**  | [`components/billing/hooks/`](./components/billing/hooks/)                                                       |
| **Utils** | [`components/billing/utils/`](./components/billing/utils/)                                                       |

## Common Features

- **Standardized Hook**: All lists leverage `useListManager` to handle data fetching, loading states, and basic CRUD.
- **Data Transformation**: Dedicated utility files handle data formatting (dates, currencies, status mapping) to keep components clean.
- **Error Handling**: Unified error handling approach across all setting modules.
