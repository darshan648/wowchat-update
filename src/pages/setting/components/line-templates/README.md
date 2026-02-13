# Line Templates Module

## Overview

The Line Templates module manages LINE messaging templates within the Settings module. It provides functionality for creating, editing, listing, and syncing LINE templates with support for multiple template types (image, video, carousel).

## Architecture

This module follows a clean architecture pattern with clear separation of concerns:

```
line-templates/
├── views/          # Page-level components
├── sections/       # Major UI sections (reusable across views)
├── components/     # Smaller, focused UI components
├── hooks/          # Business logic and state management
├── types/          # TypeScript type definitions
└── utils/          # Pure utility functions
```

## Folder Structure

### `/views`

Page-level components that compose sections and handle routing.

- `line-template-add-view.tsx` - Add template page
- `line-template-edit-view.tsx` - Edit template page

### `/sections`

Major UI sections that can be reused across different views.

- `template-type-selector.tsx` - Content type selector (image/video/carousel)
- `template-form-section.tsx` - Main form section
- `template-preview-section.tsx` - Template preview section

### `/components`

Smaller, focused UI components organized by feature.

#### `/components/forms`

Form components for different template types:

- `image-video-form.tsx` - Image/Video template form
- `carousel-form.tsx` - Carousel template form
- `card-template-form.tsx` - Card template form

#### `/components/shared`

Reusable UI components:

- `template-card.tsx` - Template card display
- `template-modal.tsx` - Template modal dialog
- `image-upload-modal.tsx` - Image upload modal
- `action-buttons.tsx` - Reusable action buttons

#### `/components/list`

List-related components:

- `line-template-list.tsx` - Template list view
- `sync-template-form.tsx` - Sync template form

### `/hooks`

Custom React hooks for business logic and state management.

- `use-line-template-list.ts` - List management (CRUD, pagination, filtering)
- `use-line-template-form.ts` - Form state and submission logic
- `use-template-actions.ts` - Action management (add/remove/update)
- `use-template-validation.ts` - Validation logic

### `/types`

TypeScript type definitions.

- `line-template.types.ts` - All type definitions for the module

### `/utils`

Pure utility functions.

- `template-constants.ts` - Constants and configuration
- `template-validators.ts` - Validation functions
- `template-transformers.ts` - Data transformation utilities

## Key Patterns

### 1. Separation of Concerns

**Logic in Hooks:**

```typescript
// ✅ Good: Logic in hook
const { formData, handleSubmit, errors } = useLineTemplateForm({ mode: 'add' });

// ❌ Bad: Logic in component
const [formData, setFormData] = useState({});
const handleSubmit = async () => {
  /* complex logic */
};
```

**Rendering in Components:**

```typescript
// ✅ Good: Component focuses on rendering
export function TemplateForm() {
  const form = useLineTemplateForm({ mode: 'add' });
  return <form onSubmit={form.handleSubmit}>...</form>;
}
```

### 2. Code Reuse

**Shared Hooks:**

```typescript
// Same hook used in both add and edit
const form = useLineTemplateForm({
  mode: 'add', // or 'edit'
  initialData: template,
});
```

**Shared Components:**

```typescript
// Template type selector used in both add and edit views
<TemplateTypeSelector
  value={contentType}
  onChange={handleTypeChange}
/>
```

### 3. Type Safety

All components and hooks use TypeScript for type safety:

```typescript
import type { TemplateFormData, TemplateFormErrors } from '../types/line-template.types';

function useLineTemplateForm(props: UseLineTemplateFormProps): UseLineTemplateFormReturn {
  // Implementation
}
```

## Usage Examples

### Creating a New Template

```typescript
import { useLineTemplateForm } from '../hooks/use-line-template-form';
import { TemplateTypeSelector } from '../sections/template-type-selector';

export function AddTemplateView() {
  const form = useLineTemplateForm({ mode: 'add' });

  return (
    <form onSubmit={form.handleSubmit}>
      <TemplateTypeSelector
        value={form.formData.contentType}
        onChange={(type) => form.handleFieldChange('contentType', type)}
      />
      {/* Render appropriate form based on content type */}
    </form>
  );
}
```

### Editing a Template

```typescript
export function EditTemplateView() {
  const { id } = useParams();
  const [template, setTemplate] = useState(null);

  const form = useLineTemplateForm({
    mode: 'edit',
    initialData: template
  });

  // Load template data...

  return <form onSubmit={form.handleSubmit}>...</form>;
}
```

### Managing Actions

```typescript
import { useTemplateActions } from '../hooks/use-template-actions';

export function ActionManager() {
  const {
    actions,
    addAction,
    removeAction,
    handleActionTextChange,
  } = useTemplateActions({
    initialActions: formData.actions,
    onChange: (actions) => handleFieldChange('actions', actions),
  });

  return (
    <>
      {actions.map((action, index) => (
        <ActionField
          key={index}
          action={action}
          onChange={(text) => handleActionTextChange(index, text)}
          onRemove={() => removeAction(index)}
        />
      ))}
      <Button onClick={addAction}>Add Action</Button>
    </>
  );
}
```

## Validation

Validation is centralized in the `use-template-validation` hook:

```typescript
const { validateField, validateForm, isValid } = useTemplateValidation();

// Validate single field
const error = validateField('itemName', value);

// Validate entire form
const errors = validateForm(formData);
if (isValid(errors)) {
  // Submit form
}
```

## Data Transformation

Data transformation utilities handle conversion between form data and API payloads:

```typescript
import { formDataToApiPayload, apiResponseToFormData } from '../utils/template-transformers';

// Form to API
const payload = formDataToApiPayload(formData, 'create');

// API to Form
const formData = apiResponseToFormData(apiResponse);
```

## Best Practices

1. **Keep Components Small**: Components should be < 200 lines
2. **Extract Logic to Hooks**: Business logic belongs in hooks, not components
3. **Use TypeScript**: Always define types for props and return values
4. **Validate Early**: Validate on field change, not just on submit
5. **Reuse Code**: Use shared hooks and components
6. **Document Complex Logic**: Add comments for non-obvious code
7. **Handle Errors**: Always handle and display errors appropriately

## Testing

(To be implemented)

## Future Enhancements

- [ ] Add unit tests for hooks
- [ ] Add integration tests for forms
- [ ] Implement template preview
- [ ] Add template duplication feature
- [ ] Implement bulk operations
- [ ] Add template analytics

## Related Modules

- **WhatsApp Templates**: Similar module for WhatsApp templates
- **Lifecycle**: Reference implementation for module structure
- **Billing**: Another well-structured module

## Maintenance

When adding new features:

1. Add types to `types/line-template.types.ts`
2. Add constants to `utils/template-constants.ts`
3. Add validation to `utils/template-validators.ts`
4. Create hooks for business logic
5. Create components for UI
6. Update this README
