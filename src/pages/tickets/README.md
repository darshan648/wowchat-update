# Tickets List Implementation

This module manages Support Tickets using the standardized list architecture.

## Architecture

The implementation follows the `useListManager` pattern, with complex filtering logic handled in the hook.

### 📂 Key Files

| Type      | File                                                                   | Purpose                                                                       |
| :-------- | :--------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| **View**  | [`components/ticket-list-view.tsx`](./components/ticket-list-view.tsx) | Presentation layer. Handles filtering by view type (Account/Contact/General). |
| **Hook**  | [`hooks/use-ticket-list.ts`](./hooks/use-ticket-list.ts)               | Encapsulates state, API calls, and context-aware filtering logic.             |
| **Utils** | [`utils/transform-ticket-data.ts`](./utils/transform-ticket-data.ts)   | Data transformation (Assigned user mapping, contact details).                 |

### 🛠 Features

- **Context Aware**: Adapts behavior based on if it's viewing all tickets, or tickets for a specific Account/Contact.
- **Filtering**: Advanced filtering by Status, Priority, Assignee.
- **Export**: Exports ticket data to CSV.
- **Bulk Actions**: Supports bulk status updates or deletions.

### 📦 Dependencies

- `src/hook/list/useListManager`
- `src/pages/tickets/slice/ticketsApi`
