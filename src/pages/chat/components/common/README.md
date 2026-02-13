# Chat Common Components

This folder contains shared components used across both header and nav modules in the chat system.

## Structure

```
common/
├── avatar/
│   ├── assignee-avatars.tsx    # Unified avatar group display
│   └── index.ts
├── assignee/
│   ├── assignee-selector.tsx   # Unified assignee selection
│   └── index.ts
├── timer/
│   ├── whatsapp-timer.tsx      # WhatsApp message timer
│   └── index.ts
├── types/
│   ├── avatar.types.ts         # Avatar component types
│   ├── assignee.types.ts       # Assignee component types
│   └── index.ts
└── index.ts
```

## Components

### AssigneeAvatars
Displays a group of user avatars with fallback initials.
- **Sizes**: small (20px), medium (30px), large (40px)
- **Features**: ProfileURL fallback, name initials, configurable max count
- **Usage**: Header actions, nav items, assignee displays

### AssigneeSelector  
Autocomplete component for selecting assignees with search.
- **Features**: User/team search, avatar display, pagination
- **API**: Uses `useGetAssigneeList` hook
- **Usage**: Header menu, nav filters, assignment dialogs

### WhatsAppTimer
Displays time since last WhatsApp message.
- **Variants**: desktop, mobile, inline
- **Conditional**: Only shows for WhatsApp channels with messages
- **Usage**: Header actions, nav items, mobile menus

## Benefits

- **Code Reduction**: ~200 lines of duplicate code eliminated
- **Consistency**: Single source of truth for shared logic
- **Maintainability**: Changes in one place affect all usages
- **Reusability**: Components available across entire chat module
- **Type Safety**: Shared TypeScript interfaces

## Usage

```tsx
import { AssigneeAvatars, AssigneeSelector, WhatsAppTimer } from '../common';

// Avatar display
<AssigneeAvatars 
  selectedAssignee={assignees} 
  size="medium" 
  max={3} 
/>

// Assignee selection
<AssigneeSelector
  selectedAssignee={selected}
  onAssigneeChange={handleChange}
  size="small"
/>

// Timer display  
<WhatsAppTimer 
  participants={conversation}
  variant="desktop"
/>
```

## Migration Notes

### From Header Components
- `chat-header-assignee-avatars.tsx` → `AssigneeAvatars`
- `chat-header-whatsapp-timer.tsx` → `WhatsAppTimer`

### From Nav Components  
- `assignee-selector.tsx` → `AssigneeSelector`
- `chat-nav-avatar.tsx` → Use `AssigneeAvatars` instead

### Import Updates
```tsx
// Old
import { ChatHeaderAssigneeAvatars } from '../header/components/shared';

// New  
import { AssigneeAvatars } from '../common';
```