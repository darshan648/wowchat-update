# Tenants List Implementation

This module manages Multi-Tenant configurations using the standardized list architecture.

## Architecture

The implementation follows the `useListManager` pattern.

### 📂 Key Files

| Type      | File                                                                   | Purpose                                                               |
| :-------- | :--------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| **View**  | [`components/tenant-list-view.tsx`](./components/tenant-list-view.tsx) | Presentation layer.                                                   |
| **Hook**  | [`hooks/use-tenant-list.ts`](./hooks/use-tenant-list.ts)               | Encapsulates tenant management and context-aware media URL fetching.  |
| **Utils** | [`utils/transform-tenant-data.ts`](./utils/transform-tenant-data.ts)   | Data transformation (Profile URL handling with localStorage context). |

### 🛠 Features

- **Media Handling**: Handles legacy media URL logic dependent on Tenant ID context.
- **Bug Fixes**: Correctly handles API response structure for deletion.

### 📦 Dependencies

- `src/hook/list/useListManager`
- `src/pages/tenants/slice/tenantsApi`
