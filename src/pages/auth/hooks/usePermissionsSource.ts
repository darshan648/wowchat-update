import { useMemo } from 'react';

import type { PermissionsMap } from './permission-utils';

function getPersistedPermissions(): PermissionsMap | null {
  try {
    const persistRoot = localStorage.getItem('persist:root');
    if (!persistRoot) return null;

    const userPersistData = JSON.parse(persistRoot);
    const authData = JSON.parse(userPersistData?.auth ?? '{}');
    return authData?.loginApiData?.permissions ?? null;
  } catch {
    return null;
  }
}

function getLoginPermissions(loginApiData: unknown): PermissionsMap | null {
  if (!loginApiData || typeof loginApiData !== 'object') return null;
  if (!('permissions' in loginApiData)) return null;

  const permissions = (loginApiData as any).permissions;
  if (!permissions || typeof permissions !== 'object') return null;
  return permissions as PermissionsMap;
}

export function usePermissionsSource(loginApiData: unknown): PermissionsMap | null {
  return useMemo(() => {
    const loginPermissions = getLoginPermissions(loginApiData);
    const persistedPermissions = loginPermissions ? null : getPersistedPermissions();
    const resolved = loginPermissions ?? persistedPermissions;

    if (!resolved) return null;

    return {
      // ['custom-fields']: { view: true, create: true, edit: true, delete: true },
      // ['linetemplate']: { view: true, create: true, edit: true, delete: true },
      // ['lifecycle']: { view: true, create: true, edit: true, delete: true },
      ...resolved,
      // ['team']: { view: true, create: true, edit: true, delete: true },
    };

    // return {
    //   dashboard: {
    //     view: true,
    //   },
    //   company: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //     import: true,
    //     export: true,
    //   },
    //   contact: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //     import: true,
    //     export: true,
    //   },
    //   inbox: {
    //     view: true,
    //   },
    //   conversation: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     export: true,
    //   },
    //   campaign: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //   },
    //   channel: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //   },
    //   user: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //   },
    //   label: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //   },
    //   team: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //   },
    //   template: {
    //     view: true,
    //     create: true,
    //   },
    //   call: {
    //     view: true,
    //     export: true,
    //   },
    //   tenants: {
    //     view: true,
    //     list: true,
    //     edit: true,
    //     create: true,
    //     delete: true,
    //   },
    //   ticket: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //     export: true,
    //   },
    //   organization: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //   },
    //   bill: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //   },
    //   tamplate: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //   },
    //   webhook: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //   },
    //   discount: {
    //     view: true,
    //     create: true,
    //     edit: true,
    //     delete: true,
    //   },
    // };
  }, [loginApiData]);
}
