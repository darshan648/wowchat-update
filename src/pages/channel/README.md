# Channels List Implementation

This module manages Communication Channels (WhatsApp, Email, etc.) using the standardized list architecture.

## Architecture

The implementation follows the `useListManager` pattern, handling diverse channel types.

### 📂 Key Files

| Type      | File                                                                     | Purpose                                                                  |
| :-------- | :----------------------------------------------------------------------- | :----------------------------------------------------------------------- |
| **View**  | [`components/channel-list-view.tsx`](./components/channel-list-view.tsx) | Presentation layer. Displays channel configuration (Phone, Email, etc.). |
| **Hook**  | [`hooks/use-channel-list.ts`](./hooks/use-channel-list.ts)               | Encapsulates channel CRUD, IVR requests, and syncing logic.              |
| **Utils** | [`utils/transform-channel-data.ts`](./utils/transform-channel-data.ts)   | Data transformation (Complex switch-case for channel config display).    |

### 🛠 Features

- **Multi-Type Support**: Handles display logic for various channel types (WhatsApp, LINE, Email).
- **Integrations**: Supports DID requests, IVR setup, and Microsoft Teams sync.
- **Syncing**: Background sync for channel templates and friends.

### 📦 Dependencies

- `src/hook/list/useListManager`
- `src/pages/channel/slice/channelApi`
# Channel Module

> Multi-channel communication integration system for WowChat 360 platform

## Overview

The Channel module provides a unified interface for managing multiple communication channels including Email, WhatsApp, SMS, Voice, Telegram, Instagram, Messenger, Line, Microsoft Teams, and Live Chat. It enables seamless integration, configuration, and management of various communication providers through a standardized workflow.

## Architecture

```
channel/
├── channels/          # Channel-specific implementations
├── components/        # Shared UI components
├── hooks/            # Business logic and state management
├── routes/           # Route definitions
├── shared/           # Reusable utilities and components
└── slice/            # Redux state and API layer
```

## Features

- **Multi-Channel Support**: 10+ communication channels
- **Provider Agnostic**: Flexible provider integration (SMTP/IMAP, Twilio, etc.)
- **Step-by-Step Configuration**: Guided setup workflow
- **OAuth Integration**: Google, Microsoft, Facebook authentication
- **Real-time Validation**: Form validation with Zod schemas
- **Team Assignment**: Multi-user channel assignment
- **CRUD Operations**: Full channel lifecycle management

## Supported Channels

| Channel | Providers | Authentication |
|---------|-----------|----------------|
| Email | SMTP/IMAP, Google, Microsoft | OAuth2, Credentials |
| WhatsApp | WhatsApp Business API | QR Code, API Key |
| SMS | Twilio, Custom | API Key |
| Voice | VoIP Providers | SIP Credentials |
| Telegram | Telegram Bot API | Bot Token |
| Instagram | Meta Business | OAuth2 |
| Messenger | Meta Business | OAuth2 |
| Line | Line Messaging API | Channel Token |
| Microsoft Teams | Microsoft Graph | OAuth2 |
| Live Chat | Embedded Widget | Script Integration |

## Getting Started

### Prerequisites

- Node.js 20.x
- React 18.3+
- Redux Toolkit 2.6+
- Material-UI 6.3+

### Installation

```bash
# Install dependencies
yarn install

# Start development server
yarn dev
```

### Basic Usage

```tsx
import { ChannelProvider } from './hooks/channel-provider';
import { ChannelStepView } from './components/channel-step-view';

function App() {
  return (
    <ChannelProvider>
      <ChannelStepView />
    </ChannelProvider>
  );
}
```

## API Reference

### Redux API Endpoints

```typescript
// Fetch channel list
const { data } = await getChannelList({ filters: [] });

// Create new channel
await createChannel({ channelType: 'email', channelName: 'Support' });

// Update channel
await updateChannel({ id: 'channel-id', ...updates });

// Delete channels
await deleteChannels(['id1', 'id2']);

// Assign channel to team
await assignChannel({ channelId: 'id', teamId: 'team-id' });
```

### Hooks

#### `useChannelContext`
Access channel state and actions.

```typescript
const { activeStep, channelType, handleNext, handleBack } = useChannelContext();
```

#### `useChannelSubmit`
Handle channel form submission.

```typescript
const { handleSubmit, isLoading } = useChannelSubmit();
```

#### `useChannelValidation`
Validate channel configuration.

```typescript
const { validate, errors } = useChannelValidation(channelType);
```

## Channel Implementation Guide

### Adding a New Channel

1. **Create channel directory**
```
channels/NewChannel/
├── components/
│   ├── NewChannelFields.tsx
│   └── Step2.tsx
└── hooks/
    └── useNewChannelStep2.ts
```

2. **Implement channel fields**
```tsx
export function NewChannelFields() {
  return (
    <Stack spacing={3}>
      <TextField name="apiKey" label="API Key" required />
      <TextField name="apiSecret" label="API Secret" required />
    </Stack>
  );
}
```

3. **Add validation schema**
```typescript
const schema = z.object({
  apiKey: z.string().min(1, 'API Key required'),
  apiSecret: z.string().min(1, 'API Secret required'),
});
```

4. **Register in channel configuration**
```typescript
// hooks/channel-form-builders.ts
export const channelConfig = {
  newchannel: {
    steps: ['Basic Info', 'Configuration', 'Test', 'Complete'],
    component: NewChannelFields,
  },
};
```

## Configuration

### Environment Variables

```env
VITE_API_BASE_URL=https://api.example.com
VITE_GOOGLE_CLIENT_ID=your-google-client-id
VITE_MICROSOFT_CLIENT_ID=your-microsoft-client-id
VITE_FACEBOOK_APP_ID=your-facebook-app-id
```

### Channel Types

```typescript
type ChannelType = 
  | 'email' 
  | 'whatsapp' 
  | 'sms' 
  | 'voice' 
  | 'telegram' 
  | 'instagram' 
  | 'messenger' 
  | 'line' 
  | 'microsoftteams' 
  | 'livechat';
```

## State Management

The module uses Redux Toolkit for state management:

```typescript
// Store structure
{
  channelApi: {
    queries: {},
    mutations: {},
  },
  channel: {
    activeStep: number,
    channelType: string,
    formData: object,
  }
}
```

## Testing

```bash
# Run tests
yarn test

# Run tests with coverage
yarn test:coverage

# Run specific channel tests
yarn test channels/Email
```

## Security Considerations

- **Credential Storage**: Never store credentials in plain text
- **OAuth Tokens**: Implement token refresh mechanism
- **API Keys**: Use environment variables for sensitive data
- **Input Validation**: Validate all user inputs server-side
- **Rate Limiting**: Implement rate limiting for API calls

## Performance Optimization

- **Code Splitting**: Lazy load channel-specific components
- **Memoization**: Use React.memo for expensive components
- **Debouncing**: Debounce validation and API calls
- **Virtual Scrolling**: Implement for large channel lists

## Troubleshooting

### Common Issues

**OAuth popup blocked**
```typescript
// Ensure popup is triggered by user action
const handleConnect = () => {
  window.open(authUrl, '_blank', 'width=500,height=600');
};
```

**CORS errors**
```typescript
// Configure proxy in vite.config.ts
server: {
  proxy: {
    '/api': 'http://localhost:3000'
  }
}
```

**Form validation fails**
```typescript
// Check schema matches form structure
console.log('Form data:', formData);
console.log('Validation errors:', errors);
```

## Contributing

1. Follow existing code structure
2. Add tests for new channels
3. Update documentation
4. Follow TypeScript strict mode
5. Use ESLint and Prettier configurations

## Code Style

```typescript
// Use functional components
export function ChannelComponent() {}

// Use named exports
export { ChannelComponent };

// Type all props
interface Props {
  channelId: string;
  onSuccess: () => void;
}

// Use const for immutable values
const CHANNEL_TYPES = ['email', 'sms'] as const;
```

## Dependencies

### Core
- `@reduxjs/toolkit` - State management
- `react-hook-form` - Form handling
- `zod` - Schema validation
- `@mui/material` - UI components

### Channel-Specific
- `socket.io-client` - Real-time communication
- `axios` - HTTP client
- `qrcode.react` - QR code generation
- `libphonenumber-js` - Phone validation

## Roadmap

- [ ] Add Slack integration
- [ ] Implement channel analytics
- [ ] Add bulk channel operations
- [ ] Support custom channel plugins
- [ ] Add channel health monitoring

## License

Private - Variance © 2024

## Support

For issues and questions:
- Create an issue in the project repository
- Contact the development team
- Check the main project documentation

---

**Version**: 1.0.66  
**Last Updated**: 2024  
**Maintained by**: Variance Team
