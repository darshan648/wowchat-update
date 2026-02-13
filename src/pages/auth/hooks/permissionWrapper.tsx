import type { RootState } from 'src/redux/store';

import { Navigate, useLocation } from 'react-router';

import { useAppSelector } from 'src/hook/hooks';

import { PermissionGate } from './permission-gate';
import { usePremissionContext } from './use-permissions-context';
import { PermissionLoadingScreen } from './permission-loading-screen';

export const PermissionWrapper = ({
  module,
  children,
}: {
  module: string | string[];
  children: React.ReactNode;
}) => {
  const { hasPermission, permissions } = usePremissionContext();
  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);

  const location = useLocation();

  if ((loginApiData as any)?.tenant?.id && !permissions) {
    return <PermissionLoadingScreen />;
  }

  const isOnlyBilling =
    permissions?.billing?.view &&
    Object.keys(permissions)?.every(
      (key) => key === 'billing' || !Object.values(permissions[key] || {}).some((v) => v === true)
    );

  if (location?.pathname === '/dashboard' && isOnlyBilling && (loginApiData as any)?.tenant?.id) {
    return <Navigate to="/setting/billing" replace />;
  }

  // 🔐 Module permission check
  const hasModulePermission =
    typeof module === 'string'
      ? hasPermission(module)
      : Array.isArray(module)
        ? module.every((m) => hasPermission(m))
        : false;

  return (
    <PermissionGate allowed={hasModulePermission} fallback={<Navigate to="/403" replace />}>
      {children}
    </PermissionGate>
  );
};
