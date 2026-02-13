# Messenger Channel Components

## Overview

This directory contains components for the Messenger channel, including Facebook Messenger, Instagram, SMS, LINE, Telegram, and Microsoft Teams.

## Folder Structure

```
messenger/
├── hooks/                    # Business logic
│   ├── use-messenger-input.ts
│   ├── use-messenger-list.ts
│   ├── get-messenger.ts
│   └── index.ts
├── components/
│   ├── ui/                   # Pure UI components
│   │   ├── messenger-input-ui.tsx
│   │   ├── messenger-list-ui.tsx
│   │   └── index.ts
│   ├── messenger-input.tsx   # Orchestrator
│   ├── messenger-list.tsx    # Orchestrator
│   ├── messenger-content.tsx
│   ├── messenger-item.tsx
│   ├── messenger-body.tsx
│   └── messenger-action.tsx
└── README.md
```

## Components

### MessengerInput

Message input component with support for:

- Text formatting (bold, italic, strikethrough)
- Emoji picker
- File attachments
- Template selection
- Private notes with mentions
- Quoted messages
- AI-powered message generation

**Usage:**

```tsx
import { MessengerInput } from './messenger-input';

<MessengerInput
  recipients={recipients}
  selectedConversationId={conversationId}
  handleSendMessageVal={handleSend}
  channelType="MESSENGER"
  // ... other props
/>;
```

### ChatMessengerList

Message list component with:

- Date dividers (Today/Yesterday/Date)
- Pinned messages
- Message selection
- Lightbox for media
- Auto-scroll behavior

**Usage:**

```tsx
import { ChatMessengerList } from './messenger-list';

<ChatMessengerList
  messages={messages}
  participants={participants}
  loading={loading}
  handlePinMessage={handlePin}
  // ... other props
/>;
```

## Hooks

### useMessengerInput

Manages all input-related state and logic:

- Message composition
- Template fetching and selection
- File upload with presigned URLs
- Emoji picker state
- Text formatting
- Send message logic
- Private note handling

### useMessengerList

Manages list-related state and logic:

- Message selection
- Lightbox slides preparation
- Scroll position management
- Auto-scroll on new messages

## Utilities

### markdownToHtml

Converts markdown-style formatting to HTML:

- `*text*` → **bold**
- `_text_` → _italic_
- `~text~` → ~~strikethrough~~

## Channel Types Supported

- MESSENGER (Facebook Messenger)
- INSTAGRAM
- SMS
- LINE
- TELEGRAM
- MICROSOFTTEAMS
