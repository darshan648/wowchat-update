import { settingApi } from '../../../slice/settingApi';

export const organizationApi = settingApi.injectEndpoints({
  endpoints: (builder) => ({
    updatetenantsetting: builder.mutation({
      query: ({ ...fields }: any) => ({
        url: 'api/tenants/updatetenantsetting',
        method: 'POST',
        body: { ...fields },
      }),
    }),
  }),
});

export const { useUpdatetenantsettingMutation } = organizationApi;
