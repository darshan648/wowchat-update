import { settingApi } from '../../../slice/settingApi';

export const didApi = settingApi.injectEndpoints({
  endpoints: (builder) => ({
    // DID list
    getDidList: builder.mutation({
      query: (didFilter) => ({
        url: 'did/list',
        method: 'POST',
        body: didFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: { did?: { list?: any; total?: number } } }) => {
        const obj = {
          list:
            response?.data?.did?.list?.map((item: any) => ({
              ...item,
              // labels,
            })) ?? [],
          total: response?.data?.did?.total ?? 0,
        };

        return obj;
      },
    }),
    getDidNumber: builder.mutation({
      query: (didFilter) => ({
        url: 'billing/didsList',
        method: 'POST',
        body: didFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    addDid: builder.mutation({
      query: (didFilter) => ({
        url: 'did/add',
        method: 'POST',
        body: didFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    updateDid: builder.mutation({
      query: (didFilter) => ({
        url: 'did/update',
        method: 'POST',
        body: didFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
  }),
});

export const {
  useGetDidListMutation,
  useGetDidNumberMutation,
  useAddDidMutation,
  useUpdateDidMutation,
} = didApi;
