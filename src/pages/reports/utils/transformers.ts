/**
 * Data transformation utilities for Reports module
 * Extracts inline transformation logic into reusable, testable functions
 */

import { formatCallParties } from '../utils';

import type {
  CallLogRaw,
  ContactInfo,
  ConversationRaw,
  CallLogTransformed,
  ConversationTransformed,
} from '../types';

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Formats full name from first and last name
 */
export function formatFullName(
  person: { firstName?: string; lastName?: string } | null | undefined
): string {
  if (!person) return '';
  return `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim();
}

/**
 * Safely extracts phone number
 */
export function extractPhoneNumber(contact: ContactInfo | null | undefined): string {
  return contact?.phone ?? '';
}

/**
 * Safely extracts contact name
 */
export function extractContactName(contact: ContactInfo | null | undefined): string {
  if (!contact) return '-';
  const fullName = formatFullName(contact);
  return fullName || '-';
}

/**
 * Safely extracts company name
 */
export function extractCompanyName(contact: ContactInfo | null | undefined): string {
  return contact?.company?.name ?? '';
}

// ============================================================================
// Call Log Transformers
// ============================================================================

/**
 * Transforms raw call log data from API to display format
 *
 * @param log - Raw call log data from API
 * @returns Transformed call log with computed fields
 *
 * @example
 * const transformed = transformCallLogData(rawLog);
 * console.log(transformed.updatedName); // "John Doe"
 */
export function transformCallLogData(log: CallLogRaw): CallLogTransformed {
  return {
    ...log,
    updateNumber: extractPhoneNumber(log.contact),
    updatedName: formatFullName(log.contact),
    internalCallName: formatFullName(log.user),
    parties: formatCallParties(log),
  };
}

/**
 * Batch transforms multiple call logs
 */
export function transformCallLogList(logs: CallLogRaw[]): CallLogTransformed[] {
  return logs.map(transformCallLogData);
}

// ============================================================================
// Conversation Transformers
// ============================================================================

/**
 * Transforms raw conversation data from API to table row format
 *
 * @param conversation - Raw conversation data from API
 * @returns Transformed conversation for table display
 *
 * @example
 * const row = transformConversationData(rawConversation);
 * console.log(row.contactName); // "Jane Smith"
 */
export function transformConversationData(conversation: ConversationRaw): ConversationTransformed {
  const {
    id,
    createdAt,
    updatedAt,
    contact,
    status,
    outbound,
    inbound,
    total,
    channel,
    assignedUser,
    assignedTeam,
  } = conversation;

  return {
    date: createdAt,
    conversationId: id,
    createdTime: createdAt,
    lastModified: updatedAt,
    receivedMessages: inbound ?? 0,
    totalMessages: total ?? 0,
    sentMessages: outbound ?? 0,
    assignTo: assignedUser?.name ?? assignedTeam?.name ?? '',
    status: status ?? '-',
    channel: channel?.channelName ?? '-',
    contactName: extractContactName(contact),
    channelType: channel?.channelType ?? '-',
    accountName: extractCompanyName(contact),
  };
}

/**
 * Batch transforms multiple conversations
 */
export function transformConversationList(
  conversations: ConversationRaw[]
): ConversationTransformed[] {
  return conversations.map(transformConversationData);
}

// ============================================================================
// Generic Transformers
// ============================================================================

/**
 * Generic transformer for list responses
 * Applies a transformation function to each item in the list
 */
export function transformListResponse<TInput, TOutput>(
  response: { list: TInput[]; total: number },
  transformer: (item: TInput) => TOutput
): { list: TOutput[]; total: number } {
  return {
    list: response.list.map(transformer),
    total: response.total,
  };
}

/**
 * Async version for transformers that need async operations
 */
export async function transformListResponseAsync<TInput, TOutput>(
  response: { list: TInput[]; total: number },
  transformer: (item: TInput) => Promise<TOutput>
): Promise<{ list: TOutput[]; total: number }> {
  return {
    list: await Promise.all(response.list.map(transformer)),
    total: response.total,
  };
}

// ============================================================================
// Validation Helpers
// ============================================================================

/**
 * Validates that required fields are present in transformed data
 */
export function validateTransformedCallLog(log: CallLogTransformed): boolean {
  return !!(log.id && log.source && log.destination && log.callDateTs && log.parties);
}

/**
 * Validates transformed conversation data
 */
export function validateTransformedConversation(conversation: ConversationTransformed): boolean {
  return !!(conversation.conversationId && conversation.createdTime && conversation.contactName);
}

// ============================================================================
// Export All
// ============================================================================

export const transformers = {
  // Call Logs
  transformCallLogData,
  transformCallLogList,

  // Conversations
  transformConversationData,
  transformConversationList,

  // Generic
  transformListResponse,
  transformListResponseAsync,

  // Helpers
  formatFullName,
  extractPhoneNumber,
  extractContactName,
  extractCompanyName,

  // Validation
  validateTransformedCallLog,
  validateTransformedConversation,
};
