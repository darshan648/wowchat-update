import { useCallback } from 'react';

import {
  normalizeModuleKey,
  normalizeModuleKeys,
  type PermissionsMap,
  type PermissionActionKey,
} from './permission-utils';

export function usePermissionChecks(permissions: PermissionsMap | null) {
  const hasPermission = useCallback(
    (module: string | string[]): boolean => {
      const check = (m: string) => {
        const key = normalizeModuleKey(m);
        return key === 'setting' || key === 'bill' || key === 'billing'
          ? true
          : !!permissions?.[key]?.view;
      };

      if (Array.isArray(module)) {
        return normalizeModuleKeys(module).some(check);
      }

      return check(module);
    },
    [permissions]
  );

  const hasModuleActionPermission = useCallback(
    (moduleName: string | string[], actionType: PermissionActionKey | string): boolean => {
      const action = actionType as PermissionActionKey;
      const check = (m: string) => {
        const key = normalizeModuleKey(m);
        return !!permissions?.[key]?.[action];
      };

      if (Array.isArray(moduleName)) {
        return normalizeModuleKeys(moduleName).some(check);
      }

      return check(moduleName);
    },
    [permissions]
  );

  return { hasPermission, hasModuleActionPermission };
}
