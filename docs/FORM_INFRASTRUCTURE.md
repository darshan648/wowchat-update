# Form Infrastructure System

A comprehensive, reusable form system for building consistent, maintainable forms across the application.

## 📚 Table of Contents

- [Overview](#overview)
- [Components](#components)
- [Quick Start](#quick-start)
- [Detailed Usage](#detailed-usage)
- [Field Types](#field-types)
- [Examples](#examples)
- [Migration Guide](#migration-guide)
- [Best Practices](#best-practices)

---

## Overview

This form infrastructure provides a complete solution for building forms with:

- ✅ **60-70% less code** compared to manual form implementation
- ✅ **Consistent UI/UX** across all forms
- ✅ **JSON-driven configuration** for easy maintenance
- ✅ **Type-safe** with TypeScript
- ✅ **Reusable components** for common patterns
- ✅ **Built-in validation** and error handling

### Architecture

```
┌─────────────────────────────────────────┐
│         FormDrawer (Wrapper)            │
│  ┌───────────────────────────────────┐  │
│  │     Form (react-hook-form)        │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │   FieldRenderer (Switch)    │  │  │
│  │  │   - text, email, phone      │  │  │
│  │  │   - select, autocomplete    │  │  │
│  │  │   - date, time, datetime    │  │  │
│  │  │   - editor, custom          │  │  │
│  │  └─────────────────────────────┘  │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │   DialogActions (Buttons)   │  │  │
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

---

## Components

### 1. FormDrawer

**Location**: `src/components/form-drawer/form-drawer.tsx`

Common wrapper for all forms using RightDrawer.

**Features**:

- Automatic form reset on close
- Built-in loading states
- Integrated action buttons
- Consistent layout

**Props**:

```typescript
interface FormDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  methods: UseFormReturn<any>;
  onSubmit: (data: any) => void | Promise<void>;
  children: ReactNode;
  isLoading?: boolean;
  isSubmitting?: boolean;
  isEdit?: boolean;
  submitText?: string;
  cancelText?: string;
  formId?: string;
  customActions?: ReactNode;
  footer?: ReactNode;
}
```

---

### 2. FieldRenderer

**Location**: `src/components/field-renderer/field-renderer.tsx`

Universal field renderer using switch-case pattern.

**Features**:

- Supports 15+ field types
- Conditional rendering
- Grid layout support
- Custom component integration

**Props**:

```typescript
interface FieldRendererProps {
  field: FieldConfig;
  control: Control<any>;
  formValues?: any;
}
```

---

### 3. DialogActions

**Location**: `src/components/dialogs/dialog-actions.tsx`

Standardized Cancel/Save buttons.

**Features**:

- Auto-detects CREATE vs SAVE text
- Loading states
- Disabled states
- Custom actions support

**Props**:

```typescript
interface DialogActionsProps {
  onCancel: () => void;
  onSubmit?: () => void;
  submitText?: string;
  cancelText?: string;
  isSubmitting?: boolean;
  isEdit?: boolean;
  submitFormId?: string;
  disabled?: boolean;
  customActions?: ReactNode;
}
```

---

### 4. Form Utilities

**Location**: `src/utils/form-helpers.ts`

Shared utility functions for form data processing.

**Functions**:

- `buildAssignedPayload()` - Extract user/team assignments
- `extractCustomFields()` - Extract custom fields (cf\_\*)
- `addAuditFields()` - Add created/modified by fields
- `formatPhoneNumber()` - Format phone numbers
- `convertEmptyToNull()` - Convert empty strings to null
- `convertNullToString()` - Convert null to empty strings

---

## Quick Start

### Step 1: Create Field Configuration

```typescript
// src/pages/your-module/config/your-form.config.ts
import type { FormSection } from 'src/types/form-config.types';

export const yourFormConfig: FormSection[] = [
  {
    title: 'Basic Information',
    fields: [
      {
        name: 'name',
        label: 'NAME',
        type: 'text',
        required: true,
        placeholder: 'Enter name',
      },
      {
        name: 'email',
        label: 'EMAIL',
        type: 'email',
        required: false,
        gridSize: { xs: 12, md: 6 },
      },
      {
        name: 'phone',
        label: 'PHONE',
        type: 'phone',
        required: false,
        gridSize: { xs: 12, md: 6 },
      },
    ],
  },
];
```

### Step 2: Create Form Component

```typescript
// src/pages/your-module/components/your-form.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';
import { buildAssignedPayload, extractCustomFields, addAuditFields } from 'src/utils/form-helpers';

import { yourFormConfig } from '../config/your-form.config';

export function YourForm({ open, onClose, selectedRecord, handleSubmitData }) {
  const methods = useForm({
    resolver: zodResolver(yourSchema),
    defaultValues: yourDefaultValues,
  });

  const onSubmit = async (data) => {
    // Use form utilities
    const assignedPayload = buildAssignedPayload(data.assignUsers);
    const customFields = extractCustomFields(data);
    const auditFields = addAuditFields(!!selectedRecord?.id, userId);

    const payload = {
      ...data,
      customFields,
      ...auditFields,
    };

    handleSubmitData(payload, assignedPayload);
  };

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title={selectedRecord ? 'Edit Record' : 'Create Record'}
      methods={methods}
      onSubmit={onSubmit}
      isEdit={!!selectedRecord}
    >
      {yourFormConfig.map((section) => (
        <div key={section.title}>
          <h3>{section.title}</h3>
          <FieldsRenderer
            fields={section.fields}
            control={methods.control}
            useGrid
          />
        </div>
      ))}
    </FormDrawer>
  );
}
```

---

## Field Types

### Supported Types

| Type                | Description                   | Example                |
| ------------------- | ----------------------------- | ---------------------- |
| `text`              | Single-line text input        | Name, Title            |
| `email`             | Email input with validation   | Email address          |
| `number`            | Numeric input                 | Age, Quantity          |
| `phone`             | Phone number with formatting  | Phone number           |
| `textarea`          | Multi-line text input         | Description, Notes     |
| `select`            | Dropdown selection            | Status, Priority       |
| `multiSelect`       | Multiple selection dropdown   | Tags, Categories       |
| `autocomplete`      | Searchable dropdown           | Country, City          |
| `multiAutocomplete` | Multiple searchable selection | Skills, Interests      |
| `checkbox`          | Boolean checkbox              | Active, Enabled        |
| `switch`            | Toggle switch                 | On/Off                 |
| `date`              | Date picker                   | Birth date, Due date   |
| `time`              | Time picker                   | Start time, End time   |
| `datetime`          | Date and time picker          | Created at, Updated at |
| `editor`            | Rich text editor              | Content, Description   |
| `custom`            | Custom component              | Specialized fields     |

---

## Examples

### Example 1: Simple Text Fields

```typescript
{
  name: 'firstName',
  label: 'FIRST_NAME',
  type: 'text',
  required: true,
  placeholder: 'Enter first name',
}
```

### Example 2: Select with Options

```typescript
{
  name: 'status',
  label: 'STATUS',
  type: 'select',
  required: true,
  options: [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
  ],
}
```

### Example 3: Grid Layout

```typescript
{
  name: 'city',
  label: 'CITY',
  type: 'text',
  gridSize: { xs: 12, md: 6 }, // Half width on medium+ screens
}
```

### Example 4: Conditional Field

```typescript
{
  name: 'otherReason',
  label: 'OTHER_REASON',
  type: 'textarea',
  condition: (formValues) => formValues.reason === 'other',
}
```

### Example 5: Custom Component

```typescript
{
  name: 'assignUsers',
  label: 'ASSIGNED_TO',
  type: 'custom',
  component: MultiSelectAutocomplete,
  componentProps: {
    options: userList,
    placeholder: '+ Recipients',
  },
}
```

---

## Migration Guide

### Before (Manual Implementation)

```typescript
// 200+ lines of code
export function OldForm({ open, onClose, selectedUser }) {
  const methods = useForm({...});
  const { reset, handleSubmit } = methods;

  const onCloseHandler = () => {
    onClose();
    reset();
  };

  const onSubmit = handleSubmit(async (data) => {
    // 30+ lines of data processing
    const assignedUserIds = data.assignUsers
      ?.filter((u) => u.assignedType === 'USER')
      .map((u) => u.id) ?? [];
    // ... more processing
  });

  return (
    <RightDrawer open={open} onClose={onCloseHandler} title="...">
      <Form methods={methods} onSubmit={onSubmit}>
        <Box sx={{ my: 2 }}>
          <Field.Text name="name" label="Name" />
        </Box>
        <Box sx={{ my: 2 }}>
          <Field.Text name="email" label="Email" />
        </Box>
        {/* 50+ more fields */}

        <Box sx={{ display: 'flex', justifyContent: 'end', my: 2 }}>
          <Button onClick={onCloseHandler}>Cancel</Button>
          <Button type="submit">Save</Button>
        </Box>
      </Form>
    </RightDrawer>
  );
}
```

### After (Using Infrastructure)

```typescript
// 80-100 lines of code
import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';
import { buildAssignedPayload, extractCustomFields } from 'src/utils/form-helpers';
import { formConfig } from './config';

export function NewForm({ open, onClose, selectedUser }) {
  const methods = useForm({...});

  const onSubmit = async (data) => {
    // 3 lines of data processing
    const assignedPayload = buildAssignedPayload(data.assignUsers);
    const customFields = extractCustomFields(data);
    // ... submit
  };

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title="Form Title"
      methods={methods}
      onSubmit={onSubmit}
      isEdit={!!selectedUser}
    >
      <FieldsRenderer
        fields={formConfig.fields}
        control={methods.control}
        useGrid
      />
    </FormDrawer>
  );
}
```

**Savings**: 120+ lines removed (60% reduction)

---

## Best Practices

### 1. Use JSON Configuration

✅ **Do**: Define fields in separate config files

```typescript
// config/account-form.config.ts
export const accountFormConfig = [...]
```

❌ **Don't**: Define fields inline in component

```typescript
// Inside component
const fields = [{ name: 'email', ... }]
```

### 2. Use Form Utilities

✅ **Do**: Use shared utilities

```typescript
const assignedPayload = buildAssignedPayload(data.assignUsers);
```

❌ **Don't**: Duplicate logic

```typescript
const assignedUserIds =
  data.assignUsers?.filter((u) => u.assignedType === 'USER').map((u) => u.id) ?? [];
```

### 3. Use FormDrawer

✅ **Do**: Use FormDrawer wrapper

```typescript
<FormDrawer {...props}>
  <FieldsRenderer fields={fields} />
</FormDrawer>
```

❌ **Don't**: Use RightDrawer directly

```typescript
<RightDrawer {...props}>
  <Form>
    <Field.Text ... />
    {/* manual buttons */}
  </Form>
</RightDrawer>
```

### 4. Group Related Fields

✅ **Do**: Use sections

```typescript
{
  title: 'Contact Information',
  fields: [email, phone, address]
}
```

❌ **Don't**: Flat field list

```typescript
fields: [name, email, phone, status, ...]
```

### 5. Use Grid Layout

✅ **Do**: Specify grid sizes

```typescript
{
  name: 'city',
  gridSize: { xs: 12, md: 6 }
}
```

❌ **Don't**: Manual Grid wrapping

```typescript
<Grid size={{ xs: 12, md: 6 }}>
  <Field.Text name="city" />
</Grid>
```

---

## File Structure

```
src/
├── components/
│   ├── dialogs/
│   │   └── dialog-actions.tsx          # Action buttons
│   ├── field-renderer/
│   │   └── field-renderer.tsx          # Field renderer
│   └── form-drawer/
│       └── form-drawer.tsx             # Form wrapper
├── types/
│   └── form-config.types.ts            # Type definitions
├── utils/
│   └── form-helpers.ts                 # Utility functions
└── pages/
    └── [module]/
        ├── components/
        │   └── [module]-form.tsx       # Form component
        └── config/
            └── [module]-form.config.ts # Field configuration
```

---

## API Reference

### FieldConfig

```typescript
interface FieldConfig {
  name: string;                    // Field name (required)
  label: string;                   // Field label (required)
  type: FieldType;                 // Field type (required)
  required?: boolean;              // Is field required?
  disabled?: boolean;              // Is field disabled?
  placeholder?: string;            // Placeholder text
  helperText?: string;             // Helper text
  defaultValue?: any;              // Default value
  options?: Array<{...}>;          // Options for select/autocomplete
  min?: number;                    // Min value (number fields)
  max?: number;                    // Max value (number fields)
  gridSize?: {...};                // Grid layout
  condition?: (values) => boolean; // Conditional rendering
  component?: ComponentType;       // Custom component
  componentProps?: {...};          // Custom component props
}
```

---

## Contributing

When adding new field types:

1. Add type to `FieldType` in `form-config.types.ts`
2. Add case to switch statement in `field-renderer.tsx`
3. Update this README with examples
4. Add tests for the new field type

---

## Support

For questions or issues:

1. Check this README
2. Review existing form implementations
3. Contact the development team

---

## Changelog

### v1.0.0 (2026-01-09)

- ✅ Initial release
- ✅ FormDrawer component
- ✅ FieldRenderer with 15+ field types
- ✅ DialogActions component
- ✅ Form utilities (6 functions)
- ✅ JSON-based configuration
- ✅ TypeScript support
