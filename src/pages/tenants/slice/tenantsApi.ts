import { createApi } from '@reduxjs/toolkit/query/react';

import baseQuery from 'src/utils/baseQuery';

import type { ITenant, IDefaultFilter } from '../tenants.types';

const TENANT_API = {
  list: 'api/tenants/list',
  add: 'api/tenants/add',
  update: 'api/tenants',
  details: 'api/tenants/details',
  delete: 'api/tenants/delete',
  limit: 'api/tenants/limit',
};

export const tenantApi = createApi({
  reducerPath: 'tenantApi',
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

    filterTenant: builder.mutation({
      query: (filterQuery: IDefaultFilter) => ({
        url: TENANT_API.list,
        method: 'POST',
        body: filterQuery,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: {
        data?: { tenant?: { list?: ITenant[]; total?: number } };
      }) => ({
        list: response?.data?.tenant?.list?.map((listItem) => ({ ...listItem })) ?? [],
        total: response?.data?.tenant?.total ?? 0,
      }),
    }),

    getTenantDtl: builder.mutation({
      query: (id: string) => ({
        url: `${TENANT_API.details}/${id}`,
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    createTenant: builder.mutation<ITenant, Partial<ITenant>>({
      query: (newTenant) => ({
        url: TENANT_API.add,
        method: 'POST',
        body: newTenant,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (response: { data?: { tenant: ITenant }; success: boolean }): ITenant =>
        response.success && response.data?.tenant ? response.data.tenant : ({} as ITenant),
    }),

    updateTenant: builder.mutation<ITenant, { id: string; updates: Partial<ITenant> }>({
      query: ({ id, updates }) => ({
        url: `${TENANT_API.update}/${id}`,
        method: 'PUT',
        body: updates,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    deleteTenant: builder.mutation<void, string>({
      query: (id: string) => ({
        url: `${TENANT_API.update}/${id}`,
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    updateLimit: builder.mutation({
      query: (upateData) => ({
        url: TENANT_API.limit,
        method: 'POST',
        body: upateData,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
  }),
});

export const {
  useFilterTenantMutation,
  useCreateTenantMutation,
  useUpdateTenantMutation,
  useGetTenantDtlMutation,
  useDeleteTenantMutation,
  useUpdateLimitMutation,
} = tenantApi;
