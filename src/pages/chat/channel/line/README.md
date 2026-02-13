# LINE Channel Components

## Overview

This directory contains components for the LINE messaging channel.

## Folder Structure

```
line/
├── hooks/                    # Business logic
│   ├── use-line-input.ts
│   └── index.ts
├── components/
│   ├── ui/                   # Pure UI components
│   │   ├── line-message-input-ui.tsx
│   │   └── index.ts
│   ├── line-message-input.tsx    # Orchestrator
│   ├── line-message-list.tsx
│   ├── line-message-item.tsx
│   ├── line-message-body.tsx
│   ├── line-message-action.tsx
│   └── line-select-template.tsx
└── README.md
```

## Components

### LineMessageInput

LINE message input component with:

- Text formatting (bold, italic, strikethrough)
- Emoji picker
- File attachments (images/videos)
- Template selection
- 24-hour messaging window validation
- Quoted messages

**Usage:**

```tsx
import { LineMessageInput } from './line-message-input';

<LineMessageInput
  recipients={recipients}
  selectedConversationId={conversationId}
  handleSendMessageVal={handleSend}
  fileData={fileData}
  // ... other props
/>;
```

## Hooks

### useLineInput

Manages LINE input state and logic:

- Message composition
- Template fetching and pagination
- File upload handling
- Emoji picker state
- Text formatting
- Send message logic
- 24-hour window validation

## Features

### Text Formatting

- Bold: `*text*`
- Italic: `_text_`
- Strikethrough: `~text~`

### 24-Hour Messaging Window

- Validates if last message is within 24 hours
- Restricts input if window expired
- Requires template for expired conversations

### Template Support

- Approved LINE templates
- Channel-specific filtering
- Search and pagination

### File Support

- Images and videos only
- Base64 conversion
- Presigned URL upload
