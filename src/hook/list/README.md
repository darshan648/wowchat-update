# Unified List Management Hooks

This directory contains a set of reusable hooks designed to standardize and simplify the implementation of list/table views across the application. By composing these hooks, we reduce boilerplate, ensure consistent behavior (error handling, loading states, interactions), and make maintenance easier.

## Core Hooks

### 1. `useListManager<T>`

The central orchestrator for data fetching and table configuration.

**Responsibilities:**

- Manages the boolean states for `fetchFn` (loading).
- Wraps the data fetching logic to handle API responses uniformly.
- handling Import/Export logic if provided.
- Provides `refetch` capability.
- Returning the `data` (list) and `total` count.

**Usage:**

```typescript
const listManager = useListManager<ITenant>({
  moduleName: 'TENANTS',
  fetchFn: wrappedFetch, // useCallback wrapper around RTK Query or API call
  transformFn, // function to transform API response to Table Row format
  tableConfig, // from useTableConfig
});
```

### 2. `useListUiState<T>`

Manages the transient UI state for the list view, specifically dialogs and selection.

**Responsibilities:**

- Toggling the "Add/Edit" dialog (`dialog` boolean state).
- Holding the `selectedRecord` for editing.
- Providing `handleNew`, `handleEdit(record)`, and `handleClose` helpers.

**Usage:**

```typescript
const uiState = useListUiState<ITenant>({
  defaultNewRecord: { status: 'ACTIVE' }, // Optional default values
});

// In render:
// <Dialog open={uiState.dialog.value} onClose={uiState.handleClose}>
//   <Form initialValues={uiState.selectedRecord} />
// </Dialog>
```

### 3. `useListCrud<T>`

Standardizes Create, Read (implicit), Update, and Delete operations.

**Responsibilities:**

- Wraps API mutations (`createFn`, `updateFn`, `deleteFn`).
- Handles success/error toast notifications automatically.
- Manages loading states for each operation (`isCreating`, `isUpdating`, `isDeleting`).
- Provides a unified `handleSubmitData` handler that automatically detects create vs. update and calculates diffs (if `listData` provided).

**Usage:**

```typescript
const crud = useListCrud<ITenant>({
  moduleName: 'TENANTS',
  createFn: async (data) => api.create(data).unwrap(),
  updateFn: async (id, data) => api.update(id, data).unwrap(),
  deleteFn: async (ids) => api.delete(ids).unwrap(),
  onSuccess: () => listManager.refetch(), // Auto-refresh list
});
```

### 4. `useCustomFieldColumns`

Helper to generate dynamic table columns based on backend custom field configurations.

---

## Standard Implementation Pattern

Here is the recommended pattern for creating a new List Hook (`use-module-list.ts`):

```typescript
export function useModuleList() {
  const { t } = useTranslate();

  // 1. Setup API Mutations
  const [getData] = useGetListMutation();
  const [createData] = useCreateMutation();
  const [updateData] = useUpdateMutation();
  const [deleteData] = useDeleteMutation();

  // 2. Setup Columns & Config
  const TABLE_HEAD = useMemo(() => getColumns(t), [t]);
  const tableConfig = useTableConfig({ moduleName: 'MODULE', ... });

  // 3. Setup List Manager (Fetching)
  const wrappedFetch = useCallback(async (params) => getData(params).unwrap(), [getData]);
  const transformFn = useMemo(() => createTransform(), []);

  const listManager = useListManager({
    moduleName: 'MODULE',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig
  });

  // 4. Setup UI State
  const uiState = useListUiState({});

  // 5. Setup CRUD
  const crud = useListCrud({
    moduleName: 'MODULE',
    createFn: async (data) => createData(data).unwrap(),
    updateFn: async (id, data) => updateData({ id, ...data }).unwrap(),
    deleteFn: async (ids) => deleteData(ids).unwrap(),
    onSuccess: () => {
      listManager.refetch();
      uiState.handleClose();
    }
  });

  // 6. Define Handlers
  const handleSubmitData = async (formData: any) => {
    // Pass listManager.data for auto-diffing of updates
    await crud.handleSubmitData(formData, listManager.data, {
      onClose: uiState.handleClose
    });
  };

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    state: {
      openDialog: uiState.dialog,
      selectedRecord: uiState.selectedRecord,
      // expose loading states if needed
      isCreating: crud.isCreating,
      isUpdating: crud.isUpdating
    },
    handlers: {
      handleNew: uiState.handleNew,
      handleEdit: uiState.handleEdit,
      handleDelete: crud.handleDeleteRecords,
      handleSave: handleSubmitData,
      handleClose: uiState.handleClose,
    }
  };
}
```
