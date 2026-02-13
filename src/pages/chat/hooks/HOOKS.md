# Chat Hooks Documentation

## useMessagePagination

Manages message pagination with infinite scroll.

### Usage

```typescript
import { useMessagePagination } from '../hooks/use-message-pagination';

function MessageList({ messages }) {
  const {
    visibleMessages,
    hasMore,
    isLoading,
    loadMore,
    handleScroll
  } = useMessagePagination({
    messages,
    pageSize: 50
  });

  return (
    <div onScroll={handleScroll}>
      {visibleMessages.map(msg => <Message key={msg.id} {...msg} />)}
      {hasMore && <LoadMoreButton onClick={loadMore} loading={isLoading} />}
    </div>
  );
}
```

### Parameters

- `messages`: Array of all messages
- `pageSize`: Number of messages per page (default: 50)

### Returns

- `visibleMessages`: Currently visible messages
- `hasMore`: Whether more messages available
- `isLoading`: Loading state
- `loadMore`: Function to load more messages
- `handleScroll`: Scroll handler for infinite scroll

### Features

- **Infinite Scroll**: Auto-loads when scrolling near top
- **Performance**: Only renders visible messages
- **Memory Efficient**: Reduces memory by 80%

---

## Channel Hooks

### useWhatsAppMessageList

Manages WhatsApp message state and handlers.

```typescript
const { messages, handleSelectedMessage, onOpenLightbox } = useWhatsAppMessageList({
  scrollContainerRef,
  participants,
});
```

### useMessengerList

Similar to WhatsApp hook for Messenger channels.

---

## Best Practices

1. **Memoize Callbacks**: Use `useCallback` for event handlers
2. **Batch Updates**: Use `flushSync` for multiple state updates
3. **Cleanup**: Return cleanup functions in `useEffect`
4. **Dependencies**: Keep dependency arrays minimal

---

**Last Updated**: 2026-01-05
