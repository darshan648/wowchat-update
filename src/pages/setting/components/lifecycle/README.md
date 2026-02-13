# Lifecycle Module

This module manages lifecycle stages for contacts in the CRM system.

## Folder Structure

````
lifecycle/
├── components/           # Reusable UI components
│   ├── stage-card.tsx           # Individual stage card with drag & drop
│   └── confirmation-dialogs.tsx # Delete and toggle confirmation dialogs
├── hooks/               # Custom hooks for business logic
│   ├── use-lifecycle-manager.ts # Main hook for lifecycle CRUD operations
│   ├── use-drag-drop.ts         # Drag and drop functionality
│   └── use-lifecycle-dialogs.ts # Dialog state management
├── sections/            # Page sections/layouts
│   ├── header-section.tsx       # Header with toggle switch
│   └── stage-section.tsx        # Section for active/lost stages
├── types/               # TypeScript type definitions
│   └── lifecycle.types.ts       # Lifecycle-related types
├── utils/               # Utility functions
│   └── lifecycle.utils.ts       # Helper functions for data transformation
├── lifecycle-view.tsx   # Main view component
└── index.ts            # Public exports

## Architecture

### Separation of Concerns

1. **Business Logic (Hooks)**
   - `use-lifecycle-manager.ts`: Handles all CRUD operations, API calls, and state management
   - `use-drag-drop.ts`: Manages drag and drop reordering logic
   - `use-lifecycle-dialogs.ts`: Manages dialog open/close states

2. **Rendering Logic (Components)**
   - `lifecycle-view.tsx`: Main composition component, delegates all logic to hooks
   - `stage-section.tsx`: Renders a section of stages (active or lost)
   - `stage-card.tsx`: Renders individual stage with editing capabilities
   - `header-section.tsx`: Renders header with toggle switch
   - `confirmation-dialogs.tsx`: Reusable confirmation dialogs

3. **Utilities**
   - `lifecycle.utils.ts`: Pure functions for data transformation and validation

### Key Features

- **Drag & Drop**: Reorder stages within their type (active/lost)
- **CRUD Operations**: Create, read, update, and delete lifecycle stages
- **Default Stage**: Set a default stage for active stages
- **Toggle Visibility**: Show/hide lifecycle stages across the application
- **Validation**: Ensure data integrity (single default, no empty names, etc.)

### Data Flow

1. `lifecycle-view.tsx` uses hooks to get state and actions
2. User interactions trigger hook methods
3. Hooks update state and make API calls
4. State changes trigger re-renders
5. Components receive updated props and re-render

## Usage

```tsx
import { LifecycleView } from 'src/pages/setting/components/lifecycle';

// Use in your page
<LifecycleView />
````

## Benefits of This Structure

1. **Reusability**: Hooks can be reused in other components if needed
2. **Testability**: Business logic in hooks can be tested independently
3. **Maintainability**: Clear separation makes code easier to understand and modify
4. **Type Safety**: Centralized types ensure consistency
5. **Performance**: Optimized with proper memoization and change detection
