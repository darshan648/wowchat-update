import type { User } from './conversation';

// Message types
export type MessageType = 'INBOUND' | 'OUTBOUND';
export type MessageStatus = 'SENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';

export interface MessageAttachment {
  id: string;
  messageId: string;
  tenantId?: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  mimeType?: string;
  metadata?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export interface BaseMessage {
  id: string;
  conversationId: string;
  userId: string;
  user?: User;
  messageType: MessageType;
  status: MessageStatus;
  text?: string;
  createdAt: string;
  updatedAt: string;
  sequenceNumber?: number;
  replyToId?: string;
}

export interface WhatsAppMessage extends BaseMessage {
  channelType: 'WHATSAPP';
  MessageAttachment?: MessageAttachment[];
  attachments?: MessageAttachment[]; // New API response structure
  quotedMessageId?: string;
  quotedMessage?: WhatsAppMessage;
}

export interface EmailMessage extends BaseMessage {
  channelType: 'EMAIL';
  subject: string;
  htmlBody?: string;
  textBody?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: MessageAttachment[];
}

export interface LiveChatMessage extends BaseMessage {
  channelType: 'LIVE_CHAT';
  MessageAttachment?: MessageAttachment[];
}

export interface MessengerMessage extends BaseMessage {
  channelType: 'MESSENGER' | 'INSTAGRAM' | 'SMS' | 'LINE' | 'TELEGRAM' | 'TEAMS';
  MessageAttachment?: MessageAttachment[];
  quotedMessageId?: string;
  // LINE-specific fields
  content?: string; // LINE uses 'content' field for message text
  htmlContent?: string | null;
  metadata?: {
    mediaType?: string;
    quoteToken?: string;
    replyToken?: string;
    [key: string]: any;
  };
  attachments?: any[]; // LINE attachments array
}

export type Message = WhatsAppMessage | EmailMessage | LiveChatMessage | MessengerMessage;

// Helper type for message updates
export type MessageUpdate = Partial<Omit<BaseMessage, 'id' | 'conversationId'>>;
