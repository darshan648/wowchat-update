// src\pages\setting\components\role-management\RoleForm.tsx

import { Icon } from '@iconify/react';
import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';

import {
    Box,
    Grid,
    Chip,
    Card,
    Radio,
    Table,
    Paper,
    Stack,
    Button,
    Select,
    Avatar,
    MenuItem,
    Checkbox,
    TableRow,
    TextField,
    FormLabel,
    TableBody,
    TableCell,
    TableHead,
    RadioGroup,
    InputLabel,
    Typography,
    CardHeader,
    FormControl,
    CardContent,
    TableContainer,
    FormHelperText,
    LinearProgress,
    FormControlLabel,
} from '@mui/material';

import { PERMISSION_TOOLS } from './types';
import ModulePermissionDetail from './ModulePermissionDetail';

import type { Role } from './types';

interface RoleFormProps {
    onClose: () => void;
    onSubmit: (data: any) => void;
    initialData?: Role;
    parentRoleName?: string;
    rolesList?: { id: string; name: string }[];
}

// All modules in continuous order
const ALL_MODULES = [
    'Dashboard',
    'Account',
    'Contact',
    'Inbox',
    'Campaign',
    'Channel',
    'Ticket',
    'Report',
    'Setting',
    'Opportunities',
    'Organizations',
    'Leads',
    'Documents',
    'Calendar',
    'Emails',
    'Products',
    'FAQ',
    'Vendors',
    'Price Books',
];

const PERMISSIONS = ['view', 'create', 'edit', 'delete'];

// Get icon for module
const getModuleIcon = (module: string) => {
    const icons: { [key: string]: string } = {
        'Dashboard': 'mdi:view-dashboard',
        'Account': 'mdi:account',
        'Contact': 'mdi:contacts',
        'Inbox': 'mdi:inbox',
        'Campaign': 'mdi:bullhorn',
        'Channel': 'mdi:message-processing',
        'Ticket': 'mdi:ticket',
        'Report': 'mdi:chart-bar',
        'Setting': 'mdi:cog',
        'Opportunities': 'mdi:briefcase',
        'Organizations': 'mdi:office-building',
        'Leads': 'mdi:account-star',
        'Documents': 'mdi:file-document',
        'Calendar': 'mdi:calendar',
        'Emails': 'mdi:email',
        'Products': 'mdi:package-variant',
        'FAQ': 'mdi:help-circle',
        'Vendors': 'mdi:account-tie',
        'Price Books': 'mdi:book-open',
    };
    return icons[module] || 'mdi:cube';
};

export default function RoleForm({
    onClose,
    onSubmit,
    initialData,
    parentRoleName,
    rolesList = [],
}: RoleFormProps) {
    const [expandedModule, setExpandedModule] = useState<string | null>(null);
    const rowRefs = React.useRef<{ [key: string]: HTMLTableRowElement | null }>({});

    // Scroll to top when form opens
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    // Auto-scroll when a module is expanded
    useEffect(() => {
        if (expandedModule && rowRefs.current[expandedModule]) {
            // Small timeout to allow the view to expand before scrolling
            setTimeout(() => {
                rowRefs.current[expandedModule]?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                });
            }, 100);
        }
    }, [expandedModule]);

    const { control, handleSubmit, watch, setValue, getValues, reset } = useForm<Role>({
        defaultValues: initialData || {
            name: '',
            // reportsTo: initialData?.reportsTo || parentRoleName || '',
            reportsTo: parentRoleName || '',
            canAssignRecordsTo: 'users_with_same_role',
            privilegesType: 'direct',
            copyPrivilegesFrom: '',
            permissions: ALL_MODULES.reduce((acc, module) => {
                acc[module] = {
                    view: false,
                    create: false,
                    edit: false,
                    delete: false,
                    tools: PERMISSION_TOOLS.reduce((tAcc, tool) => ({ ...tAcc, [tool]: false }), {}),
                };
                return acc;
            }, {} as any),
        },
    });

    useEffect(() => {
        const defaultPermissions = ALL_MODULES.reduce((acc, module) => {
            acc[module] = {
                view: false,
                create: false,
                edit: false,
                delete: false,
                tools: PERMISSION_TOOLS.reduce((tAcc, tool) => ({ ...tAcc, [tool]: false }), {}),
            };
            return acc;
        }, {} as any);

        if (initialData) {
            reset({
                ...initialData,
                reportsTo: initialData.reportsTo || parentRoleName || '',
                permissions: (initialData.permissions && Object.keys(initialData.permissions).length > 0)
                    ? initialData.permissions
                    : defaultPermissions
            });
        } else {
            reset({
                name: '',
                reportsTo: parentRoleName || '',
                canAssignRecordsTo: 'users_with_same_role',
                privilegesType: 'direct',
                copyPrivilegesFrom: '',
                permissions: defaultPermissions,
            });
        }
    }, [initialData?.id, parentRoleName, reset]);

    const privilegesType = watch('privilegesType' as any);
    const roleName = watch('name');
    const reportsTo = watch('reportsTo');
    const canAssignRecordsTo = watch('canAssignRecordsTo');
    const copyPrivilegesFrom = watch('copyPrivilegesFrom');
    const permissions = watch('permissions');

    // Handle "All" checkbox for each permission column
    const handleAllCheckbox = (permissionType: string, checked: boolean) => {
        ALL_MODULES.forEach((module) => {
            setValue(`permissions.${module}.${permissionType}` as any, checked);
        });
    };

    // Handle "All" checkbox for entire row (module)
    const handleModuleAllCheckbox = (module: string, checked: boolean) => {
        PERMISSIONS.forEach((permission) => {
            setValue(`permissions.${module}.${permission}` as any, checked);
        });
    };

    // Handle "All Modules" checkbox (first column header)
    const handleAllModulesCheckbox = (checked: boolean) => {
        ALL_MODULES.forEach((module) => {
            PERMISSIONS.forEach((permission) => {
                setValue(`permissions.${module}.${permission}` as any, checked);
            });
        });
    };

    // Check if all checkboxes are checked for a permission column
    const isAllChecked = (permissionType: string) => ALL_MODULES.every((module) => getValues(`permissions.${module}.${permissionType}` as any));

    // Check if all checkboxes are checked for a module row
    const isModuleAllChecked = (module: string) => PERMISSIONS.every((permission) => getValues(`permissions.${module}.${permission}` as any));

    // Check if all checkboxes are checked for all modules and permissions
    const isAllModulesChecked = () => ALL_MODULES.every((module) =>
        PERMISSIONS.every((permission) =>
            getValues(`permissions.${module}.${permission}` as any)
        )
    );

    // Check if some checkboxes are checked (for indeterminate state)
    const isSomeChecked = (permissionType: string) => {
        const hasSome = ALL_MODULES.some((module) => getValues(`permissions.${module}.${permissionType}` as any));
        const hasAll = ALL_MODULES.every((module) => getValues(`permissions.${module}.${permissionType}` as any));
        return hasSome && !hasAll;
    };

    // Check if some modules are checked (for indeterminate state in module column)
    const isSomeModulesChecked = () => {
        const hasSome = ALL_MODULES.some((module) =>
            PERMISSIONS.some((permission) =>
                getValues(`permissions.${module}.${permission}` as any)
            )
        );
        const hasAll = ALL_MODULES.every((module) =>
            PERMISSIONS.every((permission) =>
                getValues(`permissions.${module}.${permission}` as any)
            )
        );
        return hasSome && !hasAll;
    };

    // Count checked permissions
    const countCheckedPermissions = () => {
        let count = 0;
        ALL_MODULES.forEach((module) => {
            PERMISSIONS.forEach((permission) => {
                if (getValues(`permissions.${module}.${permission}` as any)) {
                    count++;
                }
            });
        });
        return count;
    };

    // Calculate permission percentage
    const permissionPercentage = () => {
        const total = ALL_MODULES.length * PERMISSIONS.length;
        const checked = countCheckedPermissions();
        return Math.round((checked / total) * 100);
    };

    return (
        <Box sx={{ maxWidth: 1400, margin: '0 auto', py: 3 }}>
            {/* Header Section */}
            <Box sx={{ mb: 4 }}>
                {/* <Breadcrumbs sx={{ mb: 2 }}>
                    <Link
                        component="button"
                        variant="body2"
                        onClick={onClose}
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                        <Icon icon="mdi:arrow-left" width={16} />
                        Back to Hierarchy
                    </Link>
                    <Typography color="text.primary">
                        {initialData ? 'Edit Role' : 'Create Role'}
                    </Typography>
                </Breadcrumbs> */}

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                        <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
                            {initialData ? `Edit Role : ${initialData.name}` : 'Create New Role'}
                        </Typography>
                    </Box>
                </Box>
            </Box>

            <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={4}>
                    {/* Left Column - Basic Information & Summary */}
                    <Grid item xs={12} md={4}>
                        {/* Information Card */}
                        <Card sx={{ mb: 3, borderRadius: 2, boxShadow: 2 }}>
                            <CardHeader
                                title={
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Icon icon="mdi:information" />
                                        Information
                                    </Box>
                                }
                                titleTypographyProps={{ variant: 'h6', fontWeight: 'bold' }}
                                sx={{ bgcolor: 'primary.main', color: 'white', py: 2 }}
                            />
                            <CardContent>
                                <Stack spacing={3}>
                                    <Controller
                                        name="name"
                                        control={control}
                                        rules={{ required: 'Role name is required' }}
                                        render={({ field, fieldState: { error } }) => (
                                            <TextField
                                                {...field}
                                                label="Role Name"
                                                required
                                                fullWidth
                                                error={!!error}
                                                helperText={error?.message}
                                                placeholder="e.g., Sales Manager"
                                                InputProps={{
                                                    startAdornment: (
                                                        <Icon
                                                            icon="mdi:account-tie-outline"
                                                            style={{ marginRight: 8, opacity: 0.6 }}
                                                        />
                                                    ),
                                                }}
                                            />
                                        )}
                                    />

                                    <Controller
                                        name="reportsTo"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                label="Reports To"
                                                fullWidth
                                                InputProps={{
                                                    startAdornment: (
                                                        <Icon
                                                            icon="mdi:account-supervisor"
                                                            style={{ marginRight: 8, opacity: 0.6 }}
                                                        />
                                                    ),
                                                }}
                                            />
                                        )}
                                    />

                                    <FormControl component="fieldset">
                                        <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', color: 'text.primary' }}>
                                            Record Assignment
                                        </FormLabel>
                                        <Controller
                                            name="canAssignRecordsTo"
                                            control={control}
                                            render={({ field }) => (
                                                <RadioGroup {...field}>
                                                    <Stack spacing={1.5}>
                                                        <FormControlLabel
                                                            value="all"
                                                            control={<Radio />}
                                                            label={
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                    <Icon icon="mdi:account-multiple" width={18} />
                                                                    <span>All Users</span>
                                                                </Box>
                                                            }
                                                        />
                                                        <FormControlLabel
                                                            value="users_with_same_role"
                                                            control={<Radio />}
                                                            label={
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                    <Icon icon="mdi:account-group" width={18} />
                                                                    <span>Same Role Users</span>
                                                                </Box>
                                                            }
                                                        />
                                                        <FormControlLabel
                                                            value="users_below_hierarchy"
                                                            control={<Radio />}
                                                            label={
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                    <Icon icon="mdi:account-arrow-down" width={18} />
                                                                    <span>Below Hierarchy</span>
                                                                </Box>
                                                            }
                                                        />
                                                    </Stack>
                                                </RadioGroup>
                                            )}
                                        />
                                    </FormControl>

                                    <FormControl component="fieldset">
                                        <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', color: 'text.primary' }}>
                                            Privileges Type
                                        </FormLabel>
                                        <Controller
                                            name="privilegesType"
                                            control={control}
                                            render={({ field }) => (
                                                <RadioGroup {...field} row>
                                                    <Stack direction="row" spacing={3}>
                                                        <FormControlLabel
                                                            value="direct"
                                                            control={<Radio />}
                                                            label="Direct"
                                                        />
                                                        <FormControlLabel
                                                            value="existing"
                                                            control={<Radio />}
                                                            label="Copy Existing"
                                                        />
                                                    </Stack>
                                                </RadioGroup>
                                            )}
                                        />
                                    </FormControl>

                                    {privilegesType === 'existing' && (
                                        <FormControl fullWidth>
                                            <InputLabel>Copy From Role</InputLabel>
                                            <Controller
                                                name="copyPrivilegesFrom"
                                                control={control}
                                                rules={{ required: privilegesType === 'existing' ? 'Please select a role' : false }}
                                                render={({ field, fieldState: { error } }) => (
                                                    <>
                                                        <Select
                                                            {...field}
                                                            label="Copy From Role"
                                                            error={!!error}
                                                        >
                                                            {rolesList.map((role) => (
                                                                <MenuItem key={role.id} value={role.id}>
                                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                        <Avatar
                                                                            sx={{
                                                                                width: 24,
                                                                                height: 24,
                                                                                fontSize: '0.75rem',
                                                                                bgcolor: 'primary.main'
                                                                            }}
                                                                        >
                                                                            {role.name.charAt(0).toUpperCase()}
                                                                        </Avatar>
                                                                        {role.name}
                                                                    </Box>
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                        {error && <FormHelperText error>{error.message}</FormHelperText>}
                                                    </>
                                                )}
                                            />
                                        </FormControl>
                                    )}
                                </Stack>
                            </CardContent>
                        </Card>

                        {/* Summary Card */}
                        <Card sx={{ borderRadius: 2, boxShadow: 2, border: '1px solid', borderColor: 'primary.light' }}>
                            <CardHeader
                                title={
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Icon icon="mdi:clipboard-text" />
                                        Role Summary
                                    </Box>
                                }
                                titleTypographyProps={{ variant: 'h6', fontWeight: 'bold' }}
                                action={
                                    <Chip
                                        label={initialData ? 'Edit Mode' : 'Create Mode'}
                                        size="small"
                                        color={initialData ? 'warning' : 'success'}
                                        variant="outlined"
                                    />
                                }
                                sx={{ borderBottom: '1px solid', borderColor: 'divider', py: 2 }}
                            />
                            <CardContent>
                                <Stack spacing={3}>
                                    {/* Role Info */}
                                    <Box>
                                        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Icon icon="mdi:badge-account" width={16} />
                                            ROLE INFORMATION
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    Role Name
                                                </Typography>
                                                <Typography variant="body1" fontWeight="600" sx={{ color: 'primary.main' }}>
                                                    {roleName || '—'}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    Reports To
                                                </Typography>
                                                <Typography variant="body1" fontWeight="600">
                                                    {reportsTo || '—'}
                                                </Typography>
                                            </Grid>
                                        </Grid>
                                    </Box>

                                    {/* Assignment Type */}
                                    <Box>
                                        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Icon icon="mdi:account-arrow-right" width={16} />
                                            ASSIGNMENT TYPE
                                        </Typography>
                                        <Chip
                                            icon={<Icon icon={
                                                canAssignRecordsTo === 'all' ? 'mdi:account-multiple' :
                                                    canAssignRecordsTo === 'users_with_same_role' ? 'mdi:account-group' :
                                                        'mdi:account-arrow-down'
                                            } width={16} />}
                                            label={
                                                canAssignRecordsTo === 'all' ? 'All Users' :
                                                    canAssignRecordsTo === 'users_with_same_role' ? 'Same Role' :
                                                        'Below Hierarchy'
                                            }
                                            color="primary"
                                            variant="filled"
                                            sx={{ fontWeight: 'medium' }}
                                        />
                                    </Box>

                                    {/* Privileges Summary */}
                                    <Box>
                                        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Icon icon="mdi:shield-account" width={16} />
                                            PRIVILEGES
                                        </Typography>

                                        {privilegesType === 'existing' ? (
                                            <Box>
                                                <Chip
                                                    icon={<Icon icon="mdi:content-copy" width={16} />}
                                                    label="Copy Mode"
                                                    color="secondary"
                                                    sx={{ mb: 1 }}
                                                />
                                                {copyPrivilegesFrom && (
                                                    <Box sx={{ mt: 1 }}>
                                                        <Typography variant="caption" color="text.secondary" display="block">
                                                            Copying From:
                                                        </Typography>
                                                        <Typography variant="body2" fontWeight="600">
                                                            {rolesList.find(r => r.id === copyPrivilegesFrom)?.name || 'Unknown Role'}
                                                        </Typography>
                                                    </Box>
                                                )}
                                            </Box>
                                        ) : (
                                            <Box>
                                                <Chip
                                                    icon={<Icon icon="mdi:pen" width={16} />}
                                                    label="Direct Mode"
                                                    color="primary"
                                                    sx={{ mb: 2 }}
                                                />

                                                {/* Permission Progress */}
                                                <Box sx={{ mb: 2 }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                        <Typography variant="caption" color="text.secondary">
                                                            Permissions Configured
                                                        </Typography>
                                                        <Typography variant="caption" fontWeight="bold">
                                                            {permissionPercentage()}%
                                                        </Typography>
                                                    </Box>
                                                    <LinearProgress
                                                        variant="determinate"
                                                        value={permissionPercentage()}
                                                        sx={{
                                                            height: 8,
                                                            borderRadius: 4,
                                                            bgcolor: 'grey.200',
                                                            '& .MuiLinearProgress-bar': {
                                                                bgcolor: permissionPercentage() > 50 ? 'success.main' : 'primary.main',
                                                                borderRadius: 4
                                                            }
                                                        }}
                                                    />
                                                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                                                        {countCheckedPermissions()} of {ALL_MODULES.length * PERMISSIONS.length} permissions
                                                    </Typography>
                                                </Box>

                                                {/* Module Stats */}
                                                <Grid container spacing={1}>
                                                    <Grid item xs={6}>
                                                        <Paper sx={{ p: 1.5, textAlign: 'center', borderRadius: 2, bgcolor: 'primary.lighter' }}>
                                                            <Typography variant="h6" fontWeight="bold" color="primary.main">
                                                                {ALL_MODULES.length}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                Modules
                                                            </Typography>
                                                        </Paper>
                                                    </Grid>
                                                    <Grid item xs={6}>
                                                        <Paper sx={{ p: 1.5, textAlign: 'center', borderRadius: 2, bgcolor: 'success.lighter' }}>
                                                            <Typography variant="h6" fontWeight="bold" color="success.main">
                                                                {PERMISSIONS.length}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                Permission Types
                                                            </Typography>
                                                        </Paper>
                                                    </Grid>
                                                </Grid>
                                            </Box>
                                        )}
                                    </Box>

                                    {/* Quick Modules View */}
                                    {privilegesType === 'direct' && (
                                        <Box>
                                            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <Icon icon="mdi:view-grid" width={16} />
                                                MODULES ({ALL_MODULES.length})
                                            </Typography>
                                            <Box sx={{
                                                maxHeight: 120,
                                                overflowY: 'auto',
                                                p: 1,
                                                bgcolor: 'grey.50',
                                                borderRadius: 1,
                                                border: '1px solid',
                                                borderColor: 'divider'
                                            }}>
                                                <Stack direction="row" flexWrap="wrap" gap={0.5}>
                                                    {ALL_MODULES.slice(0, 9).map(module => (
                                                        <Chip
                                                            key={module}
                                                            label={module}
                                                            size="small"
                                                            variant="outlined"
                                                            icon={<Icon icon={getModuleIcon(module)} width={14} />}
                                                            sx={{
                                                                fontSize: '0.7rem',
                                                                '& .MuiChip-icon': {
                                                                    color: 'primary.main'
                                                                }
                                                            }}
                                                        />
                                                    ))}
                                                    {ALL_MODULES.length > 9 && (
                                                        <Chip
                                                            label={`+${ALL_MODULES.length - 9} more`}
                                                            size="small"
                                                            variant="outlined"
                                                            sx={{ fontSize: '0.7rem' }}
                                                        />
                                                    )}
                                                </Stack>
                                            </Box>
                                        </Box>
                                    )}
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Right Column - Module Permissions */}
                    <Grid item xs={12} md={8}>
                        {privilegesType === 'direct' ? (
                            <Card sx={{ borderRadius: 2, boxShadow: 2, overflow: 'hidden' }}>
                                <CardHeader
                                    title={
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
                                                    <Icon icon="mdi:shield-check" width={24} />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" fontWeight="bold">
                                                        Module Permissions Configuration
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Configure access permissions for {ALL_MODULES.length} modules
                                                    </Typography>
                                                </Box>
                                            </Box>
                                            <Chip
                                                label={`${permissionPercentage()}% Configured`}
                                                color={permissionPercentage() > 50 ? 'success' : 'warning'}
                                                size="small"
                                            />
                                        </Box>
                                    }
                                    sx={{
                                        bgcolor: 'grey.50',
                                        borderBottom: '1px solid',
                                        borderColor: 'divider',
                                        py: 2
                                    }}
                                />
                                <CardContent sx={{ p: 0 }}>
                                    <TableContainer
                                        component={Paper}
                                        variant="outlined"
                                        sx={{
                                            border: 0,
                                            maxHeight: '600px',
                                            overflow: 'auto'
                                        }}
                                    >
                                        <Table size="medium" stickyHeader>
                                            <TableHead>
                                                <TableRow>
                                                    {/* FIXED: Added checkbox in modules column header */}
                                                    <TableCell
                                                        sx={{
                                                            fontWeight: 'bold',
                                                            fontSize: '0.875rem',
                                                            width: '220px',
                                                            position: 'sticky',
                                                            left: 0,
                                                            bgcolor: 'white',
                                                            zIndex: 3,
                                                            borderRight: '1px solid',
                                                            borderColor: 'divider',
                                                            py: 1.5
                                                        }}
                                                    >
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <Checkbox
                                                                size="small"
                                                                checked={isAllModulesChecked()}
                                                                indeterminate={isSomeModulesChecked()}
                                                                onChange={(e) => handleAllModulesCheckbox(e.target.checked)}
                                                                sx={{
                                                                    p: 0,
                                                                    mr: 1,
                                                                    '&.Mui-checked': {
                                                                        color: 'primary.main',
                                                                    }
                                                                }}
                                                            />
                                                            <Icon icon="mdi:apps" width={18} />
                                                            <span>Modules</span>
                                                        </Box>
                                                    </TableCell>
                                                    {PERMISSIONS.map((permission) => (
                                                        <TableCell
                                                            key={permission}
                                                            align="center"
                                                            sx={{
                                                                fontWeight: 'bold',
                                                                fontSize: '0.875rem',
                                                                minWidth: '100px',
                                                                bgcolor: 'grey.50',
                                                                py: 1.5
                                                            }}
                                                        >
                                                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                                <Typography variant="caption" sx={{
                                                                    textTransform: 'uppercase',
                                                                    mb: 0.5,
                                                                    fontWeight: 'bold',
                                                                    letterSpacing: 0.5
                                                                }}>
                                                                    {permission}
                                                                </Typography>
                                                                {/* FIXED: Removed Tooltip wrapper for better click handling */}
                                                                <Checkbox
                                                                    size="small"
                                                                    checked={isAllChecked(permission)}
                                                                    indeterminate={isSomeChecked(permission)}
                                                                    onChange={(e) => handleAllCheckbox(permission, e.target.checked)}
                                                                    sx={{
                                                                        p: 0,
                                                                        '&.Mui-checked': {
                                                                            color: 'primary.main',
                                                                        }
                                                                    }}
                                                                />
                                                            </Box>
                                                        </TableCell>
                                                    ))}
                                                    <TableCell
                                                        align="center"
                                                        sx={{
                                                            fontWeight: 'bold',
                                                            fontSize: '0.875rem',
                                                            minWidth: '100px',
                                                            bgcolor: 'grey.50',
                                                            py: 1.5
                                                        }}
                                                    >
                                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                            <Typography variant="caption" sx={{
                                                                textTransform: 'uppercase',
                                                                mb: 0.5,
                                                                fontWeight: 'bold',
                                                                letterSpacing: 0.5
                                                            }}>
                                                                Tools
                                                            </Typography>
                                                        </Box>
                                                    </TableCell>
                                                    {/* <TableCell 
                                                        align="center" 
                                                        sx={{ 
                                                            fontWeight: 'bold', 
                                                            fontSize: '0.875rem',
                                                            minWidth: '80px',
                                                            bgcolor: 'grey.50',
                                                            py: 1.5
                                                        }}
                                                    >
                                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                            <Typography variant="caption" sx={{ mb: 0.5, fontWeight: 'bold' }}>
                                                                Select All
                                                            </Typography>
                                                            <Icon icon="mdi:select-all" width={20} style={{ color: '#666' }} />
                                                        </Box>
                                                    </TableCell> */}
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {ALL_MODULES.map((module, index) => (
                                                    <React.Fragment key={module}>
                                                        <TableRow
                                                            ref={(el: HTMLTableRowElement | null) => {
                                                                if (el) rowRefs.current[module] = el;
                                                            }}
                                                            sx={{
                                                                '&:hover': { bgcolor: 'action.hover' },
                                                                bgcolor: index % 2 === 0 ? 'white' : 'grey.50',
                                                                position: 'relative',
                                                                transition: 'background-color 0.2s',
                                                                '& td': { borderBottom: expandedModule === module ? 0 : '1px solid rgba(224, 224, 224, 1)' }
                                                            }}
                                                        >
                                                            <TableCell
                                                                sx={{
                                                                    fontWeight: 'medium',
                                                                    position: 'sticky',
                                                                    left: 0,
                                                                    bgcolor: index % 2 === 0 ? 'white' : 'grey.50',
                                                                    zIndex: 2,
                                                                    borderRight: '1px solid',
                                                                    borderColor: 'divider',
                                                                    py: 1.5
                                                                }}
                                                            >
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                                    <Checkbox
                                                                        size="small"
                                                                        checked={isModuleAllChecked(module)}
                                                                        onChange={(e) => handleModuleAllCheckbox(module, e.target.checked)}
                                                                        sx={{
                                                                            '&.Mui-checked': {
                                                                                color: 'primary.main',
                                                                            }
                                                                        }}
                                                                    />
                                                                    <Avatar
                                                                        sx={{
                                                                            width: 32,
                                                                            height: 32,
                                                                            bgcolor: 'primary.lighter',
                                                                            color: 'primary.main'
                                                                        }}
                                                                    >
                                                                        <Icon icon={getModuleIcon(module)} width={18} />
                                                                    </Avatar>
                                                                    <Typography variant="body2" fontWeight="500">
                                                                        {module}
                                                                    </Typography>
                                                                </Box>
                                                            </TableCell>
                                                            {PERMISSIONS.map((permission) => (
                                                                <TableCell
                                                                    key={`${module}-${permission}`}
                                                                    align="center"
                                                                    sx={{
                                                                        borderLeft: '1px solid',
                                                                        borderColor: 'divider',
                                                                        py: 1.5
                                                                    }}
                                                                >
                                                                    <Controller
                                                                        name={`permissions.${module}.${permission}` as any}
                                                                        control={control}
                                                                        render={({ field }) => (
                                                                            <Checkbox
                                                                                {...field}
                                                                                checked={field.value || false}
                                                                                onChange={field.onChange}
                                                                                color="primary"
                                                                                size="medium"
                                                                                sx={{
                                                                                    '&.Mui-checked': {
                                                                                        color: 'primary.main',
                                                                                    }
                                                                                }}
                                                                            />
                                                                        )}
                                                                    />
                                                                </TableCell>
                                                            ))}
                                                            <TableCell
                                                                align="center"
                                                                sx={{
                                                                    borderLeft: '1px solid',
                                                                    borderColor: 'divider',
                                                                    py: 1.5
                                                                }}
                                                            >
                                                                <Stack direction="row" alignItems="center" justifyContent="center" spacing={1}>
                                                                    <Button
                                                                        size="small"
                                                                        variant={expandedModule === module ? "soft" : "text"}
                                                                        color={expandedModule === module ? "primary" : "inherit"}
                                                                        onClick={() => setExpandedModule(expandedModule === module ? null : module)}
                                                                        endIcon={<Icon icon={expandedModule === module ? "mdi:chevron-up" : "mdi:chevron-down"} />}
                                                                        sx={{ textTransform: 'none', minWidth: 100 }}
                                                                    >
                                                                        Configure
                                                                    </Button>
                                                                </Stack>
                                                            </TableCell>
                                                        </TableRow>
                                                        {expandedModule === module && (
                                                            <TableRow>
                                                                <TableCell colSpan={6} sx={{ p: 0, bgcolor: 'background.neutral' }}>
                                                                    <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                                                                        <ModulePermissionDetail
                                                                            moduleName={module}
                                                                            control={control}
                                                                            setValue={setValue}
                                                                            watch={watch}
                                                                        />
                                                                    </Box>
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                    </React.Fragment>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </CardContent>
                            </Card>
                        ) : (
                            <Card sx={{ height: '100%', borderRadius: 2, boxShadow: 2 }}>
                                <CardContent sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    py: 8,
                                    bgcolor: 'primary.lighter'
                                }}>
                                    <Avatar
                                        sx={{
                                            width: 100,
                                            height: 100,
                                            bgcolor: 'primary.main',
                                            mb: 3,
                                            boxShadow: 3
                                        }}
                                    >
                                        <Icon icon="mdi:content-copy" width={48} />
                                    </Avatar>
                                    <Typography variant="h4" gutterBottom fontWeight="bold" color="primary.dark">
                                        Permissions Copied Automatically
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary" align="center" sx={{ maxWidth: 500, mb: 4 }}>
                                        All module permissions will be automatically inherited from the selected role.
                                        No manual configuration is required for this role.
                                    </Typography>

                                    {copyPrivilegesFrom && (
                                        <Paper sx={{ p: 3, borderRadius: 2, bgcolor: 'white', boxShadow: 2, maxWidth: 400, width: '100%' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                <Avatar sx={{ bgcolor: 'secondary.main', width: 48, height: 48 }}>
                                                    <Icon icon="mdi:account-tie" width={24} />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Copying permissions from:
                                                    </Typography>
                                                    <Typography variant="h6" fontWeight="bold">
                                                        {rolesList.find(r => r.id === copyPrivilegesFrom)?.name || 'Unknown Role'}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                            <Typography variant="body2" color="text.secondary">
                                                This includes all {ALL_MODULES.length} modules with their respective permissions.
                                            </Typography>
                                        </Paper>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Action Buttons */}
                        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                            <Button
                                onClick={onClose}
                                variant="outlined"
                                size="large"
                                startIcon={<Icon icon="mdi:close" />}
                                sx={{
                                    minWidth: 140,
                                    borderRadius: 2,
                                    px: 3,
                                    py: 1
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="contained"
                                color="primary"
                                size="large"
                                startIcon={<Icon icon="mdi:check" />}
                                sx={{
                                    minWidth: 140,
                                    borderRadius: 2,
                                    px: 3,
                                    py: 1,
                                    background: 'linear-gradient(135deg, #3f51b5 0%, #2196f3 100%)',
                                    boxShadow: 2
                                }}
                            >
                                {initialData ? 'Update Role' : 'Save Role'}
                            </Button>
                        </Box>
                    </Grid>
                </Grid>
            </form>
        </Box>
    );
}

// end