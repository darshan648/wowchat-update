import { createApi } from '@reduxjs/toolkit/query/react';

import baseQuery from 'src/utils/baseQuery';

export interface ChannelListType {
  channelName: string;
  channelType: string;
  configId: string;
  createdAt: string;
  id: string;
  teamId: string | null;
  tenantId: string;
  updatedAt: string;
}

const CHAT_API = {
  // conversation
  filterConversation: 'api/conversations/list',
  createConversation: 'api/conversations',
  updateConversation: 'api/conversations',
  conversationDetails: 'api/conversation/details',
  deleteConversation: 'api/conversations',
  assignConversation: 'api/conversation/assignconversation',
  // message
  getMessageList: 'api/messages/list',
  updateMessageMarkAsRead: 'api/messages/markAsRead',
  updateMessengerMarkAsRead: 'api/message/read-message',
  updateLineMarkAsRead: 'api/message/line-read',
  sendMessage: 'api/messages/send',
  getMessageDetails: 'api/messages',
  // media
  getMediaUrl: 'api/storage/get-signed-url',
  putPresignedMediaUrl: 'api/storage/upload-url',
  // call
  getCallList: 'api/call/list',
  getCallDetails: 'api/call/details',
  getCallStreamRecording: 'api/call/streamRecording',
  exportcall: 'api/call/export',
  syncCallLoglist: 'api/call/syncTenantCDR',
  // email
  getEmailList: 'api/messages/list',
  sendEmail: 'api/messages/send',
  // AI
  generateResponse: 'api/genai/generateResponse',
};

export const chatApi = createApi({
  reducerPath: 'chatApi',
  baseQuery,
  endpoints: (builder) => ({
    filterConversation: builder.mutation({
      query: (filterQuery) => ({
        url: CHAT_API.filterConversation,
        method: 'POST',
        body: filterQuery,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: {
        data?: { list?: any[]; total?: number; totalPages?: number };
      }) => ({
        list: response?.data?.list ?? [],
        totalPages: response?.data?.totalPages ?? 0,
        total: response?.data?.total ?? 0,
      }),
    }),
    createConversation: builder.mutation({
      query: (newConversation) => ({
        url: CHAT_API.createConversation,
        method: 'POST',
        body: newConversation,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    updateConversation: builder.mutation({
      query: ({ id, updates }) => ({
        url: `${CHAT_API.updateConversation}/${id}`,
        method: 'PUT',
        body: updates,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    conversationDetails: builder.mutation({
      query: (updateConversation) => ({
        url: CHAT_API.conversationDetails,
        method: 'POST',
        body: updateConversation,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    deleteConversation: builder.mutation({
      query: (id: string) => ({
        url: `${CHAT_API.deleteConversation}/${id}`,
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    getMessageList: builder.mutation({
      query: (messageFilter) => ({
        url: CHAT_API.getMessageList,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: {
        data?: { messages?: any; totalPages?: number; total?: number };
      }) => ({
        list: response?.data?.messages ?? [],
        totalPages: response?.data?.totalPages ?? 0,
        total: response?.data?.total ?? 0,
      }),
    }),
    updateMessageMarkAsRead: builder.mutation({
      query: (messageFilter) => ({
        url: CHAT_API.updateMessageMarkAsRead,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: { message?: any } }) => ({
        list: response?.data?.message?.list ?? [],
        totalPages: response?.data?.message?.totalPages ?? 0,
      }),
    }),
    updateMessengerMarkAsRead: builder.mutation({
      query: (messageFilter) => ({
        url: CHAT_API.updateMessengerMarkAsRead,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    updateLineMarkAsRead: builder.mutation({
      query: (messageFilter) => ({
        url: CHAT_API.updateLineMarkAsRead,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    sendMessage: builder.mutation({
      query: (messageDetails) => ({
        url: CHAT_API.sendMessage,
        method: 'POST',
        body: messageDetails,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: any }) => response?.data ?? null,
    }),
    getMessageDetails: builder.mutation({
      query: (id) => ({
        url: `${CHAT_API.getMessageDetails}/${id}`,
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    getMediaUrl: builder.mutation<string, any>({
      query: (fileName) => ({
        url: CHAT_API.getMediaUrl,
        method: 'POST',
        body: fileName,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: { url?: string } | string }) => {
        if (typeof response?.data === 'string') {
          return response.data;
        }
        return response?.data?.url ?? '';
      },
    }),
    fetchMediaUrl: builder.query<string, any>({
      query: (fileName) => ({
        url: CHAT_API.getMediaUrl,
        method: 'POST',
        body: fileName,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: { url?: string } | string }) => {
        if (typeof response?.data === 'string') {
          return response.data;
        }
        return response?.data?.url ?? '';
      },
    }),
    putPresignedMediaUrl: builder.mutation({
      query: (fileName) => ({
        url: CHAT_API.putPresignedMediaUrl,
        method: 'POST',
        body: fileName,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: any }) => response?.data ?? '',
    }),
    getCallList: builder.mutation({
      query: (messageFilter) => ({
        url: CHAT_API.getCallList,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: { call?: any } }) => ({
        list: response?.data?.call?.list ?? [],
        totalPages: response?.data?.call?.totalPages ?? 0,
        total: response?.data?.call?.total,
      }),
    }),
    getCallDetails: builder.mutation({
      query: (messageFilter) => ({
        url: CHAT_API.getCallDetails,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: any }) => response?.data?.call ?? '',
    }),
    getCallStreamRecording: builder.mutation<string | { error: string }, { id: string }>({
      query: (messageFilter) => ({
        url: CHAT_API.getCallStreamRecording,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
        responseHandler: async (response) => {
          const contentType = response.headers.get('content-type');
          if (contentType?.includes('application/json')) {
            return response.json();
          }
          return response.blob();
        },
      }),
      transformResponse: async (data: Blob | { error: string }) => {
        if ('error' in data) {
          return data;
        }

        const reader = new FileReader();
        return new Promise<string>((resolve, reject) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(data);
        });
      },
    }),
    exportcall: builder.mutation({
      query: (filter) => ({
        url: CHAT_API.exportcall,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    getEmailList: builder.mutation({
      query: (messageFilter) => ({
        url: CHAT_API.getEmailList,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: {
        data?: { messages?: any; totalPages?: number; total?: number };
      }) => ({
        list: response?.data?.messages ?? [],
        totalPages: response?.data?.totalPages ?? 0,
        total: response?.data?.total ?? 0,
      }),
    }),
    sendEmail: builder.mutation({
      query: (emailDetails) => ({
        url: CHAT_API.sendEmail,
        method: 'POST',
        body: emailDetails,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    syncCallLoglist: builder.mutation({
      query: (emailDetails) => ({
        url: CHAT_API.syncCallLoglist,
        method: 'POST',
        body: emailDetails,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    assignConversation: builder.mutation({
      query: (payload) => ({
        url: CHAT_API.assignConversation,
        method: 'POST',
        body: payload,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    generateResponse: builder.mutation({
      query: (payload: string) => ({
        url: CHAT_API.generateResponse,
        method: 'POST',
        body: { prompt: payload },
        headers: { 'Content-Type': 'application/json' },
      }),
      transformResponse: (response: { data?: { text: string; usedTokens: number } }) => {
        const generatedText = response.data?.text ?? '';
        return generatedText;
      },
    }),
  }),
});

export const {
  useFilterConversationMutation,
  useCreateConversationMutation,
  useConversationDetailsMutation,
  useGetMessageListMutation,
  useSendMessageMutation,
  useGetMediaUrlMutation,
  useFetchMediaUrlQuery,
  usePutPresignedMediaUrlMutation,
  useGetCallListMutation,
  useExportcallMutation,
  useUpdateConversationMutation,
  useGetMessageDetailsMutation,
  useGetCallDetailsMutation,
  useGetCallStreamRecordingMutation,
  useUpdateMessageMarkAsReadMutation,
  useUpdateLineMarkAsReadMutation,
  useUpdateMessengerMarkAsReadMutation,
  useGetEmailListMutation,
  useSendEmailMutation,
  useDeleteConversationMutation,
  useSyncCallLoglistMutation,
  useAssignConversationMutation,

  useGenerateResponseMutation,
} = chatApi;
