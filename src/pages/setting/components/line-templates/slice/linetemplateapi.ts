import { settingApi } from '../../../slice/settingApi';

const LINE_TEMPLATE_API = {
  list: 'api/templates/list',
  add: 'api/templates',
  update: 'api/templates',
  details: 'api/templates/details',
  delete: 'api/templates',
};

export const lineTemplateApi = settingApi.injectEndpoints({
  endpoints: (builder) => ({
    filterLineTemplate: builder.mutation({
      query: (filter) => ({
        url: LINE_TEMPLATE_API.list,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: any) => {
        const obj = {
          list:
            response?.data?.messageTemplate?.list?.map((item: any) => ({
              ...item,
            })) ?? [],
          total: response?.data?.messageTemplate?.total ?? 0,
        };
        return obj;
      },
    }),

    createLineTemplate: builder.mutation<any, Partial<any>>({
      query: (newTemplate) => ({
        url: LINE_TEMPLATE_API.add,
        method: 'POST',
        body: newTemplate,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    updateLineTemplate: builder.mutation<any, { id: string; updates: Partial<any> }>({
      query: ({ id, updates }) => ({
        url: `${LINE_TEMPLATE_API.update}/${id}`,
        method: 'PUT',
        body: updates,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    getLineTemplateDtl: builder.mutation({
      query: (id: string) => ({
        url: `${LINE_TEMPLATE_API.details}/${id}`,
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    deleteLineTemplates: builder.mutation({
      query: (id: string) => ({
        url: `${LINE_TEMPLATE_API.delete}/${id}`,
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
  }),
});

export const {
  useFilterLineTemplateMutation,
  useCreateLineTemplateMutation,
  useUpdateLineTemplateMutation,
  useGetLineTemplateDtlMutation,
  useDeleteLineTemplatesMutation,
} = lineTemplateApi;
