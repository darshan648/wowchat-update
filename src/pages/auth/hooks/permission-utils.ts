export type PermissionActionKey = 'view' | 'create' | 'edit' | 'delete' | 'import' | 'export';

export type PermissionsMap = Record<string, Partial<Record<PermissionActionKey, boolean>>>;

export function normalizeModuleKey(moduleName: string): string {
  const key = moduleName.trim().toLowerCase();

  if (key === 'labels') return 'label';
  if (key === 'account') return 'company';
  if (key === 'roles') return 'role';

  return key;
}

export function normalizeModuleKeys(moduleName: string | string[]): string[] {
  return (Array.isArray(moduleName) ? moduleName : [moduleName]).map(normalizeModuleKey);
}

function hasTenantInLogin(loginApiData: unknown): boolean {
  if (!loginApiData || typeof loginApiData !== 'object') return false;
  if (!('tenant' in loginApiData)) return false;

  const tenant = (loginApiData as any).tenant;
  return tenant && typeof tenant === 'object';
}

export function getTenantName(loginApiData: unknown): string | null {
  if (!hasTenantInLogin(loginApiData)) return null;

  const tenant = (loginApiData as any).tenant;
  if (!tenant || typeof tenant !== 'object') return null;
  if (!('name' in tenant)) return null;

  const name = (tenant as any).name;
  return typeof name === 'string' && name.trim() ? name : null;
}

export function getTenantId(loginApiData: unknown): string | number | null {
  if (!hasTenantInLogin(loginApiData)) return null;

  const tenant = (loginApiData as any).tenant;
  if (!tenant || typeof tenant !== 'object') return null;

  if (!('id' in tenant)) return null;

  const id = (tenant as any).id;
  if (typeof id === 'string' && id.trim()) return id;
  if (typeof id === 'number') return id;
  return null;
}

export function getUserRole(loginApiData: unknown): string | null {
  if (!loginApiData || typeof loginApiData !== 'object') return null;
  if (!('role' in loginApiData)) return null;
  const role = (loginApiData as any).role;
  return typeof role === 'string' && role.trim() ? role : null;
}
