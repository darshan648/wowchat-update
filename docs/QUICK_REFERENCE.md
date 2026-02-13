# Quick Reference: List & Form Hooks

**Quick lookup for common patterns and utilities**

---

## 📋 List Hook Template

```typescript
export function useMyModuleList() {
  const { t } = useTranslate('translation');
  const [createRecord] = useCreateRecordMutation();
  const [updateRecord] = useUpdateRecordMutation();
  const [deleteRecord] = useDeleteRecordMutation();

  const baseColumns = useMemo(() => getColumns(t), [t]);
  const { customFieldColumns } = useCustomFieldColumns('MODULE');
  const allTableColumns = useMemo(
    () => [...baseColumns, ...customFieldColumns],
    [baseColumns, customFieldColumns]
  );

  const tableConfig = useTableConfig({
    moduleName: 'MODULE',
    fields: allTableColumns.map((col) => col.id),
  });

  const listManager = useListManager({
    moduleName: 'MODULE',
    fetchFn: async (params) => await fetchRecords(params).unwrap(),
    tableConfig,
  });

  const uiState = useListUiState();

  const crud = useListCrud({
    listManager,
    createFn: async (data) => await createRecord(data).unwrap(),
    updateFn: async (id, data) => await updateRecord({ id, ...data }).unwrap(),
    deleteFn: async (ids) => await deleteRecord(ids).unwrap(),
  });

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
      handleEdit: (id) => {
        /* ... */
      },
      handleDelete: crud.handleDeleteRecords,
    },
    t,
  };
}
```

---

## 📝 Form Hook Template

```typescript
export function useMyModuleForm({
  open,
  onClose,
  selectedUser,
  handleSubmitData,
  customFields,
}) {
  const { t } = useTranslate('translation');
  const loginApiData = useAppSelector(...);

  const { formKey, methods } = useHandleForm({
    formKey: 'module',
    selectedUser,
    customFields,
  });

  const { assigneeProps } = useAssigneeField({
    multiFieldAssign: selectedUser?.ModuleAssign,
    setValue: methods.setValue,
  });

  const onSubmit = methods.handleSubmit(async (data) => {
    const payload = {
      ...data,
      ...extractCustomFields(data),
      ...buildAssignedPayload(data.assignUsers),
      ...addAuditFields(!!selectedUser, loginApiData?.id),
    };

    handleSubmitData(convertEmptyToNull(payload));
  });

  return { formKey, methods, onSubmit, assigneeProps, t };
}
```

---

## 🛠️ Common Utilities

### Data Helpers

```typescript
import {
  formatPhoneForApi, // Remove + prefix
  formatPhoneForDisplay, // Add + prefix
  convertEmptyToNull, // '' → null
  convertNullToEmpty, // null → ''
  getUpdatedFields, // Get changed fields only
} from 'src/utils/data-helpers';
```

### Form Helpers

```typescript
import {
  buildAssignedPayload, // Build assigned user/team data
  extractCustomFields, // Get cf_* fields
  addAuditFields, // Add createdById/modifiedById
} from 'src/utils/form-helpers';
```

### Error Helpers

```typescript
import { handleContactDuplicateError, handleAccountDuplicateError } from 'src/utils/error-helpers';

try {
  await createRecord(data).unwrap();
} catch (err) {
  handleContactDuplicateError(err);
}
```

---

## 📦 Standard Return Structure

```typescript
return {
  // Core (required)
  listManager,
  tableConfig,
  allTableColumns, // or TABLE_HEAD

  // State (required, grouped)
  state: {
    selectedRecord, // ✅ Always use this name
    dialog, // ✅ Always use this name
    customFields,
    // ... module-specific
  },

  // Handlers (required, grouped)
  handlers: {
    handleNew,
    handleEdit,
    handleDelete,
    handleSubmit,
    onClose,
    // ... module-specific
  },

  // Utilities (required)
  t,
};
```

---

## ✅ Property Naming Standards

| Type          | Use              | Don't Use                                            |
| ------------- | ---------------- | ---------------------------------------------------- |
| Selected Item | `selectedRecord` | `selectedUser`, `selectedTicket`, `selectedTemplate` |
| Dialog State  | `dialog`         | `contactMenu`, `ticketFormDialog`, `didManageDialog` |
| Custom Fields | `customFields`   | `customFieldList`, `fields`                          |

---

## 🎯 Component Usage

```typescript
export function MyListView() {
  const { listManager, tableConfig, allTableColumns, state, handlers, t } = useMyList();

  // Destructure state
  const { selectedRecord, dialog, customFields } = state;

  return (
    <>
      <TableCustom
        columns={allTableColumns}
        data={listManager.data}
        actionButtonHandler={handlers.handleNew}
        handleEditContact={handlers.handleEdit}
        handleDeleteRecords={handlers.handleDelete}
        {...tableConfig}
      />

      {dialog.value && (
        <MyForm
          open={dialog.value}
          onClose={dialog.onFalse}
          selectedUser={selectedRecord}
          handleSubmitData={handlers.handleSubmit}
          customFields={customFields}
        />
      )}
    </>
  );
}
```

---

## 🔍 Common Patterns

### Error Handling in CRUD

```typescript
const crud = useListCrud({
  listManager,
  createFn: async (data) => {
    try {
      return await createRecord(data).unwrap();
    } catch (err) {
      handleContactDuplicateError(err);
    }
  },
  customErrorMap: {
    PHONE_ALREADY_EXISTS: t('PHONE_ALREADY_EXISTS'),
    EMAIL_ALREADY_EXISTS: t('EMAIL_ALREADY_EXISTS'),
  },
});
```

### Data Transformation

```typescript
const transformFn = useMemo(() => createTransform(getMediaUrl), [getMediaUrl]);

const listManager = useListManager({
  // ...
  transformFn,
});
```

### Custom Edit Handler

```typescript
const handleEditRecord = (id: string) => {
  const record = listManager.data?.find((r: any) => r.id === id);
  if (record) uiState.handleEdit(record);
};
```

---

## 🚨 Common Mistakes

### ❌ Wrong

```typescript
// Module-specific names
selectedTicket: uiState.selectedRecord,
ticketFormDialog: uiState.dialog,

// Flat structure
return {
  listManager,
  selectedRecord,
  dialog,
  handleNew,
  handleEdit,
};

// Duplicated logic
const phone = formData.phone?.replace(/\+/g, '');
```

### ✅ Correct

```typescript
// Standard names
selectedRecord: uiState.selectedRecord,
dialog: uiState.dialog,

// Grouped structure
return {
  listManager,
  state: { selectedRecord, dialog },
  handlers: { handleNew, handleEdit },
};

// Shared utility
const phone = formatPhoneForApi(formData.phone);
```

---

## 📚 Quick Links

- **Full Guide:** `docs/DEVELOPER_GUIDE.md`
- **Type Definitions:** `src/types/hook-types.ts`
- **Examples:**
  - List: `src/pages/accounts/hooks/use-account-list.ts`
  - Form: `src/pages/contacts/hooks/use-contact-form.ts`
  - Component: `src/pages/accounts/components/account-list-view.tsx`

---

**Keep this handy while developing!** 📌
