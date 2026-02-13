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

const CHANNEL_API = {
  list: 'api/channels/list',
  add: 'api/channels',
  update: 'api/channels',
  details: 'api/channels/details',
  delete: 'api/channels',
  assign: 'channel/assignchannel',

  msSync: 'channel/ms-sync',
  sendMail: 'channel/sendMail',
};

export const channelApi = createApi({
  reducerPath: 'channelApi',
  baseQuery,
  endpoints: (builder) => ({
    // ----------------------------------------------------------------------
    // NOTE FOR DEVELOPERS:
    // Please maintain the following order for endpoints ensuring CRUD consistency:
    // 1. List (Filter)
    // 2. Details
    // 3. Create
    // 4. Update
    // 5. Delete
    // ----------------------------------------------------------------------

    filterChannel: builder.mutation({
      query: (filterQuery) => ({
        url: CHANNEL_API.list,
        method: 'POST',
        body: Object.keys(filterQuery).length > 0 ? filterQuery : { filters: [] },
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: { list?: ChannelListType[]; total: number } }) => ({
        list: response?.data?.list ?? [],
        total: response?.data?.total ?? 0,
      }),
    }),

    getChannelDtl: builder.mutation({
      query: (id: string) => ({
        url: `${CHANNEL_API.details}/${id}`,
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: any }) => ({
        data: { channel: response.data },
      }),
    }),

    createChannel: builder.mutation({
      query: (newChannel) => ({
        url: CHANNEL_API.add,
        method: 'POST',
        body: newChannel,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    updateChannel: builder.mutation({
      query: ({ id, updates }) => ({
        url: `${CHANNEL_API.update}/${id}`,
        method: 'PUT',
        body: updates,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    deleteChannels: builder.mutation({
      query: (id: string) => ({
        url: `${CHANNEL_API.delete}/${id}`,
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    sendIVRRequest: builder.mutation({
      query: (ivrPayload) => ({
        url: CHANNEL_API.sendMail,
        method: 'POST',
        body: ivrPayload,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    sendDIDRequest: builder.mutation({
      query: (didPayload) => ({
        url: CHANNEL_API.sendMail,
        method: 'POST',
        body: didPayload,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    assignChannel: builder.mutation({
      query: (payload) => ({
        url: CHANNEL_API.assign,
        method: 'POST',
        body: payload,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    syncMiscrosoftTeamsContact: builder.mutation({
      query: (payload) => ({
        url: CHANNEL_API.msSync,
        method: 'POST',
        body: payload,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
  }),
});

export const {
  useFilterChannelMutation,
  useGetChannelDtlMutation,
  useCreateChannelMutation,
  useUpdateChannelMutation,
  useDeleteChannelsMutation,
  useSendIVRRequestMutation,
  useSendDIDRequestMutation,
  useAssignChannelMutation,

  useSyncMiscrosoftTeamsContactMutation,
} = channelApi;
