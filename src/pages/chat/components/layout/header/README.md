# Chat Header Module

## Overview

The chat header module provides a comprehensive, responsive header component for the chat interface. It displays contact information, conversation status, lifecycle stages, and provides various action buttons for managing conversations.

---

## File Structure

```
header/
├── components/                              # Child components
│   ├── shared/                              # Shared/reusable components
│   │   ├── chat-header-assignee-avatars.tsx # Reusable assignee avatars
│   │   └── chat-header-whatsapp-timer.tsx   # Reusable WhatsApp timer
│   ├── chat-header-assignee-menu.tsx        # Assignee selection popover
│   ├── chat-header-confirm-dialog.tsx       # Delete confirmation dialog
│   ├── chat-header-desktop-actions.tsx      # Desktop action buttons
│   ├── chat-header-lifecycle-selector.tsx   # Lifecycle stage dropdown
│   ├── chat-header-menu-actions.tsx         # Actions menu popover
│   ├── chat-header-mobile-buttons.tsx       # Mobile info & menu buttons
│   ├── chat-header-primary.tsx              # Contact name link
│   ├── chat-header-secondary.tsx            # Channel info & status
│   └── chat-header-single.tsx               # Avatar & contact display
├── chat-header-compose.tsx                  # Compose message header
├── chat-header-detail.tsx                   # Main orchestrator
├── chat-header-ui.tsx                       # Main UI component
└── README.md                                # This file
```

---

## Component Hierarchy

```
ChatHeaderDetail (Orchestrator)
└── ChatHeaderUI (Main UI Component)
    ├── ChatHeaderSingle
    │   ├── ChatHeaderPrimary
    │   └── ChatHeaderSecondary
    ├── ChatHeaderLifecycleSelector
    ├── ChatHeaderDesktopActions
    │   ├── ChatHeaderWhatsAppTimer (shared)
    │   └── ChatHeaderAssigneeAvatars (shared)
    ├── ChatHeaderMobileButtons
    ├── ChatHeaderMenuActions
    │   ├── ChatHeaderWhatsAppTimer (shared)
    │   └── ChatHeaderAssigneeAvatars (shared)
    ├── ChatHeaderAssigneeMenu
    └── ChatHeaderConfirmDialog
```

---

## Component Descriptions

### Main Components

#### ChatHeaderDetail

**File**: `chat-header-detail.tsx`  
**Type**: Orchestrator  
**Purpose**: Connects the hook (`useChatHeader`) with the UI component

**Responsibilities**:

- Receives props from parent
- Calls `useChatHeader` hook for business logic
- Passes combined props to `ChatHeaderUI`

---

#### ChatHeaderUI

**File**: `chat-header-ui.tsx`  
**Type**: Main UI Component  
**Purpose**: Renders the header layout and orchestrates child components

**Key Features**:

- Responsive layout (mobile/desktop)
- Loading state handling
- Back button (mobile only)
- Contact information display
- Lifecycle stage selector
- Action buttons
- Popovers and dialogs

---

### Presentation Components

#### ChatHeaderSingle

**File**: `components/chat-header-single.tsx`  
**Purpose**: Displays avatar and contact information

**Features**:

- Contact avatar with badge
- Primary info (contact name)
- Secondary info (channel & status)
- Responsive sizing

---

#### ChatHeaderPrimary

**File**: `components/chat-header-primary.tsx`  
**Purpose**: Displays contact name with link

**Features**:

- Clickable link to contact details
- Text truncation for long names
- Tooltip showing full name
- Responsive font sizing

---

#### ChatHeaderSecondary

**File**: `components/chat-header-secondary.tsx`  
**Purpose**: Displays channel name and conversation status

**Features**:

- Channel icon
- Channel name
- Status label (OPEN/CLOSE)
- Color-coded status
- Responsive layout

---

### Interactive Components

#### ChatHeaderLifecycleSelector

**File**: `components/chat-header-lifecycle-selector.tsx`  
**Purpose**: Lifecycle stage selection dropdown

**Features**:

- Grouped stages by type
- Conditional rendering
- Translated labels
- Responsive styling
- **Desktop-only in header** (hidden on mobile)
- Available in mobile menu

---

#### ChatHeaderDesktopActions

**File**: `components/chat-header-desktop-actions.tsx`  
**Purpose**: Desktop-only action buttons

**Features**:

- WhatsApp timer (conditional)
- Assignee button with avatar group
- Loading state for assignees
- Status toggle button
- Call button (conditional)
- Tooltips

**Visibility**: Desktop only (`display: { xs: 'none', lg: 'flex' }`)

---

#### ChatHeaderMobileButtons

**File**: `components/chat-header-mobile-buttons.tsx`  
**Purpose**: Mobile/tablet action buttons

**Features**:

- Info button (shows details panel)
- Menu button (opens actions menu)
- Responsive sizing

**Visibility**: Info button is mobile/tablet only

---

#### ChatHeaderMenuActions

**File**: `components/chat-header-menu-actions.tsx`  
**Purpose**: Actions menu popover

**Features**:

- **Mobile-only actions**:
  - Lifecycle stage selector (display only)
  - WhatsApp timer
  - Assignee selection
  - Status toggle (Open/Close conversation)
  - Call button
- **Common actions**:
  - Select/deselect messages
  - Create ticket
  - Delete conversation
- Conditional rendering based on:
  - Channel type
  - User permissions
  - Device breakpoint

---

### Shared Components

#### ChatHeaderAssigneeAvatars

**File**: `components/shared/chat-header-assignee-avatars.tsx`  
**Purpose**: Reusable assignee avatar group display

**Features**:

- Configurable size (small/medium)
- Handles empty state (shows add icon)
- Maps assignees to avatars
- Displays initials if no ProfileURL
- Used in both desktop and mobile contexts

**Props**:

- `selectedAssignee`: Array of assignees
- `size`: 'small' | 'medium'
- `max`: Maximum avatars to display

---

#### ChatHeaderWhatsAppTimer

**File**: `components/shared/chat-header-whatsapp-timer.tsx`  
**Purpose**: Reusable WhatsApp timer display

**Features**:

- Conditional rendering (WhatsApp only)
- Checks for lastMessage
- Variant support (desktop/mobile)
- Used in both desktop and mobile contexts

**Props**:

- `participants`: Conversation data
- `variant`: 'desktop' | 'mobile'

---

#### ChatHeaderAssigneeMenu

**File**: `components/chat-header-assignee-menu.tsx`  
**Purpose**: Assignee selection popover

**Features**:

- User and team selection
- Pagination support
- Search functionality
- Avatar display
- Multi-select capability

---

#### ChatHeaderConfirmDialog

**File**: `components/chat-header-confirm-dialog.tsx`  
**Purpose**: Delete confirmation dialog

**Features**:

- Warning messages
- Confirm/cancel actions
- Error-colored text for critical info

---

## Usage Example

```tsx
import { ChatHeaderDetail } from './chat-header-detail';

function ChatView() {
  const collapseNav = useCollapseNav();

  return (
    <ChatHeaderDetail
      loading={false}
      participants={conversation}
      collapseNav={collapseNav}
      selectMessageChat={selectMessageChat}
      handleAddTicket={handleAddTicket}
      selectedMessageList={selectedMessages}
      showCheckBox={showCheckBox}
      handleDeleteConversation={handleDelete}
      handleUpdateStatusConversation={handleUpdateStatus}
      updateConversationAssignee={updateAssignee}
      handleDeleteEmail={handleDeleteEmail}
      onBack={handleBack}
      onToggleMobileDetails={toggleDetails}
    />
  );
}
```

---

## Development Guidelines

### Adding New Features

1. **Identify the appropriate component**:

   - Presentation logic → Create/modify presentation component
   - Interactive logic → Create/modify interactive component
   - Business logic → Update `useChatHeader` hook

2. **Follow the pattern**:

   - Keep components focused and single-purpose
   - Use TypeScript for type safety
   - Add responsive styling
   - Include proper prop types

3. **Update documentation**:
   - Add component description to this README
   - Update component hierarchy diagram
   - Document new props

### Modifying Existing Components

1. **Presentation components** (`chat-header-primary`, `chat-header-secondary`, `chat-header-single`):

   - Focus on UI/UX changes
   - Maintain responsive design
   - Keep components pure (no side effects)

2. **Interactive components** (all others in `components/`):

   - Handle user interactions
   - Manage local UI state (popovers, dialogs)
   - Call parent handlers for business logic

3. **Main UI component** (`chat-header-ui.tsx`):
   - Coordinate child components
   - Handle layout and spacing
   - Manage conditional rendering

### Best Practices

1. **Component Size**: Keep components small and focused
2. **Props**: Use explicit prop types, avoid `any` when possible
3. **Responsive Design**: Always consider mobile, tablet, and desktop
4. **Accessibility**: Include proper ARIA labels and keyboard navigation
5. **Performance**: Avoid unnecessary re-renders, use `React.memo` if needed
6. **Testing**: Write unit tests for complex logic

---

## Responsive Breakpoints

- **Mobile**: `xs` (0-600px)
- **Tablet**: `sm` (600-900px), `md` (900-1200px)
- **Desktop**: `lg` (1200px+)

**Key Breakpoint**: `lg` (1200px)

- Below `lg`: Mobile/tablet layout
  - Info button visible
  - Menu button visible
  - Lifecycle selector hidden from header (available in menu)
  - All actions accessible via menu
- Above `lg`: Desktop layout
  - All action buttons visible
  - Lifecycle selector visible in header
  - Info button hidden

---

## Channel-Specific Features

### WhatsApp

- Timer display (shows time since last message)
- Visible in both desktop actions and mobile menu

### Email & Voice

- Message selection disabled
- Specific handling in menu actions

### All Channels

- Assignee selection (desktop & mobile)
- Status toggle (desktop & mobile)
- Ticket creation
- Conversation deletion

---

## Code Reuse

### Shared Components

To eliminate code duplication and ensure consistency, the following components are shared between desktop and mobile contexts:

#### ChatHeaderAssigneeAvatars

**Used in**:

- `ChatHeaderDesktopActions` (medium size, 30px avatars)
- `ChatHeaderMenuActions` (small size, 20px avatars)

**Benefits**:

- Single source of truth for avatar display logic
- Consistent styling across contexts
- ~30 lines of duplicate code eliminated

#### ChatHeaderWhatsAppTimer

**Used in**:

- `ChatHeaderDesktopActions` (desktop variant)
- `ChatHeaderMenuActions` (mobile variant, wrapped in MenuItem)

**Benefits**:

- Single source of truth for timer logic
- Consistent conditional rendering
- ~5 lines of duplicate code eliminated

### Total Duplication Removed

- **~42 lines** of duplicate code eliminated
- **2 shared components** created
- **Better maintainability** through code reuse

---

## Folder Organization

### Why `components/` Subdirectory?

1. **Clear Separation**: Distinguishes child components from main files
2. **Scalability**: Easy to add new components without cluttering
3. **Discoverability**: Developers know where to find presentation/interactive components
4. **Maintainability**: Changes to child components don't affect main file structure

### File Naming Convention

- **Main files**: `chat-header-[purpose].tsx` (e.g., `chat-header-detail.tsx`)
- **Child components**: `chat-header-[feature].tsx` (e.g., `chat-header-primary.tsx`)
- All lowercase with hyphens
- Descriptive names indicating purpose

---

## Props Reference

### ChatHeaderDetail Props

| Prop                             | Type                                         | Description                    |
| -------------------------------- | -------------------------------------------- | ------------------------------ |
| `loading`                        | `boolean`                                    | Loading state                  |
| `participants`                   | `any`                                        | Conversation participants data |
| `collapseNav`                    | `UseNavCollapseReturn`                       | Navigation collapse state      |
| `selectMessageChat`              | `any`                                        | Message selection state        |
| `handleAddTicket`                | `() => void`                                 | Ticket creation handler        |
| `selectedMessageList`            | `any`                                        | Selected messages              |
| `showCheckBox`                   | `boolean`                                    | Show message checkboxes        |
| `handleDeleteConversation`       | `(participants: any) => void`                | Delete handler                 |
| `handleUpdateStatusConversation` | `(participants: any) => void`                | Status update handler          |
| `updateConversationAssignee`     | `(assignUsers: any, chatId: string) => void` | Assignee update handler        |
| `handleDeleteEmail`              | `() => void`                                 | Email delete handler           |
| `onBack`                         | `() => void`                                 | Back button handler            |
| `onToggleMobileDetails`          | `() => void`                                 | Mobile details toggle handler  |

---

## Related Files

- **Hook**: `src/pages/chat/components/hooks/use-chat-header.ts`
- **Types**: Defined in component files
- **Styles**: MUI `sx` prop (inline styles)
- **Utils**: `src/pages/chat/utils/get-message.ts` (truncateText)
- **Utils**: `src/pages/chat/utils/get-nav-item.ts` (getConversationName, profileType)

---

## Maintenance Notes

### Code Metrics

- **Main UI Component**: ~236 lines (reduced from 393)
- **Total Child Components**: 9 + 2 shared = 11
- **Total Files**: 14 (including README and shared components)
- **Duplicate Code Removed**: ~42 lines

### Recent Changes

- **v3**: Mobile lifecycle selector optimization
  - Moved lifecycle selector to mobile menu only
  - Hidden from main header on mobile for cleaner UI
  - Desktop shows lifecycle in header, mobile shows in menu
  - Improved mobile header space utilization
- **v2**: Added mobile status toggle and shared components
  - Created 2 shared components (assignee avatars, WhatsApp timer)
  - Added status toggle to mobile menu
  - Eliminated ~42 lines of duplicate code
  - Improved code reuse and maintainability
- **v1**: Initial refactoring
  - Extracted inline code into 3 new components (lifecycle selector, desktop actions, mobile buttons)
  - Reorganized folder structure with `components/` subdirectory
  - Reduced main UI component complexity by 40%

---

## Troubleshooting

### Import Errors

- Ensure all imports use relative paths from `components/` subdirectory
- Check that moved files are referenced correctly

### Styling Issues

- Verify responsive breakpoints (`xs`, `sm`, `md`, `lg`)
- Check MUI theme configuration
- Ensure `sx` prop syntax is correct

### Functionality Issues

- Verify props are passed correctly through component hierarchy
- Check that handlers are bound properly
- Ensure conditional rendering logic is correct

---

## Future Improvements

1. **TypeScript**: Replace `any` types with proper interfaces
2. **Testing**: Add unit tests for all components
3. **Accessibility**: Improve ARIA labels and keyboard navigation
4. **Performance**: Optimize re-renders with `React.memo`
5. **Documentation**: Add JSDoc comments to all components
6. **Storybook**: Create stories for visual testing
