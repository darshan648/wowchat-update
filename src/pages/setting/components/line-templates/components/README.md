# Line Template List Implementation

This module manages LINE Templates using the standardized list architecture.

## Architecture

The implementation follows the `useListManager` pattern, with specific logic for syncing and message event listeners.

### 📂 Key Files

| Type      | File                                                                                         | Purpose                                            |
| :-------- | :------------------------------------------------------------------------------------------- | :------------------------------------------------- |
| **View**  | [`line-template-list.tsx`](./line-template-list.tsx)                                         | Presentation layer.                                |
| **Hook**  | [`../../hook/use-line-template-list.ts`](../../hook/use-line-template-list.ts)               | Encapsulates fetching, syncing, and preview logic. |
| **Utils** | [`../../utils/transform-line-template-data.ts`](../../utils/transform-line-template-data.ts) | Data transformation (Template type translation).   |

### 🛠 Features

- **Real-time Sync**: Listens to `TEMPLATE_SYNC` window messages to update UI during background synchronization.
- **Specific Channel**: Hardcoded to `channelType: 'LINE'`.
- **Preview**: Integration with `TamplatePreview` component.

### 📦 Dependencies

- `src/hook/list/useListManager`
- `src/pages/setting/slice/linetemplateapi`
