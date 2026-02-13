# Error Handling Documentation

## Overview

The chat module uses standardized error handling utilities and React Error Boundaries to provide graceful error recovery and user-friendly error messages across all channels.

---

## Error Utilities

### isAbortError

Check if an error is an AbortError (from RTK Query or fetch).

```typescript
import { isAbortError } from '../utils/error-handler';

try {
  await apiCall();
} catch (error) {
  if (isAbortError(error)) return; // Silent return for aborts
  // Handle other errors
}
```

**Returns:** `boolean` - true if the error is an abort error

---

### handleApiError

Handle API errors with context and return user-friendly message.

```typescript
import { handleApiError } from '../utils/error-handler';

try {
  const response = await request.unwrap();
} catch (err: any) {
  if (isAbortError(err)) return;

  const message = handleApiError(err, 'fetchMessagesList');
  if (message) {
    toast.error(message);
  }
}
```

**Parameters:**

- `error: any` - The error object
- `context: string` - Context for logging (e.g., 'fetchMessagesList')

**Returns:** `string` - User-friendly error message (empty for abort errors)

---

### logError

Centralized error logging utility.

```typescript
import { logError } from '../utils/error-handler';

try {
  await operation();
} catch (err) {
  logError(err, 'operationName', { conversationId, page });
}
```

**Parameters:**

- `error: any` - The error object
- `context: string` - Context for logging
- `metadata?: Record<string, any>` - Additional metadata for debugging

**Features:**

- Automatically skips logging for AbortErrors
- Includes timestamp and context
- Ready for integration with error tracking services (Sentry, LogRocket)

---

### getChannelErrorMessage

Get channel-specific error messages.

```typescript
import { getChannelErrorMessage } from '../utils/error-handler';

try {
  await sendMessage(data);
} catch (err) {
  const message = getChannelErrorMessage('WHATSAPP', err);
  toast.error(message);
}
```

**Parameters:**

- `channelType: string` - Channel type (WHATSAPP, EMAIL, MESSENGER, etc.)
- `error: any` - The error object

**Returns:** `string` - Channel-specific error message

**Supported Channels:**

- WHATSAPP
- EMAIL
- MESSENGER
- INSTAGRAM
- SMS
- LINE
- TELEGRAM
- LIVE_CHAT
- MICROSOFTTEAMS

---

### handleMediaUrlError

Error recovery strategy for media URL fetches.

```typescript
import { handleMediaUrlError } from '../utils/error-handler';

try {
  const { data: fileUrl } = await getMediaUrl({ fileName });
  return { ...attachment, fileUrl };
} catch (err) {
  const fallbackUrl = handleMediaUrlError(err, fileName);
  return { ...attachment, fileUrl: fallbackUrl };
}
```

**Parameters:**

- `error: any` - The error object
- `fileName: string` - The file name
- `fallbackUrl?: string` - Optional fallback URL

**Returns:** `string` - Fallback URL or original fileName

---

## Components

### ChatErrorBoundary

React error boundary that catches errors in child components.

**Usage**:

```tsx
<ChatErrorBoundary fallback={<ErrorFallback message="Custom error message" />}>
  <YourComponent />
</ChatErrorBoundary>
```

**Props**:

- `children`: Components to protect
- `fallback?`: Custom fallback UI
- `onError?`: Error callback

---

### ErrorFallback

User-friendly error UI with retry options.

**Props**:

- `error?`: Error object
- `onReset?`: Reset callback
- `message?`: Custom message

**Features**:

- User-friendly error messages
- Retry button
- Reload page option
- Dev mode error details

---

## Standardized Error Handling Patterns

### Pattern 1: API Request Errors

```typescript
try {
  const response = await request.unwrap();
  // Process response
} catch (err: any) {
  if (isAbortError(err)) return; // Silent return for aborts

  const message = handleApiError(err, 'fetchMessagesList');
  if (message) {
    toast.error(message);
  }
  logError(err, 'fetchMessagesList', { conversationId, page });
} finally {
  setLoading(false);
}
```

### Pattern 2: Send Message Errors

```typescript
try {
  const res = await sendMessage(data).unwrap();
  // Process success
} catch (err: any) {
  const message = getChannelErrorMessage(channelType, err);
  toast.error(message);
  logError(err, 'sendMessage', { conversationId, channelType });
}
```

### Pattern 3: Media URL Errors

```typescript
try {
  const { data: fileUrl } = await getMediaUrl({ fileName });
  return { ...attachment, fileUrl };
} catch (err) {
  handleMediaUrlError(err, fileName);
  return attachment; // Fallback to original
}
```

---

## Best Practices

1. **Use Centralized Utilities**: Always use error utilities instead of inline error handling
2. **Silent AbortErrors**: Never show user messages for AbortErrors (expected behavior)
3. **Contextual Logging**: Always provide context and metadata when logging errors
4. **Channel-Specific Messages**: Use `getChannelErrorMessage` for send operations
5. **Graceful Degradation**: Provide fallback values for failed operations
6. **User Feedback**: Show clear, actionable error messages via toast notifications
7. **Error Boundaries**: Wrap channel components with error boundaries

---

## Examples

### Channel Error Boundary

```tsx
<ChatErrorBoundary fallback={<ErrorFallback message="Error loading WhatsApp" />}>
  <Suspense fallback={<LoadingState />}>
    <WhatsAppContent {...props} />
  </Suspense>
</ChatErrorBoundary>
```

### Complete Error Handling Example

```typescript
const fetchMessages = async (pageNum: number) => {
  if (isLoading) return;

  // Abort previous request
  if (pendingRequestRef.current) {
    pendingRequestRef.current.abort();
    pendingRequestRef.current = null;
  }

  const currentConversationId = selectedConversationId;
  setLoading(true);

  try {
    const request = getMessageList(filters);
    pendingRequestRef.current = request;

    const response = await request.unwrap();
    pendingRequestRef.current = null;

    // Check for stale response
    if (currentConversationId !== selectedConversationId) {
      return;
    }

    // Process response
    setMessages(response.list);
  } catch (err: any) {
    if (isAbortError(err)) return;

    const message = handleApiError(err, 'fetchMessages');
    if (message) {
      toast.error(message);
    }
    logError(err, 'fetchMessages', { conversationId, page: pageNum });
  } finally {
    setLoading(false);
  }
};
```

---

## Migration Guide

### Before (Old Pattern)

```typescript
try {
  await apiCall();
} catch (err: any) {
  if (err.name === 'AbortError') return;
  console.error('Error:', err);
  toast.error('Something went wrong');
}
```

### After (New Pattern)

```typescript
try {
  await apiCall();
} catch (err: any) {
  if (isAbortError(err)) return;

  const message = handleApiError(err, 'apiCall');
  if (message) {
    toast.error(message);
  }
  logError(err, 'apiCall', { metadata });
}
```

---

**Last Updated**: 2026-01-06
**Version**: 2.0
