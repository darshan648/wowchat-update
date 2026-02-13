# Developer Guide: List & Form Hooks

**Version:** 2.0  
**Last Updated:** 2026-01-12  
**Status:** Production Ready

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [List Hooks](#list-hooks)
4. [Form Hooks](#form-hooks)
5. [Shared Utilities](#shared-utilities)
6. [Best Practices](#best-practices)
7. [Examples](#examples)
8. [Troubleshooting](#troubleshooting)

---

## Overview

This guide documents the standardized patterns for creating and using list and form management hooks in the application. All modules follow these patterns to ensure consistency, maintainability, and code reuse.

### Key Principles

1. **Single Source of Truth** - Shared utilities eliminate duplication
2. **Consistent Naming** - Standard property names across all modules
3. **Grouped Structure** - Related data grouped logically
4. **Type Safety** - Strong TypeScript typing throughout
5. **Reusability** - Maximum code reuse through shared hooks

---

## Architecture

### Core Shared Hooks

```
src/hook/
├── list/
│   ├── use-list-manager.ts       # Main orchestrator
│   ├── use-list-crud.ts           # CRUD operations
│   ├── use-list-ui-state.ts       # UI state management
│   ├── use-list-data.ts           # Data fetching
│   ├── use-list-import-export.ts  # Import/export
│   ├── use-custom-field-columns.ts # Custom field columns
│   └── list-utils.ts              # Utility functions
├── use-handle-form.ts             # Form management
└── use-assignee-field.ts          # Assignee field logic
```

### Shared Utilities

```
src/utils/
├── data-helpers.ts    # Data transformation
├── error-helpers.ts   # Error handling
└── form-helpers.ts    # Form-specific utilities
```

---

## List Hooks

### Standard Structure

All list hooks must follow this structure:

```typescript
import { useListManager, useListCrud, useListUiState } from 'src/hook/list';
import { useTableConfig } from 'src/components/table';

export function useMyModuleList() {
  // 1. Dependencies & Configuration
  const { t } = useTranslate('translation');
  const loginApiData = useAppSelector(...);

  // 2. API Mutations
  const [createRecord] = useCreateRecordMutation();
  const [updateRecord] = useUpdateRecordMutation();
  const [deleteRecord] = useDeleteRecordMutation();

  // 3. Columns & Fields
  const baseColumns = useMemo(() => getColumns(t), [t]);
  const { customFieldColumns } = useCustomFieldColumns('MODULE_NAME');
  const allTableColumns = useMemo(
    () => [...baseColumns, ...customFieldColumns],
    [baseColumns, customFieldColumns]
  );

  // 4. Table Configuration
  const tableConfig = useTableConfig({
    moduleName: 'MODULE_NAME',
    fields: allTableColumns.map(col => col.id),
    defaultSort: 'createdAt',
  });

  // 5. List Manager
  const listManager = useListManager({
    moduleName: 'MODULE_NAME',
    fetchFn: async (params) => await fetchRecords(params).unwrap(),
    tableConfig,
    transformFn: useMemo(() => createTransform(getMediaUrl), [getMediaUrl]),
  });

  // 6. UI State
  const uiState = useListUiState();

  // 7. CRUD Operations
  const crud = useListCrud({
    listManager,
    createFn: async (data) => await createRecord(data).unwrap(),
    updateFn: async (id, data) => await updateRecord({ id, ...data }).unwrap(),
    deleteFn: async (ids) => await deleteRecord(ids).unwrap(),
    customErrorMap: {
      PHONE_ALREADY_EXISTS: t('PHONE_ALREADY_EXISTS'),
      EMAIL_ALREADY_EXISTS: t('EMAIL_ALREADY_EXISTS'),
    },
  });

  // 8. Custom Handlers
  const handleEditRecord = (id: string) => {
    const record = listManager.data?.find((r: any) => r.id === id);
    if (record) uiState.handleEdit(record);
  };

  // 9. Return Standardized Structure
  return {
    listManager,
    tableConfig,
    allTableColumns,
    state: {
      selectedRecord: uiState.selectedRecord,
      dialog: uiState.dialog,
      customFields: customFieldColumns,
    },
    handlers: {
      handleNew: uiState.handleNew,
      handleEdit: handleEditRecord,
      handleDelete: crud.handleDeleteRecords,
      handleSubmit: crud.handleSubmitData,
      onClose: uiState.handleClose,
    },
    t,
  };
}
```

### Property Naming Standards

**✅ Always Use:**

- `selectedRecord` - for the currently selected item
- `dialog` - for dialog visibility state
- `customFields` - for custom field configuration

**❌ Never Use:**

- `selectedUser`, `selectedTicket`, `selectedTemplate` (module-specific names)
- `contactMenu`, `ticketFormDialog`, `didManageDialog` (module-specific dialog names)

### Return Object Structure

```typescript
return {
  // 1. Core Data (required)
  listManager,
  tableConfig,
  allTableColumns, // or TABLE_HEAD

  // 2. Grouped State (required)
  state: {
    selectedRecord,
    dialog,
    customFields,
    // ... module-specific state
  },

  // 3. Grouped Handlers (required)
  handlers: {
    handleNew,
    handleEdit,
    handleDelete,
    handleSubmit,
    onClose,
    // ... module-specific handlers
  },

  // 4. Utilities (required)
  t,

  // 5. Module-specific (optional)
  // ... any additional properties
};
```

---

## Form Hooks

### Standard Structure

All form hooks must follow this structure:

```typescript
import { useHandleForm } from 'src/hook/useHandleForm';
import { useAssigneeField } from 'src/hook/use-assignee-field';
import {
  addAuditFields,
  extractCustomFields,
  buildAssignedPayload,
  convertEmptyToNull,
} from 'src/utils/form-helpers';

export function useMyModuleForm({
  open,
  onClose,
  selectedUser,
  handleSubmitData,
  customFields,
}: FormHookConfig) {
  const { t } = useTranslate('translation');
  const loginApiData = useAppSelector(...);

  // 1. Form Management
  const { formKey, methods } = useHandleForm({
    formKey: 'module',
    selectedUser,
    customFields,
  });

  // 2. Assignee Field (if applicable)
  const { assigneeProps } = useAssigneeField({
    multiFieldAssign: selectedUser?.ModuleAssign,
    setValue: methods.setValue,
  });

  // 3. Form Submission
  const onSubmit = methods.handleSubmit(async (data) => {
    const customFldData = extractCustomFields(data);
    const assignedPayload = buildAssignedPayload(data.assignUsers);
    const auditFields = addAuditFields(!!selectedUser, loginApiData?.id);

    const payload = {
      ...data,
      ...customFldData,
      ...assignedPayload,
      ...auditFields,
    };

    handleSubmitData(convertEmptyToNull(payload), assignedPayload);
  });

  // 4. Return Standardized Structure
  return {
    formKey,
    methods,
    onSubmit,
    assigneeProps,
    t,
  };
}
```

---

## Shared Utilities

### Data Helpers (`src/utils/data-helpers.ts`)

```typescript
import {
  formatPhoneForApi,
  formatPhoneForDisplay,
  convertEmptyToNull,
  convertNullToEmpty,
  getUpdatedFields,
} from 'src/utils/data-helpers';

// Format phone for API submission
const apiPhone = formatPhoneForApi('+1234567890'); // '1234567890'

// Format phone for display
const displayPhone = formatPhoneForDisplay('1234567890'); // '+1234567890'

// Clean form data for API
const cleanData = convertEmptyToNull({ name: 'John', email: '' });
// { name: 'John', email: null }

// Prepare data for form
const formData = convertNullToEmpty({ name: 'John', email: null });
// { name: 'John', email: '' }

// Get only changed fields
const changes = getUpdatedFields(original, updated);
```

### Error Helpers (`src/utils/error-helpers.ts`)

```typescript
import { handleContactDuplicateError, handleAccountDuplicateError } from 'src/utils/error-helpers';

// In CRUD operations
try {
  return await createContact(data).unwrap();
} catch (err) {
  handleContactDuplicateError(err); // Throws standardized error
}
```

### Form Helpers (`src/utils/form-helpers.ts`)

```typescript
import { buildAssignedPayload, extractCustomFields, addAuditFields } from 'src/utils/form-helpers';

// Build assigned user/team payload
const assignedPayload = buildAssignedPayload(formData.assignUsers);

// Extract custom fields
const customFields = extractCustomFields(formData);

// Add audit fields
const auditFields = addAuditFields(isEdit, userId);
```

---

## Best Practices

### 1. Always Use Shared Hooks

✅ **Do:**

```typescript
const { assigneeProps } = useAssigneeField({
  multiFieldAssign: selectedUser?.Contactassign,
  setValue,
});
```

❌ **Don't:**

```typescript
const {
  _recordList,
  searchValue,
  isFetching,
  // ... duplicating useGetAssigneeList logic
} = useGetAssigneeList({ ... });
```

### 2. Use Standardized Property Names

✅ **Do:**

```typescript
state: {
  selectedRecord: uiState.selectedRecord,
  dialog: uiState.dialog,
}
```

❌ **Don't:**

```typescript
selectedTicket: uiState.selectedRecord,
ticketFormDialog: uiState.dialog,
```

### 3. Group Related Properties

✅ **Do:**

```typescript
return {
  listManager,
  tableConfig,
  state: { selectedRecord, dialog, customFields },
  handlers: { handleNew, handleEdit, handleDelete },
  t,
};
```

❌ **Don't:**

```typescript
return {
  listManager,
  tableConfig,
  selectedRecord,
  dialog,
  customFields,
  handleNew,
  handleEdit,
  handleDelete,
  t,
};
```

### 4. Use Shared Utilities

✅ **Do:**

```typescript
import { formatPhoneForApi } from 'src/utils/data-helpers';
const phone = formatPhoneForApi(formData.phone);
```

❌ **Don't:**

```typescript
const phone = formData.phone?.replace(/\+/g, '');
```

### 5. Handle Errors Consistently

✅ **Do:**

```typescript
try {
  return await createRecord(data).unwrap();
} catch (err) {
  handleContactDuplicateError(err);
}
```

❌ **Don't:**

```typescript
try {
  return await createRecord(data).unwrap();
} catch (err: any) {
  const msg = (err?.data?.message || '').toLowerCase();
  if (msg.includes('phone') && msg.includes('exists')) {
    throw new Error('PHONE_ALREADY_EXISTS');
  }
  // ... duplicated error parsing
}
```

---

## Examples

### Complete List Hook Example

See: `src/pages/accounts/hooks/use-account-list.ts`

### Complete Form Hook Example

See: `src/pages/contacts/hooks/use-contact-form.ts`

### Complete Component Example

See: `src/pages/accounts/components/account-list-view.tsx`

---

## Troubleshooting

### TypeScript Errors

**Problem:** `Property 'selectedTicket' does not exist`

**Solution:** Use standardized property name `selectedRecord`

```typescript
// ❌ Wrong
const { selectedTicket } = state;

// ✅ Correct
const { selectedRecord } = state;
```

**Problem:** `Cannot find module 'src/utils/data-helpers'`

**Solution:** Check import path is correct

```typescript
// ✅ Correct
import { formatPhoneForApi } from 'src/utils/data-helpers';
```

### Component Not Updating

**Problem:** Dialog not opening/closing

**Solution:** Ensure you're using the `dialog` property from state

```typescript
// ✅ Correct
const { dialog } = state;
return <Dialog open={dialog.value} onClose={dialog.onFalse} />;
```

### Duplicate Code

**Problem:** Repeating the same logic across modules

**Solution:** Extract to shared utility or hook

```typescript
// ✅ Create shared utility
export function mySharedLogic() { ... }

// Use in multiple modules
import { mySharedLogic } from 'src/utils/my-helpers';
```

---

## Migration Guide

### Migrating Existing Hooks

1. **Update Return Structure**

   ```typescript
   // Before
   return {
     selectedUser,
     contactMenu,
     handlers,
   };

   // After
   return {
     state: {
       selectedRecord,
       dialog,
     },
     handlers,
   };
   ```

2. **Update Component**

   ```typescript
   // Before
   const { selectedUser, contactMenu } = useMyHook();

   // After
   const { state } = useMyHook();
   const { selectedRecord, dialog } = state;
   ```

3. **Test Thoroughly**
   - Verify all CRUD operations work
   - Check dialog open/close functionality
   - Ensure no TypeScript errors

---

## Additional Resources

- **Type Definitions:** `src/types/hook-types.ts`
- **Shared Hooks:** `src/hook/list/`
- **Utilities:** `src/utils/`
- **Examples:** See any `use-*-list.ts` file

---

**For questions or issues, contact the development team.**
