// Re-export all types from a central location
export * from './conversation';
export * from './message';
export * from './api';

// Common utility types
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type ID = string;
export type Timestamp = string;

// Event types for WebSocket
export interface WebSocketEvent<T = any> {
  type: string;
  payload: T;
}

export type WebSocketEventType =
  | 'MESSAGE_UPSERT'
  | 'CONVERSATION_UPSERT'
  | 'PING'
  | 'PONG'
  | 'CONNECTED'
  | 'DISCONNECTED';
