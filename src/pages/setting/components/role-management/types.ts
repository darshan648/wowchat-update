// src\pages\setting\components\role-management\types.ts

export interface Permission {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
    tools: Record<string, boolean>;
}

export const PERMISSION_TOOLS = [
    'Import',
    'Export',
    'Merge'
];

export interface ModulePermissions {
    [moduleName: string]: Permission;
}

export interface Role {
    id: string;
    name: string;
    reportsTo?: string; // ID of the role it reports to
    canAssignRecordsTo?: 'all' | 'users_with_same_role' | 'users_below_hierarchy';
    permissions: ModulePermissions;
    privilegesType?: 'direct' | 'existing';
    copyPrivilegesFrom?: string;
    description?: string;
}

export interface TreeNode {
    id: string;
    label: string;
    type: 'root' | 'role';
    children?: TreeNode[];
    roleData?: Partial<Role>;
}
// end
