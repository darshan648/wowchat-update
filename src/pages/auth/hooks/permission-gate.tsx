import type { ReactNode } from 'react';

type Props = {
  allowed: boolean;
  fallback: ReactNode;
  children: ReactNode;
};

export function PermissionGate({ allowed, fallback, children }: Props) {
  if (!allowed) return <>{fallback}</>;

  return <>{children}</>;
}
