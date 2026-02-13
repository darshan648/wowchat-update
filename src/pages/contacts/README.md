# Contacts List Implementation

This module manages the Contact records using the standardized list architecture.

## Architecture

The implementation follows the `useListManager` pattern.

### 📂 Key Files

| Type      | File                                                                     | Purpose                                                      |
| :-------- | :----------------------------------------------------------------------- | :----------------------------------------------------------- |
| **View**  | [`components/contact-list-view.tsx`](./components/contact-list-view.tsx) | Presentation layer. Renders `TableCustom` and `ContactForm`. |
| **Hook**  | [`hooks/use-contact-list.ts`](./hooks/use-contact-list.ts)               | Encapsulates state, API calls, and handlers.                 |
| **Utils** | [`utils/transform-contact-data.ts`](./utils/transform-contact-data.ts)   | Data transformation (Lifecycle stage, Account mapping).      |

### 🛠 Features

- **Data Fetching**: Uses `useFilterContactMutation`.
- **Filtering**: Supports filtering by Account.
- **Import/Export**: Import contacts from CSV, export to CSV.
- **Validation**: Checks for duplicate emails and phone numbers.

### 📦 Dependencies

- `src/hook/list/useListManager`
- `src/pages/contacts/slice/contactApi`
