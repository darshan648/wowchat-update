# Accounts List Implementation

This module manages the display and manipulation of Account records using the standardized list architecture.

## Architecture

The implementation follows the `useListManager` pattern, separating view logic from business logic.

### 📂 Key Files

| Type      | File                                                                     | Purpose                                                            |
| :-------- | :----------------------------------------------------------------------- | :----------------------------------------------------------------- |
| **View**  | [`components/account-list-view.tsx`](./components/account-list-view.tsx) | Presentation layer. Renders `TableCustom` and `AccountFormDialog`. |
| **Hook**  | [`hooks/use-account-list.ts`](./hooks/use-account-list.ts)               | Encapsulates state, API calls, and handlers (CRUD, Import/Export). |
| **Utils** | [`utils/transform-account-data.ts`](./utils/transform-account-data.ts)   | Data transformation (Profile URL, Phone formatting).               |

### 🛠 Features

- **Data Fetching**: Uses `useFilterAccountMutation` with automatic pagination and sorting.
- **CRUD**: Create, Update, and Delete operations fully handled by the hook.
- **Import/Export**: Supports CSV import/export with error grouping and validation.
- **Error Handling**: Standardized error toasts (e.g., Duplicate email/phone).

### 📦 Dependencies

- `src/hook/list/useListManager`
- `src/pages/accounts/slice/accountApi`
