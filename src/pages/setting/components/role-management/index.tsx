// src\pages\setting\components\role-management\index.tsx

import { Icon } from '@iconify/react';
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';

import {
    Box,
    Grid,
    Paper,
    Drawer,
    useTheme,
    Typography,
    IconButton,
    useMediaQuery
} from '@mui/material';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import RoleForm from './RoleForm';
import RoleHierarchy from './RoleHierarchy';

import type { TreeNode } from './types';

// Mock Data - ROLE NAMES ONLY
const INITIAL_DATA: TreeNode = {
    id: 'root',
    label: 'Organization',
    type: 'root',
    children: [
        {
            id: 'ceo',
            label: 'CEO',
            type: 'role',
            children: [
                {
                    id: 'president',
                    label: 'President',
                    type: 'role',
                    children: [
                        {
                            id: 'vp-sales',
                            label: 'VP Sales',
                            type: 'role',
                            children: [
                                {
                                    id: 'sales-manager',
                                    label: 'Sales Manager',
                                    type: 'role',
                                    children: [
                                        {
                                            id: 'sales-rep',
                                            label: 'Sales Representative',
                                            type: 'role',
                                        },
                                    ],
                                },
                            ],
                        },
                        {
                            id: 'vp-marketing',
                            label: 'VP Marketing',
                            type: 'role',
                            children: [
                                {
                                    id: 'marketing-manager',
                                    label: 'Marketing Manager',
                                    type: 'role',
                                    children: [
                                        {
                                            id: 'marketing-specialist',
                                            label: 'Marketing Specialist',
                                            type: 'role',
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
                {
                    id: 'vp-operations',
                    label: 'VP Operations',
                    type: 'role',
                    children: [
                        {
                            id: 'operations-manager',
                            label: 'Operations Manager',
                            type: 'role',
                            children: [
                                {
                                    id: 'operations-executive',
                                    label: 'Operations Executive',
                                    type: 'role',
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
};

const ROLES_LIST = [
    { id: 'ceo', name: 'CEO' },
    { id: 'president', name: 'President' },
    { id: 'vp-sales', name: 'VP Sales' },
    { id: 'vp-marketing', name: 'VP Marketing' },
    { id: 'vp-operations', name: 'VP Operations' },
    { id: 'sales-manager', name: 'Sales Manager' },
    { id: 'marketing-manager', name: 'Marketing Manager' },
    { id: 'operations-manager', name: 'Operations Manager' },
    { id: 'sales-rep', name: 'Sales Representative' },
    { id: 'marketing-specialist', name: 'Marketing Specialist' },
    { id: 'operations-executive', name: 'Operations Executive' },
];

const metadata = { title: `Roles | Setting - ${CONFIG.appName}` };

export default function RoleManagement() {
    const { t } = useTranslate('navbar');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [hierarchyData, setHierarchyData] = useState<TreeNode>(INITIAL_DATA);
    const [rolesList, setRolesList] = useState(ROLES_LIST);
    const [showForm, setShowForm] = useState(false);
    const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
    const [editRoleId, setEditRoleId] = useState<string | null>(null);
    const [formView, setFormView] = useState<'full' | 'side'>('full'); // 'full' or 'side'

    // Recursive function to add a node
    const addRoleToTree = (tree: TreeNode, parentId: string, newRole: TreeNode): TreeNode => {
        if (tree.id === parentId) {
            return {
                ...tree,
                children: [...(tree.children || []), newRole],
            };
        }
        if (tree.children) {
            return {
                ...tree,
                children: tree.children.map((child) => addRoleToTree(child, parentId, newRole)),
            };
        }
        return tree;
    };

    // Recursive function to update a node
    const updateRoleInTree = (tree: TreeNode, roleId: string, updatedData: any): TreeNode => {
        if (tree.id === roleId) {
            return {
                ...tree,
                label: updatedData.name, // ROLE NAME is stored in label
                roleData: updatedData, // Store full data
            };
        }
        if (tree.children) {
            return {
                ...tree,
                children: tree.children.map((child) => updateRoleInTree(child, roleId, updatedData)),
            };
        }
        return tree;
    };

    // Recursive function to delete a node
    const deleteRoleFromTree = (tree: TreeNode, roleId: string): TreeNode => {
        if (tree.children) {
            return {
                ...tree,
                children: tree.children
                    .filter((child) => child.id !== roleId)
                    .map((child) => deleteRoleFromTree(child, roleId)),
            };
        }
        return tree;
    };

    const handleCreate = (parentId: string) => {
        setSelectedParentId(parentId);
        setEditRoleId(null);
        setShowForm(true);
        setFormView('full');
    };

    const handleEdit = (roleId: string) => {
        setEditRoleId(roleId);
        setSelectedParentId(null);
        setShowForm(true);
        setFormView('full');
    };

    const handleDelete = (roleId: string) => {
        if (roleId === 'root') {
            alert('Cannot delete the root organization!');
            return;
        }

        if (window.confirm('Are you sure you want to delete this role?')) {
            setHierarchyData((prev) => deleteRoleFromTree(prev, roleId));
            setRolesList((prev) => prev.filter((r) => r.id !== roleId));
        }
    };

    const handleSubmit = (data: any) => {
        if (editRoleId) {
            // Update existing role
            const updatedTree = updateRoleInTree(hierarchyData, editRoleId, data);
            setHierarchyData(updatedTree);
            setRolesList((prev) =>
                prev.map((r) => (r.id === editRoleId ? { ...r, name: data.name } : r))
            );
        } else if (selectedParentId) {
            // Create new role
            const newRoleId = data.name.toLowerCase().replace(/\s+/g, '-');
            const newRoleNode: TreeNode = {
                id: newRoleId,
                label: data.name, // Role name is stored in label
                type: 'role',
                children: [],
                roleData: data, // Store full data
            };

            const updatedTree = addRoleToTree(hierarchyData, selectedParentId, newRoleNode);
            setHierarchyData(updatedTree);
            setRolesList((prev) => [...prev, { id: newRoleId, name: data.name }]);
        }
        setShowForm(false);
        setFormView('full');
    };

    const findRoleName = (id: string | null): string => {
        if (!id) return '';
        if (id === 'root') return 'Organization';
        const found = rolesList.find((r) => r.id === id);
        return found ? found.name : id;
    };

    const handleAddRootRole = () => {
        setSelectedParentId('root');
        setEditRoleId(null);
        setShowForm(true);
        setFormView('full');
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditRoleId(null);
        setSelectedParentId(null);
    };

    const toggleFormView = () => {
        setFormView(formView === 'full' ? 'side' : 'full');
    };

    // Recursive function to find parent ID
    const findParentId = (tree: TreeNode, targetId: string): string | null => {
        if (!tree.children) return null;

        for (const child of tree.children) {
            if (child.id === targetId) {
                return tree.id;
            }
            const found = findParentId(child, targetId);
            if (found) return found;
        }
        return null;
    };

    // Helper to find a node by ID to get its full data
    const findRoleNode = (tree: TreeNode, targetId: string): TreeNode | null => {
        if (tree.id === targetId) return tree;
        if (tree.children) {
            for (const child of tree.children) {
                const found = findRoleNode(child, targetId);
                if (found) return found;
            }
        }
        return null;
    };

    // Render Full Screen Form
    if (showForm && formView === 'full') {
        const formTitle = editRoleId ? `Edit Role: ${findRoleName(editRoleId)}` : 'Create New Role';
        return (
            <>
                <Helmet>
                    <title> {metadata.title}</title>
                </Helmet>
                <DetailsPageCommon
                    heading={formTitle}
                    breadcrumbsLink={[
                        {
                            name: 'Roles Management',
                            href: '#',
                            onClick: (e: any) => {
                                e.preventDefault();
                                handleCloseForm();
                            },
                        },
                        { name: formTitle },
                    ]}
                    // action={
                    //     <Button
                    //         variant="soft"
                    //         startIcon={<Icon icon="mdi:arrow-left" />}
                    //         onClick={handleCloseForm}
                    //     >
                    //         Back
                    //     </Button>
                    // }
                    components={

                        <RoleForm
                            onClose={handleCloseForm}
                            onSubmit={handleSubmit}
                            parentRoleName={findRoleName(selectedParentId)}
                            initialData={
                                editRoleId
                                    ? (() => {
                                        const node = findRoleNode(hierarchyData, editRoleId);
                                        return node?.roleData || {
                                            id: editRoleId,
                                            name: findRoleName(editRoleId),
                                            reportsTo: findRoleName(findParentId(hierarchyData, editRoleId)),
                                            description: '', // Placeholder
                                            permissions: {},
                                        } as any;
                                    })()
                                    : undefined
                            }
                            rolesList={rolesList}
                        />
                    }
                />
            </>
        );
    }

    // Main View
    return (
        <>
            <Helmet>
                <title> {metadata.title}</title>
            </Helmet>

            <DetailsPageCommon
                heading="Role Management System"
                breadcrumbsLink={[
                    { name: `${t('SETTING')}`, href: paths.setting.root, disabled: true },
                    { name: 'Roles Management' },
                ]}

                // action={
                // <Button
                //     variant="contained"
                //     startIcon={<Icon icon="mdi:plus" />}
                //     onClick={handleAddRootRole}
                // >
                //     Add Top Level Role
                // </Button>
                // }
                components={
                    (showForm && formView === 'side' && !isMobile) ? (
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={8}>
                                <Box sx={{
                                    mb: 3,
                                    p: 2,
                                    bgcolor: 'info.lighter',
                                    borderRadius: 2,
                                    borderLeft: '4px solid #2196f3',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Icon icon="mdi:information" />
                                        Click on any role to edit. Currently editing: <strong>{editRoleId ? findRoleName(editRoleId) : 'New Role'}</strong>
                                    </Typography>
                                    <IconButton size="small" onClick={handleCloseForm}>
                                        <Icon icon="mdi:close" />
                                    </IconButton>
                                </Box>
                                <RoleHierarchy
                                    data={hierarchyData}
                                    onAdd={handleCreate}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                />
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Paper
                                    elevation={3}
                                    sx={{
                                        p: 3,
                                        borderRadius: 2,
                                        height: 'calc(100vh - 200px)',
                                        overflowY: 'auto',
                                        position: 'sticky',
                                        top: 20
                                    }}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                        <Typography variant="h6" fontWeight="bold">
                                            <Icon icon={editRoleId ? "mdi:pencil" : "mdi:plus"} width={20} style={{ marginRight: 8 }} />
                                            {editRoleId ? 'Edit Role' : 'Create Role'}
                                        </Typography>
                                        <IconButton size="small" onClick={() => setFormView('full')}>
                                            <Icon icon="mdi:open-in-new" />
                                        </IconButton>
                                    </Box>

                                    <RoleForm
                                        onClose={handleCloseForm}
                                        onSubmit={handleSubmit}
                                        parentRoleName={findRoleName(selectedParentId)}
                                        initialData={
                                            editRoleId
                                                ? (() => {
                                                    const node = findRoleNode(hierarchyData, editRoleId);
                                                    return node?.roleData || {
                                                        id: editRoleId,
                                                        name: findRoleName(editRoleId),
                                                        reportsTo: findRoleName(findParentId(hierarchyData, editRoleId)),
                                                        description: '',
                                                        permissions: {},
                                                    } as any;
                                                })()
                                                : undefined
                                        }
                                        rolesList={rolesList}
                                    />
                                </Paper>
                            </Grid>
                        </Grid>
                    ) : (
                        <>
                            <Box sx={{
                                mb: 3,
                                p: 2,
                                bgcolor: 'info.lighter',
                                borderRadius: 2,
                                borderLeft: '4px solid #2196f3'
                            }}>
                                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Icon icon="mdi:information" />
                                    Hierarchy shows <strong>ROLE NAMES</strong> only. Click on any role to edit its permissions.
                                </Typography>
                            </Box>

                            <RoleHierarchy
                                data={hierarchyData}
                                onAdd={handleCreate}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        </>
                    )
                }
            />

            {/* Mobile drawer for form */}
            <Drawer
                anchor="bottom"
                open={showForm && isMobile}
                onClose={handleCloseForm}
                PaperProps={{
                    sx: {
                        height: '90vh',
                        borderTopLeftRadius: 16,
                        borderTopRightRadius: 16,
                        p: 3
                    }
                }}
            >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h6" fontWeight="bold">
                        {editRoleId ? 'Edit Role' : 'Create Role'}
                    </Typography>
                    <IconButton onClick={handleCloseForm}>
                        <Icon icon="mdi:close" />
                    </IconButton>
                </Box>

                <RoleForm
                    onClose={handleCloseForm}
                    onSubmit={handleSubmit}
                    parentRoleName={findRoleName(selectedParentId)}
                    initialData={
                        editRoleId
                            ? (() => {
                                const node = findRoleNode(hierarchyData, editRoleId);
                                return node?.roleData || {
                                    id: editRoleId,
                                    name: findRoleName(editRoleId),
                                    reportsTo: findRoleName(findParentId(hierarchyData, editRoleId)),
                                    description: '',
                                    permissions: {},
                                } as any;
                            })()
                            : undefined
                    }
                    rolesList={rolesList}
                />
            </Drawer>
        </>
    );
}
// end