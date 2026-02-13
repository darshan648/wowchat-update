import { settingApi } from '../../../slice/settingApi';

interface IWebhook {
  id: string;
  url: string;
  event: string;
  isActive: boolean;
  [key: string]: any;
}

const WEBHOOK_API = {
  list: 'api/settingwebhooks/list',
  add: 'api/settingwebhooks',
  update: 'api/settingwebhooks',
  details: 'api/settingwebhooks/details',
  delete: 'api/settingwebhooks',
};

export const webhookApi = settingApi.injectEndpoints({
  endpoints: (builder) => ({
    filterWebhook: builder.mutation({
      query: (filter) => ({
        url: WEBHOOK_API.list,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    createWebhook: builder.mutation<IWebhook, Partial<IWebhook>>({
      query: (newWebhook) => ({
        url: WEBHOOK_API.add,
        method: 'POST',
        body: newWebhook,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    updateWebhook: builder.mutation<IWebhook, { id: string; updates: Partial<IWebhook> }>({
      query: ({ id, updates }) => ({
        url: `${WEBHOOK_API.update}/${id}`,
        method: 'PUT',
        body: updates,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    getWebhookDtl: builder.mutation({
      query: (id: string) => ({
        url: `${WEBHOOK_API.details}/${id}`,
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    deleteWebhooks: builder.mutation<{ success: boolean }, string[]>({
      query: (ids) => ({
        url: WEBHOOK_API.delete,
        method: 'DELETE',
        body: { ids },
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
  }),
});

export const {
  useFilterWebhookMutation,
  useCreateWebhookMutation,
  useUpdateWebhookMutation,
  useGetWebhookDtlMutation,
  useDeleteWebhooksMutation,
} = webhookApi;
