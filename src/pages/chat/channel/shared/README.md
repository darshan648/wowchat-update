# Shared Channel Components

## Overview

This directory contains reusable hooks and components shared across all chat channels.

> [!IMPORTANT] > **Canonical Component Location**: This directory contains the **official, canonical versions** of shared channel components. Components here should be used across all channels to ensure consistency.
>
> **Recent Consolidation (2026-01-02)**:
>
> - `FormattingToolbar` - This is the canonical version (simpler interface)
> - `MessageDateDivider` - This is the canonical version (with translation support)
>
> Do NOT create duplicate versions in other locations.

## Folder Structure

```
shared/
├── hooks/
│   ├── use-emoji-picker.ts       ✅ Created
│   ├── use-text-formatting.ts    ✅ Created
│   ├── use-message-scroll.ts     ✅ Created
│   └── index.ts
├── components/
│   ├── message/
│   │   ├── message-date-divider.tsx  ✅ Created
│   │   └── index.ts
│   └── input/
│       ├── formatting-toolbar.tsx    ✅ Created
│       └── index.ts
└── README.md
```

## Shared Hooks

### useEmojiPicker

Manages emoji picker state and interactions.

**Features:**

- Toggle visibility
- Click outside to close
- Emoji selection handling

**Usage:**

```tsx
import { useEmojiPicker } from 'src/pages/chat/channel/shared/hooks';

const { isEmojiPickerVisible, toggleEmojiPicker, handleEmojiSelect, emojiPickerRef } =
  useEmojiPicker({
    onEmojiSelect: (emoji) => setMessage((prev) => prev + emoji),
  });
```

### useTextFormatting

Provides text formatting functionality (bold, italic, strikethrough).

**Usage:**

```tsx
import { useTextFormatting } from 'src/pages/chat/channel/shared/hooks';

const { formatSelectedText } = useTextFormatting({
  message,
  setMessage,
  inputRef,
});

// Use in UI
<IconButton onClick={() => formatSelectedText('bold')}>
  <Iconify icon="carbon:text-bold" />
</IconButton>;
```

### useMessageScroll

Utilities for message list scrolling.

**Features:**

- Auto-scroll to bottom
- Preserve scroll position when loading more

**Usage:**

```tsx
import { useMessageScroll } from 'src/pages/chat/channel/shared/hooks';

const { scrollToBottom, preserveScrollPosition } = useMessageScroll({
  scrollContainerRef,
});
```

## Shared Components

- **message-skeleton.tsx** - Loading skeleton for messages
- **quoted-message.tsx** - Quoted/replied message display

### Input Components

- **emoji-picker-wrapper.tsx** - Reusable emoji picker with Popper
- **file-preview.tsx** - File attachment preview
- **formatting-toolbar.tsx** - Text formatting buttons (Bold/Italic/Strikethrough)

## Usage Example

```tsx
import { useFileUpload, useEmojiPicker } from 'src/pages/chat/channel/shared/hooks';
import { MessageDateDivider } from 'src/pages/chat/channel/shared/components/message';

function MyComponent() {
  const { uploadFile, isUploading } = useFileUpload();
  const { isVisible, toggle, handleSelect } = useEmojiPicker();

  return (
    <>
      <MessageDateDivider date={new Date()} />
      {/* ... */}
    </>
  );
}
```
