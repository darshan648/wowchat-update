# Accounts List View Refactoring - Before & After

## Summary

**Original**: 555 lines  
**Refactored**: 320 lines  
**Reduction**: 235 lines (42% reduction)

---

## Key Changes

### 1. Removed Manual State Management

**Before:**

```typescript
const [_accountList, setAccountList] = useState<IAccount[]>([]);
const [loader, setLoader] = useState(false);
const [totalCount, setTotalCount] = useState(0);

const getAccountsListFunc = useCallback(async (params: any) => {
  filterAccount(params)
    .unwrap()
    .then((res) => {
      setResponseFunc(res);
      tableConfig.setLoader(false);
    })
    .catch(() => {
      tableConfig.setLoader(false);
    });
}, []);

useEffect(() => {
  getAccountsListFunc(tableConfig.queryParams);
}, [tableConfig.queryParams]);
```

**After:**

```typescript
const listManager = useListManager<IAccount>({
  moduleName: 'ACCOUNT',
  fetchFn: filterAccount,
  transformFn: createAccountTransform(getMediaUrl),
  tableConfig,
});

// Data, loading, and totalCount automatically managed
```

---

### 2. Simplified Import/Export

**Before** (~150 lines):

```typescript
const handleImportFile = async (file: any) => {
  if (!file) return;
  const fileName = file.file.name;

  try {
    const presignRes = await putPresignedMediaUrl({ fileName }).unwrap();
    const { url, mimeType, filePath } = presignRes;
    await uploadFileToGCS(file.file, url, mimeType);

    await importFile({
      filename: filePath,
      createdById: loginApiData?.id,
    })
      .unwrap()
      .then((res) => {
        // ... 50+ lines of error grouping and display
      });
  } catch (err) {
    toast.error(t('ACCOUNT_IMPORT_FAILED'));
  }
};

const handleExportFile = async () => {
  try {
    await exportFile({
      filters: tableConfig.queryParams.filters,
      globalSearch: tableConfig.queryParams.globalSearch,
    })
      .unwrap()
      .then((res) => {
        handleFileDownload(res.data.url);
        toast.success(t('ACCOUNT_EXPORT_SUCCESS'));
      });
  } catch (err) {
    toast.error(t('ACCOUNT_EXPORT_FAILED'));
  }
};
```

**After** (2 lines):

```typescript
onFileSelect={(file: any) => listManager.handleImport(file.file)}
onExportContact={listManager.handleExport}
```

---

### 3. Cleaner Data Transformation

**Before** (~80 lines in component):

```typescript
const setResponseFunc = async (res: { list: any[]; total: number }) => {
  tableConfig.setTotalCount(res.total);
  const updatedList = await Promise.all(
    res.list.map(async (item) => ({
      ...item,
      phone: item.phone && !item.phone.includes('+') ? `+${item.phone}` : (item.phone ?? ''),
      ProfileURL: await getProfileUrl(item.ProfileURL),
      assignUserListName: item.Companyassign.map((company: any) =>
        getAssigneName(
          company.assignedType === 'USER' ? company.assignedUser : company.assignedTeam,
          company.assignedType
        )
      ),
      customFields: item.customFields,
      Companyassign: item.Companyassign.map((company: any) => ({
        ...(company.assignedUser || {}),
        ...(company.assignedTeam || {}),
        assignedType: company.assignedType,
      })),
      ...item.customFields,
    }))
  );
  setAccountList(updatedList);
};
```

**After** (separate file, reusable):

```typescript
// In transform-account-data.ts
export function createAccountTransform(getMediaUrl: any) {
  return async function transformAccountData(item: IAccount): Promise<IAccount> {
    // Clean, reusable transformation logic
    // Uses shared utilities from hooks/list
  };
}

// In component
transformFn: createAccountTransform(getMediaUrl),
```

---

### 4. Simplified Error Handling

**Before** (repeated in multiple places):

```typescript
catch (err: any) {
  const errorMessage = err?.data?.message || err?.data?.error || err?.message || '';
  const msg = errorMessage.toLowerCase();

  if (msg.includes('phone') && msg.includes('exists')) {
    toast.error(t('PHONE_ALREADY_EXISTS'));
  } else if (msg.includes('email') && msg.includes('exists')) {
    toast.error(t('EMAIL_ALREADY_EXISTS'));
  } else {
    toast.error(t('ACCOUNT_CREATION_FAILED'));
  }
}
```

**After** (handled by hook):

```typescript
// Error handling is automatic in useListManager
// Custom errors can be added via customErrorMap
```

---

### 5. Removed Duplicate Code

**Eliminated:**

- Manual data fetching logic (~50 lines)
- Manual error handling (~40 lines)
- Import file upload logic (~60 lines)
- Export file download logic (~20 lines)
- Error grouping and display (~50 lines)
- Profile URL fetching (~15 lines)
- Phone number formatting (~5 lines)

**Total removed:** ~240 lines of duplicated code

---

## File Structure

### Before

```
account-list-view.tsx (555 lines)
├── All logic in one file
├── Duplicated transformation
├── Duplicated error handling
└── Duplicated import/export
```

### After

```
account-list-view-refactored.tsx (320 lines)
├── Clean component logic
└── Uses shared hooks

utils/transform-account-data.ts (53 lines)
└── Reusable transformation

hooks/list/ (shared across all modules)
├── use-list-manager.ts
├── use-list-data.ts
├── use-list-crud.ts
├── use-list-import-export.ts
└── list-utils.ts
```

---

## Benefits Achieved

### Code Quality

✅ **Single Responsibility** - Component focuses on UI, hooks handle data  
✅ **DRY Principle** - No duplicated logic  
✅ **Testability** - Easier to test isolated functions  
✅ **Maintainability** - Changes in one place affect all lists

### Developer Experience

✅ **Faster Development** - New list views take minutes, not hours  
✅ **Consistent Patterns** - Same approach across all modules  
✅ **Better TypeScript** - Full type safety with generics  
✅ **Self-Documenting** - Clear, readable code

### User Experience

✅ **Consistent Behavior** - Same UX across all list views  
✅ **Better Error Messages** - Centralized, translated errors  
✅ **Reliable Import/Export** - Tested, reusable logic

---

## Migration Steps

1. **Create transformation function** (if needed)

   ```typescript
   // utils/transform-{module}-data.ts
   export function createModuleTransform(getMediaUrl: any) {
     return async function transformData(item: IModule): Promise<IModule> {
       // transformation logic
     };
   }
   ```

2. **Replace manual hooks with useListManager**

   ```typescript
   const listManager = useListManager({
     moduleName: 'MODULE',
     fetchFn: filterModule,
     importFn: importModule,
     exportFn: exportModule,
     transformFn: createModuleTransform(getMediaUrl),
     tableConfig,
   });
   ```

3. **Update JSX to use listManager**

   ```typescript
   <TableCustom
     data={listManager.data}
     isLoading={listManager.isLoading}
     onFileSelect={(file) => listManager.handleImport(file.file)}
     onExportContact={listManager.handleExport}
     {...tableConfig}
   />
   ```

4. **Remove old code**

   - Delete manual state management
   - Delete manual data fetching
   - Delete import/export handlers
   - Delete error handling code

5. **Test thoroughly**
   - Verify list loads correctly
   - Test CRUD operations
   - Test import/export
   - Verify error messages

---

## Next Steps

Apply this same pattern to:

- [ ] Contacts list view
- [ ] Tickets list view
- [ ] Campaigns list view
- [ ] Users list view
- [ ] Channels list view
- [ ] Tenants list view

**Each refactoring should take 30-60 minutes following this pattern.**
