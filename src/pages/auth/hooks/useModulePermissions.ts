import { useMemo } from 'react';

import { normalizeModuleKey } from './permission-utils';
import { usePremissionContext } from './use-permissions-context';

interface ModulePermissions {
  isView: boolean;
  isCreate: boolean;
  isImport: boolean;
  isExport: boolean;
  isEdit: boolean;
  isDelete: boolean;
}

export const useModulePermissions = (moduleName: string): ModulePermissions => {
  const { hasModuleActionPermission } = usePremissionContext();
  const key = normalizeModuleKey(moduleName);
  return useMemo(
    () => ({
      isView: hasModuleActionPermission(key, 'view'),
      isCreate: hasModuleActionPermission(key, 'create'),
      isImport: hasModuleActionPermission(key, 'import'),
      isExport: hasModuleActionPermission(key, 'export'),
      isEdit: hasModuleActionPermission(key, 'edit'),
      isDelete: hasModuleActionPermission(key, 'delete'),
    }),
    [hasModuleActionPermission, key]
  );
};
