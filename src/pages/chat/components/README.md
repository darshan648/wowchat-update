# Chat View Component Architecture

## Overview

The Chat View module is organized into a modular, channel-specific architecture that separates concerns and improves maintainability. The main `chat-view.tsx` component acts as an orchestrator, delegating rendering responsibilities to specialized components.

## Folder Structure

```
src/pages/chat/components/
├── chat-view.tsx                    # Main orchestrator component
├── layout.tsx                       # Layout wrapper
├── shared/                          # Shared/common components
│   ├── conversation-content.tsx     # Content renderer (factory pattern)
│   ├── conversation-input.tsx       # Input renderer (factory pattern)
│   ├── empty-states.tsx             # Centralized empty state components
│   └── loading-states.tsx           # Centralized loading skeleton components
├── whatsapp/                        # WhatsApp-specific components
│   ├── whatsapp-content.tsx         # WhatsApp message list wrapper
│   ├── whatsapp-input.tsx           # WhatsApp input wrapper
│   ├── expandableText.tsx
│   └── timer-since.tsx
├── messenger/                       # Messenger-specific components (Instagram, FB, SMS, LINE, Telegram, Teams)
│   ├── messenger-content.tsx        # Messenger message list wrapper
│   ├── messenger-input-wrapper.tsx  # Messenger input wrapper
│   ├── messenger-action.tsx
│   ├── messenger-body.tsx
│   ├── messenger-input.tsx
│   ├── messenger-item.tsx
│   └── messenger-list.tsx
├── email/                           # Email-specific components
│   ├── email-content.tsx            # Email list wrapper
│   ├── email-input-wrapper.tsx      # Email input wrapper
│   ├── EmailRenderer.tsx
│   ├── email-attachment.tsx
│   └── email-details.tsx
├── livechat/                        # LiveChat-specific components
│   ├── livechat-content.tsx         # LiveChat message list wrapper
│   ├── livechat-input-wrapper.tsx   # LiveChat input wrapper
│   ├── live-chat-input.tsx
│   ├── live-chat-message-body.tsx
│   └── live-chat-message-list.tsx
└── call/                            # Voice call-specific components
    ├── call-content.tsx             # Call list wrapper
    └── call-skeleton.tsx
```

## Architecture Pattern

### Factory Pattern

The architecture uses a **factory pattern** to render channel-specific components:

1. **ConversationContent** (shared/conversation-content.tsx)

   - Accepts channel type and all necessary props
   - Routes to appropriate channel-specific content component
   - Handles loading and empty states

2. **ConversationInput** (shared/conversation-input.tsx)
   - Accepts channel type and all necessary props
   - Routes to appropriate channel-specific input component
   - Handles conditional rendering

### Channel-Specific Wrappers

Each channel type has dedicated wrapper components that:

- Encapsulate channel-specific logic
- Handle loading and empty states
- Wrap existing message list and input components
- Provide a clean interface to the factory components

## Supported Channel Types

| Channel Type   | Content Component | Input Component       | Notes                                             |
| -------------- | ----------------- | --------------------- | ------------------------------------------------- |
| WHATSAPP       | WhatsAppContent   | WhatsAppInput         | Full featured                                     |
| MESSENGER      | MessengerContent  | MessengerInputWrapper | Shared with Instagram, SMS, LINE, Telegram, Teams |
| INSTAGRAM      | MessengerContent  | MessengerInputWrapper | Uses messenger components                         |
| SMS            | MessengerContent  | MessengerInputWrapper | Uses messenger components                         |
| LINE           | MessengerContent  | MessengerInputWrapper | Uses messenger components                         |
| TELEGRAM       | MessengerContent  | MessengerInputWrapper | Uses messenger components                         |
| MICROSOFTTEAMS | MessengerContent  | MessengerInputWrapper | Uses messenger components                         |
| EMAIL          | EmailContent      | EmailInputWrapper     | Special normalization logic                       |
| LIVE_CHAT      | LiveChatContent   | LiveChatInputWrapper  | Full featured                                     |
| VOICE          | CallContent       | None                  | No input component                                |

## Component Responsibilities

### Main Orchestrator (chat-view.tsx)

- State management (conversations, messages, files, templates)
- Hook orchestration (useChannelList, useConversations, useChatMessages, etc.)
- Event handlers (click, scroll, send, etc.)
- Layout composition

### Shared Components

- **ConversationContent**: Routes to channel-specific content based on channel type
- **ConversationInput**: Routes to channel-specific input based on channel type
- **EmptyStates**: Provides consistent empty state UI across channels
- **LoadingStates**: Provides consistent loading state UI across channels

### Channel-Specific Components

- **Content Wrappers**: Handle channel-specific message list rendering and state
- **Input Wrappers**: Handle channel-specific input rendering and state

## Benefits

1. **Separation of Concerns**: Each component has a single, well-defined responsibility
2. **Maintainability**: Smaller components are easier to understand and modify
3. **Reusability**: Shared components reduce code duplication
4. **Scalability**: Adding new channel types is straightforward
5. **Testability**: Isolated components are easier to test
6. **Consistency**: Centralized empty and loading states ensure UI consistency

## Adding a New Channel Type

To add a new channel type:

1. Create a new folder: `src/pages/chat/components/[channel-name]/`
2. Create content wrapper: `[channel-name]-content.tsx`
3. Create input wrapper: `[channel-name]-input.tsx` (if needed)
4. Update `shared/conversation-content.tsx` to include new channel case
5. Update `shared/conversation-input.tsx` to include new channel case (if needed)
6. Update this README with the new channel type

## Recent Updates

### 2026-01-02: Module Verification & Consolidation

A comprehensive verification identified and is addressing:

> [!WARNING] > **Duplicate Components Being Removed**:
>
> - `components/shared/message/message-date-divider.tsx` - **DEPRECATED** (use `channel/shared` version)
> - Duplicate `FormattingToolbar` implementations being consolidated

**Improvements**:

- Created unified `utils/file-icons.ts` for file icon mapping
- Consolidated `getFileIcon` function (was in 3 locations)
- Standardized component locations for better discoverability

See [verification report](file:///C:/Users/Variance-11/.gemini/antigravity/brain/97920741-a2fb-482f-9e3a-16264b66c815/chat-module-verification-report.md) for details.

---

## Migration Notes

This refactoring was completed on 2025-12-31 to improve the maintainability of the chat module. The main `chat-view.tsx` was reduced from 668 lines to approximately 200-250 lines by extracting rendering logic into dedicated components.

### Key Changes

- Extracted `renderConversationContent` → `ConversationContent` component
- Extracted `renderInputComponent` → `ConversationInput` component
- Created channel-specific wrapper components for each channel type
- Centralized empty and loading states

### Backward Compatibility

All existing functionality remains intact. The refactoring only reorganizes the code structure without changing behavior.
