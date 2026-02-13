import { settingApi } from '../../../slice/settingApi';

// API endpoint constants
const TEMPLATE_API = {
  list: 'api/templates/list',
  sync: 'api/templates/sync',
};

// Template type definition
export interface ITemplate {
  id?: string;
  name?: string;
  content?: string;
  channelId?: string;
  // Add other template properties as needed
}

export const templateApi = settingApi.injectEndpoints({
  endpoints: (builder) => ({
    // ----------------------------------------------------------------------
    // NOTE FOR DEVELOPERS:
    // Please maintain the following order for endpoints ensuring CRUD consistency:
    // 1. List (Filter)
    // 2. Details
    // 3. Create
    // 4. Update
    // 5. Delete
    // 6. Sync
    // ----------------------------------------------------------------------

    filterTemplate: builder.mutation({
      query: (templateQuery) => ({
        url: TEMPLATE_API.list,
        method: 'POST',
        body: templateQuery,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: {
        data?: { messageTemplate?: { list?: any[]; total?: number; totalPages?: number } };
      }) => ({
        list: response?.data?.messageTemplate?.list ?? [],
        total: response?.data?.messageTemplate?.total ?? 0,
        totalPages: response?.data?.messageTemplate?.totalPages ?? 0,
      }),
    }),

    syncTemplates: builder.mutation<any, string>({
      query: (channelId) => ({
        url: TEMPLATE_API.sync,
        method: 'POST',
        body: { channelId },
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
  }),
});

export const { useFilterTemplateMutation, useSyncTemplatesMutation } = templateApi;
