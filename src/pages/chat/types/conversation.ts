// Core conversation types
export type ConversationStatus = 'OPEN' | 'CLOSED' | 'PENDING' | 'RESOLVED';
export type AssignedType = 'USER' | 'TEAM';

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  companyId?: string | null;
  ProfileURL?: string;
  ContactFieldValue?: ContactFieldValue[];
}

export interface ContactFieldValue {
  id: string;
  fieldId: string;
  value: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  ProfileURL?: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
}

export interface ConversationAssignment {
  id: string;
  assignedType: AssignedType;
  assignedUserId?: string;
  assignedTeamId?: string;
  assignedUser?: User;
  assignedTeam?: Team;
}

export interface Channel {
  id: string;
  channelName: string;
  channelType: ChannelType;
  configId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ChannelType =
  | 'WHATSAPP'
  | 'EMAIL'
  | 'LIVE_CHAT'
  | 'VOICE'
  | 'MESSENGER'
  | 'INSTAGRAM'
  | 'SMS'
  | 'LINE'
  | 'TELEGRAM'
  | 'TEAMS';

export interface Conversation {
  id: string;
  status: ConversationStatus;
  contact: Contact;
  channel: Channel;
  channelId: string;
  threadKey?: string;
  pinMessageId?: string;
  lastMessage?: string;
  lastEmail?: string;
  lastLiveChatMessage?: string;
  lastLineMessage?: string;
  lastInstagramMessage?: string;
  lastMessengerMessage?: string;
  lastSMSMessage?: string;
  lastTelegramMessage?: string;
  lastMicrosoftTeamsMessage?: string;
  conversationassign: ConversationAssignment[];
  assignUserListName: string[];
  msExtraData?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  lastActivity: string;
}
