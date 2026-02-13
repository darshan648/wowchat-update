# LiveChat Channel Components

## Overview

This directory contains components for the LiveChat channel, supporting real-time customer support conversations.

## Folder Structure

```
livechat/
├── hooks/                    # Business logic
│   ├── use-livechat-input.ts
│   └── index.ts
├── components/
│   ├── ui/                   # Pure UI components
│   │   ├── live-chat-input-ui.tsx
│   │   └── index.ts
│   ├── live-chat-input.tsx       # Orchestrator
│   ├── live-chat-message-list.tsx
│   ├── live-chat-message-body.tsx
│   ├── livechat-content.tsx
│   └── livechat-input-wrapper.tsx
└── README.md
```

## Components

### LiveChatInput

LiveChat message input component with:

- Text formatting (bold, italic, strikethrough)
- Emoji picker
- Private notes with mentions
- AI-powered message generation
- SMS character limit (160 chars)
- Real-time message validation

**Usage:**

```tsx
import { LiveChatInput } from './live-chat-input';

<LiveChatInput
  channelType="LIVECHAT"
  recipients={recipients}
  selectedConversationId={conversationId}
  handleSendMessageVal={handleSend}
  updateConversationAssignee={updateAssignee}
  isSendMessageLoading={isSending}
  messages={messages}
/>;
```

## Hooks

### useLiveChatInput

Manages LiveChat input state and logic:

- Message composition
- Text formatting
- Emoji picker state
- Send message logic
- Private note handling with mentions
- AI text generation
- SMS character limit validation

## Features

### Text Formatting

- Bold: `*text*`
- Italic: `_text_`
- Strikethrough: `~text~`

### Private Notes

- Inline private notes
- Mention support (@user, @team)
- Auto-assign mentioned users/teams

### AI Integration

- AI-powered message generation
- Text transformation
- Context-aware suggestions

### SMS Support

- 160 character limit for SMS channels
- Real-time character count
- Automatic truncation
