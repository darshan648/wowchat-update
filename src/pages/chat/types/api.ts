// Query and filter types
export interface Filter {
  fieldname: string;
  search?: string | string[];
  sort?: number;
}

export interface QueryParams {
  filters: Filter[];
  globalSearch: string;
  page: number;
  limit: number;
  combineFieldsGroups?: string[][];
}

// API response types
export interface PaginatedResponse<T> {
  list: T[];
  totalPages: number;
  currentPage: number;
  totalCount: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

// Hook parameter types
export interface UseConversationsParams {
  loginApiData: any; // Will be typed properly
  paths: string;
  channelList: any[]; // Will be typed properly
  selectedChannelName: string;
  setSelectedConversationId: (id: string | null) => void;
  selectedConversationId: string | null;
  setFileData: (data: any) => void;
  setSelectedTemplate: (template: any) => void;
  selectMessageChat: any; // Will be typed properly
}

export interface UseChatMessagesParams {
  selectedConversationId: string | null;
  filteredParticipants: any; // Will be typed properly
  setSelectedConversationId: (id: string) => void;
  setFileData: (file: any) => void;
  setSelectedTemplate: (template: any) => void;
  setConversations: (val: any) => void;
  conversations: any[];
  loginApiData: any;
}
