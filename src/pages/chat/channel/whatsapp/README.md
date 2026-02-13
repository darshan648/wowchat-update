# WhatsApp Channel Components

## Overview

This directory contains components for the WhatsApp channel, refactored using the hook-UI-orchestrator pattern for better separation of concerns and maintainability.

## Folder Structure

```
whatsapp/
├── hooks/                              # Business logic
│   ├── use-whatsapp-message-list.ts   # Message list logic
│   ├── use-whatsapp-message-input.ts  # Message input logic
│   └── index.ts
├── components/
│   ├── ui/                             # Pure UI components
│   │   ├── whatsapp-message-list-ui.tsx
│   │   ├── whatsapp-message-input-ui.tsx
│   │   └── index.ts
│   ├── chat-message-list.tsx          # Orchestrator
│   ├── chat-message-input.tsx         # Orchestrator
│   ├── chat-message-item.tsx
│   ├── whatsapp-input.tsx             # Wrapper
│   ├── whatsapp-content.tsx           # Wrapper
│   ├── expandableText.tsx
│   └── timer-since.tsx
└── README.md
```

## Components

### ChatMessageInput (Refactored)

Message input component with hook-UI-orchestrator pattern:

**Features:**

- Text formatting (bold, italic, strikethrough)
- Emoji picker
- File attachments
- Template selection
- Private notes with mentions
- Quoted messages
- 24-hour messaging window validation

**Usage:**

```tsx
import { ChatMessageInput } from './chat-message-input';

<ChatMessageInput
  recipients={recipients}
  selectedConversationId={conversationId}
  handleSendMessageVal={handleSend}
  // ... other props
/>;
```

### ChatMessageList (Refactored)

Message list component with hook-UI-orchestrator pattern:

**Features:**

- Date dividers (Today/Yesterday/Date)
- Pinned messages
- Message selection
- Lightbox for media
- Auto-scroll behavior

**Usage:**

```tsx
import { ChatMessageList } from './chat-message-list';

<ChatMessageList
  messages={messages}
  participants={participants}
  loading={loading}
  // ... other props
/>;
```

## Hooks

### useWhatsAppMessageInput

Manages all input-related state and logic:

- Message composition
- Template fetching and selection
- File upload handling
- Emoji picker state
- Text formatting
- Send message logic
- Private note handling
- 24-hour window validation

### useWhatsAppMessageList

Manages list-related state and logic:

- Message selection
- Lightbox slides preparation
- Scroll position management
- Auto-scroll on new messages
- Private note state

## Architecture

### Hook-UI-Orchestrator Pattern

**Before:**

- Monolithic components (761 lines input, 325 lines list)
- Mixed business logic and UI

**After:**

- **Hooks**: Pure business logic (500+ lines input hook, 120 lines list hook)
- **UI Components**: Pure rendering (350+ lines input UI, 230 lines list UI)
- **Orchestrators**: Minimal glue code (95 lines input, 72 lines list)

### Benefits

✅ **Separation of Concerns** - Logic and UI are completely separated  
✅ **Testability** - Hooks can be tested independently  
✅ **Reusability** - Hooks and UI can be reused in different contexts  
✅ **Maintainability** - Easier to find and modify specific functionality

## Features

### 24-Hour Messaging Window

- Validates if last message is within 24 hours
- Restricts input if window expired
- Requires template for expired conversations

### Template Support

- Approved WhatsApp templates
- Channel-specific filtering
- Search and pagination

### File Support

- Images, videos, documents
- Base64 conversion
- Presigned URL upload

### Text Formatting

- Bold: `*text*`
- Italic: `_text_`
- Strikethrough: `~text~`

### Private Notes

- Internal notes with mention support
- Separate from customer messages

## Metrics

| Component          | Before    | After    | Reduction |
| ------------------ | --------- | -------- | --------- |
| chat-message-input | 761 lines | 95 lines | 88% ↓     |
| chat-message-list  | 325 lines | 72 lines | 78% ↓     |

**Total reduction**: 83% in orchestrator files
