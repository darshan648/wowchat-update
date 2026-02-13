/**
 * Comprehensive type definitions for Reports module
 * Replaces scattered 'any' types with proper TypeScript interfaces
 */

// ============================================================================
// API Response Types
// ============================================================================

export interface ContactInfo {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  email?: string;
  company?: {
    id: string;
    name: string;
  };
}

export interface UserInfo {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  name?: string;
}

export interface TeamInfo {
  id: string;
  name: string;
  teamName: string;
}

export interface ChannelInfo {
  id: string;
  channelName: string;
  channelType: ChannelType;
  name?: string;
}

// ============================================================================
// Call Log Types
// ============================================================================

export interface CallLogRaw {
  id: string;
  source: string;
  destination: string;
  status: string;
  direction: 'INBOUND' | 'OUTBOUND';
  duration: number;
  billSec: number;
  callDateTs: string;
  recordingUrl?: string;
  extentionId?: string;
  contact: ContactInfo;
  user: UserInfo;
}

export interface PartyInfo {
  number: string;
  display: string;
  contactId: string | null;
  numberView: boolean;
}

export interface CallParties {
  from: PartyInfo;
  to: PartyInfo;
}

export interface CallLogTransformed extends CallLogRaw {
  updateNumber: string;
  updatedName: string;
  internalCallName: string;
  parties: CallParties;
}

// ============================================================================
// Conversation Types
// ============================================================================

export interface ConversationRaw {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  outbound: number;
  inbound: number;
  total: number;
  contact: ContactInfo;
  channel: ChannelInfo;
  assignedUser?: UserInfo;
  assignedTeam?: TeamInfo;
}

export interface ConversationTransformed {
  date: string;
  conversationId: string;
  createdTime: string;
  lastModified: string;
  receivedMessages: number;
  totalMessages: number;
  sentMessages: number;
  assignTo: string;
  status: string;
  channel: string;
  contactName: string;
  channelType: string;
  accountName: string;
}

// ============================================================================
// Message Report Types
// ============================================================================

export type MessageDirection = 'INBOUND' | 'OUTBOUND';
export type ChannelType =
  | 'WHATSAPP'
  | 'LIVE_CHAT'
  | 'EMAIL'
  | 'INSTAGRAM'
  | 'MESSENGER'
  | 'LINE'
  | 'SMS'
  | 'VOICE';

export interface MessageReportData {
  date?: string;
  hour?: string;
  INBOUND?: number;
  OUTBOUND?: number;
  whatsapp?: number;
  live_chat?: number;
  email?: number;
  instagram?: number;
  messenger?: number;
  line?: number;
  sms?: number;
}

export interface ConversationReportData {
  date?: string;
  hour?: string;
  total: number;
  openConversation: number;
  closeConversation: number;
}

// ============================================================================
// Chart Types
// ============================================================================

export interface ChartSeriesConfig {
  dataKey: string;
  labelKey: string;
}

export interface ChartDataPoint {
  name: string;
  data: number[];
  group?: string;
}

export interface ChartSeries {
  name: string;
  categories: string[];
  data: ChartDataPoint[];
}

export interface ChartData {
  series: ChartSeries[];
}

export type TimeDuration = 'hours' | 'date' | 'month';

// ============================================================================
// Filter Types
// ============================================================================

export type FilterType = 'channel' | 'channel_type' | 'teams' | 'user';

export interface ChannelFilterValue {
  id: string;
  channelName: string;
  channelType: ChannelType;
  label?: string;
}

export interface ChannelTypeFilterValue {
  id: ChannelType;
  label: string;
  value: ChannelType;
}

export interface TeamFilterValue {
  id: string;
  teamName: string;
  name?: string;
  ProfileURL?: string;
}

export interface UserFilterValue {
  id: string;
  name: string;
  email: string;
  ProfileURL?: string;
  isUser?: boolean;
}

export type FilterValue =
  | { type: 'channel'; data: ChannelFilterValue }
  | { type: 'channel_type'; data: ChannelTypeFilterValue }
  | { type: 'teams'; data: TeamFilterValue }
  | { type: 'user'; data: UserFilterValue };

// ============================================================================
// API Parameter Types
// ============================================================================

export interface FetchCallLogsParams {
  filters: Array<{
    fieldname: string;
    search?: string;
    sort?: number;
  }>;
  globalSearch: string;
  page: number;
  limit: number;
}

export interface FetchConversationParams extends FetchCallLogsParams {
  combineFieldsGroups?: string[][];
}

export interface ReportFilterParams {
  channel_id?: string;
  channel_type?: string;
  groupby_type?: string;
  assignedTeamId?: string | null;
  assignedContactId?: string | null;
  from?: string | Date | null;
  to?: string | Date | null;
  isExport?: boolean;
  timezone?: string;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ListResponse<T> {
  list: T[];
  total: number;
}

export interface ReportResponse<T> {
  data: {
    list?: T[];
    messageList?: T[];
    conversationList?: T[];
    timeDuration?: string;
    total?: number;
    url?: string;
  };
  status: number;
}

export interface ExportResponse {
  data: {
    url: string;
  };
  status: number;
}

// ============================================================================
// Validation Types
// ============================================================================

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface DateRangeValidation extends ValidationResult {
  maxDays?: number;
}

// ============================================================================
// Error Types
// ============================================================================

export interface ReportError {
  data?: {
    message?: string;
  };
  status?: number;
  error?: string;
}

export type ErrorMessageMap = Record<string, string>;

// ============================================================================
// Hook Return Types
// ============================================================================

export interface CallRecordingState {
  recordingModalOpen: boolean;
  currentRecording: CallLogTransformed | null;
  audioUrl: string | null;
  currentlyPlayingId: string | null;
  isRecordingLoading: boolean;
}

export interface CallRecordingHandlers {
  handleCallRecording: (id: string) => void;
  handleCloseModal: () => void;
  handleDownload: () => void;
}

export interface NavigationUrls {
  editHref: (id: string) => string;
  contactDetailHref: (id: string) => string;
  accountDetailHref: (id: string) => string;
}

// ============================================================================
// Transformer Function Types
// ============================================================================

export type DataTransformer<TInput, TOutput> = (input: TInput) => TOutput;

export type AsyncDataTransformer<TInput, TOutput> = (input: TInput) => Promise<TOutput>;

export type ChartDataTransformer = (
  res: ReportResponse<any>,
  timeDuration: string | null,
  months: string[],
  t: (key: string) => string,
  filter: any,
  groupBy?: string
) => ChartData;

// ============================================================================
// Utility Types
// ============================================================================

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type Maybe<T> = T | null | undefined;

// Helper type for removing empty keys
export type NonEmptyObject<T> = {
  [K in keyof T as T[K] extends null | undefined | '' ? never : K]: T[K];
};
