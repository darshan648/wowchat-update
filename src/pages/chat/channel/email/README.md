# Email Channel Components

## Overview

This directory contains components for the Email channel, supporting both inbound and outbound email conversations.

## Folder Structure

```
email/
├── hooks/                    # Business logic
│   ├── use-email-list.ts
│   └── index.ts
├── components/
│   ├── ui/                   # Pure UI components
│   │   ├── email-list-ui.tsx
│   │   └── index.ts
│   ├── email-list.tsx        # Orchestrator
│   ├── email-input.tsx       # Complex input with rich editor
│   ├── email-details.tsx     # Email message details
│   ├── email-attachment.tsx  # Attachment display
│   ├── EmailRenderer.tsx     # HTML email renderer
│   └── email-content.tsx     # Content wrapper
├── utils/
│   └── get-email-list.ts
└── README.md
```

## Components

### EmailList

Email message list component with:

- Scroll position preservation
- Auto-scroll on new messages
- File download handling
- Private note support
- Loading skeletons

**Usage:**

```tsx
import { EmailList } from './email-list';

<EmailList
  emailListData={emails}
  participants={participants}
  loginApiData={loginApiData}
  scrollContainerRef={scrollRef}
  handleScrollEmail={handleScroll}
  loading={loading}
  isSendEmailLoading={isSending}
  getMediaUrl={getMediaUrl}
/>;
```

### EmailInput

Complex email composition component with:

- Rich text editor (Quill-based)
- Email signature management
- File attachments with validation
- CC/BCC fields
- Private notes with mentions
- AI text generation
- Form validation (React Hook Form)
- Mobile/Desktop responsive layouts

### EmailDetails (MailDetails)

Individual email message display with:

- Collapsible content
- Sender/recipient information
- Email metadata (From, To, CC)
- HTML email rendering
- Attachment previews

## Hooks

### useEmailList

Manages email list state and logic:

- Scroll position management
- Auto-scroll behavior
- File download with popup handling
- Error handling with toast notifications

## Features

### File Download

- Presigned URL fetching
- Popup-based download
- Error handling
- Popup blocker detection

### Email Rendering

- HTML email support
- Safe rendering with sanitization
- Responsive layout

### Private Notes

- Inline private notes
- Mention support
- Separate from email thread

## Channel Configuration

Supports multiple email providers:

- Google (Gmail)
- Custom SMTP/IMAP
