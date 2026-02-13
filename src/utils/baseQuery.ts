import type { FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';

import { toast } from 'sonner';
import { fetchBaseQuery } from '@reduxjs/toolkit/query';

import { paths } from 'src/routes/paths';

import { getBackendUrl } from './backend-url';
import {
  getTenantIdLS,
  getAccessTokenLS,
  removeTenantIdLS,
  removeAccessTokenLS,
} from './localStorageUtils';

type CustomFetchBaseQueryError = FetchBaseQueryError & {
  originalStatus?: number;
};

let sessionExpiredNotified = false; // Prevent duplicate session expiration messages

const queryHeaders = (args: string | FetchArgs, api: any, extraOptions: any) => {
  const dynamicFetchBaseQuery = fetchBaseQuery({
    baseUrl: getBackendUrl(),
    prepareHeaders: (headers) => {
      const accessToken = getAccessTokenLS();

      // Check auth state from Redux store instead of localStorage
      // We define a partial type here to avoid circular dependencies with store.ts
      const state = api.getState() as { auth: { loginApiData: { tenantId?: string } | null } };
      const loginDtl = state.auth?.loginApiData;

      const selectedTenantRecord = getTenantIdLS();

      if (accessToken) {
        headers.set('Authorization', `${accessToken}`);
      }

      if (loginDtl?.tenantId) {
        const tenantId = selectedTenantRecord || loginDtl.tenantId;
        headers.set('tenantId', tenantId);
        headers.set('x-tenant-id', tenantId);
      }

      headers.set('Content-Type', 'application/json');
      return headers;
    },
  });

  return dynamicFetchBaseQuery(args, api, extraOptions);
};

const baseQuery = async (args: string | FetchArgs, api: any, extraOptions: any) => {
  const result = await queryHeaders(args, api, extraOptions);
  const error = result.error as CustomFetchBaseQueryError;

  const errorMessage =
    error && error.data && typeof error.data === 'object' && 'message' in error.data
      ? (error.data as { message?: string }).message
      : undefined;

  // CHECK FOR AUTH ENDPOINT
  const requestUrl = typeof args === 'string' ? args : args.url;
  const isAuthRequest = requestUrl.includes('/auth/login');

  if (
    (error?.originalStatus === 403 ||
      error?.status === 403 ||
      ((error?.originalStatus === 401 || error?.status === 401) && !isAuthRequest)) &&
    !sessionExpiredNotified
  ) {
    sessionExpiredNotified = true;

    if (errorMessage === 'Tenant is not ACTIVE' || errorMessage === 'User is not ACTIVE') {
      toast.error('Tenant/User is not active.');
    } else {
      toast.error('Session expired. Please log in again.');
    }

    window.postMessage({ type: 'DISCONNECT_SIP' }, '*');
    removeAccessTokenLS();
    removeTenantIdLS();
    localStorage.removeItem('persist:root');

    setTimeout(() => {
      sessionExpiredNotified = false;
      window.location.href = paths.auth.signIn;
    }, 1500);
  }

  return result;
};

export default baseQuery;
