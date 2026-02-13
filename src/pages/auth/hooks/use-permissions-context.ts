import { useContext } from 'react';

import { PermissionContext, PremissionContext } from './permissions-context';

// ----------------------------------------------------------------------

export function usePremissionContext() {
  const context = useContext(PremissionContext);

  if (!context) throw new Error('usePremissionContext must be used inside PremissionProvider');

  return context;
}

export function usePermissionContext() {
  const context = useContext(PermissionContext);

  if (!context) throw new Error('usePermissionContext must be used inside PremissionProvider');

  return context;
}
