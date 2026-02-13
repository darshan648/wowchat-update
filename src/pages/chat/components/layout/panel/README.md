# Chat Panel Components

## Overview
The chat panel components have been refactored to separate rendering logic from business logic, improving maintainability and reusability.

## Structure

```
panel/
├── components/
│   ├── nav-vertical-section.tsx    # Vertical navigation rendering
│   ├── nav-mini-section.tsx        # Mini navigation rendering
│   ├── mobile-chips-section.tsx    # Mobile chips rendering
│   └── index.ts                    # Component exports
├── chat-pannel.tsx                 # Main container component
├── chat-pannel-ui.tsx              # UI presentation component
└── README.md                       # This file
```

## Components

### ChatPannel
Main container that orchestrates data and logic using the `useChatPannel` hook.

### ChatPannelUI
Pure presentation component that renders different views based on device type and navigation state.

### Child Components
- **NavVerticalSection**: Handles full vertical navigation layout
- **NavMiniSection**: Handles collapsed mini navigation layout  
- **MobileChipsSection**: Handles mobile horizontal chip navigation

## Hook
`useChatPannel` - Contains all business logic, computed values, and event handlers.

## Usage
```tsx
<ChatPannel
  data={navData}
  isNavMini={isCollapsed}
  onToggleNav={handleToggle}
  selectedChannelName={selectedChannel}
  // ... other props
/>
```