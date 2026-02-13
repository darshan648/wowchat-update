# TableCustom & useTableConfig Documentation

This directory contains the core table components and hooks used to standardize data tables across the application. The system handles pagination, sorting, filtering, selection, and API query parameter management.

## 🚀 Key Components

- **`useTableConfig`**: A hook that manages table state (query params, pagination, loading) and provides a standard configuration object.
- **`TableCustom`**: The UI component that renders the table, header, pagination, and toolbar.

---

## 🛠 `useTableConfig` Hook

Centralizes logic for handling API query parameters and table state.

### Usage

```typescript
import { useTableConfig } from 'src/components/table';

const tableConfig = useTableConfig({
  moduleName: 'CONTACT', // Used for localStorage key prefixes if valid
  fields: ['firstName', 'lastName', 'email'], // Field list for filter generation
  defaultSort: 'createdAt', // Default sorting field
  fieldMap: {
    firstName: 'conversation.contact.firstName', // Map UI field to API path
  },
  customTransform: (filters, newParams) => {
    // Custom logic to modify filters before sending to API
    // e.g. injecting parent IDs or handling special filter types
    return filters;
  },
});
```

### Options

| Option            | Type                     | Description                                                   |
| ----------------- | ------------------------ | ------------------------------------------------------------- |
| `moduleName`      | `string`                 | Unique name for the module (optional).                        |
| `fields`          | `string[]`               | List of field names used to generate search filters.          |
| `fieldMap`        | `Record<string, string>` | Map UI columns to backend dot-notation paths.                 |
| `defaultSort`     | `string`                 | Initial sort field. Defaults to 'createdAt'.                  |
| `customTransform` | `Function`               | Callback to intercept and modify filters before state update. |

### Returns (`tableConfig` object)

| Property         | Description                                           |
| ---------------- | ----------------------------------------------------- |
| `queryParams`    | Current state of filters, page, limit, and sort.      |
| `setQueryParams` | Function to update query params manually.             |
| `onQueryChange`  | Handler to pass to `TableCustom` for UI interactions. |
| `loader`         | Boolean loading state.                                |
| `setLoader`      | Function to set loading state.                        |
| `totalCount`     | Total number of records (for pagination).             |
| `setTotalCount`  | Function to update total count from API response.     |
| `pageLimit`      | Current rows per page.                                |

---

## 🎨 `TableCustom` Component

Renders the table structure.

### Usage

```tsx
<TableCustom
  columns={TABLE_HEAD} // Column definitions
  data={dataList} // Array of data objects
  totalRecordLength={tableConfig.totalCount} // Total count for pagination
  {...tableConfig} // Spread tableConfig to pass onQueryChange, loader, etc.
  editHref={(id) => \`/path/to/edit/\${id}\`} // Link for edit action
  moduleName="CONTACT"
/>
```

### Key Props

- `columns`: Array of `TableHeadCellProps`.
- `data`: Array of data to display.
- `totalRecordLength`: Total number of records.
- `onQueryChange`: Callback from `useTableConfig`.
- `loader`: Boolean or derived from `tableConfig`.
- `moduleName`: Used for permission checks and labels.

---

## 🔄 Custom Transformation Example

Handles complex filtering requirements like injecting a parent ID:

```typescript
customTransform: (filters, newParams) => {
  const updated = [...filters];
  if (currentAccountId) {
    updated.push({ fieldname: 'companyId', search: currentAccountId });
  }
  return updated;
};
```
