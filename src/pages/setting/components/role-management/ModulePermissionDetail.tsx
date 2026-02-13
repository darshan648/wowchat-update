// src\pages\setting\components\role-management\ModulePermissionDetail.tsx

import type { Control, UseFormWatch, UseFormSetValue } from 'react-hook-form';

import { Icon } from '@iconify/react';
import React, { useState } from 'react';
import { Controller } from 'react-hook-form';

import {
    Box,
    Grid,
    Collapse,
    Checkbox,
    Typography,
    IconButton
} from '@mui/material';

import { PERMISSION_TOOLS } from './types';

import type { Role} from './types';

interface ModulePermissionDetailProps {
    moduleName: string;
    control: Control<Role>;
    watch: UseFormWatch<Role>;
    setValue: UseFormSetValue<Role>;
}

export default function ModulePermissionDetail({
    moduleName,
    control,
    watch,
    setValue
}: ModulePermissionDetailProps) {
    const [toolsExpanded, setToolsExpanded] = useState(true);

    return (
        <Box sx={{ p: 2, bgcolor: 'background.neutral' }}>
            {/* TOOLS SECTION - Only this remains */}
            <Box>
                <Box
                    onClick={() => setToolsExpanded(!toolsExpanded)}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        cursor: 'pointer',
                        mb: 1
                    }}
                >
                    <IconButton size="small" sx={{ mr: 1, p: 0 }}>
                        <Icon icon={toolsExpanded ? "mdi:chevron-down" : "mdi:chevron-right"} width={24} />
                    </IconButton>
                    <Typography variant="subtitle1" fontWeight="bold">TOOLS</Typography>
                </Box>

                <Collapse in={toolsExpanded}>
                    <Grid container spacing={2} sx={{ pl: 4 }}>
                        {PERMISSION_TOOLS.map((tool) => (
                            <Grid item xs={12} key={tool}>
                                <Controller
                                    name={`permissions.${moduleName}.tools.${tool}` as any}
                                    control={control}
                                    defaultValue={false}
                                    render={({ field }) => (
                                        <Box
                                            component="label"
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                cursor: 'pointer',
                                                p: 0.5,
                                                borderRadius: 1,
                                                '&:hover': { bgcolor: 'action.hover' },
                                                width: 'fit-content'
                                            }}
                                        >
                                            <Checkbox
                                                checked={!!field.value}
                                                onChange={field.onChange}
                                                size="small"
                                                sx={{ mr: 1, p: 0.5 }}
                                            />
                                            <Typography variant="body2">{tool}</Typography>
                                        </Box>
                                    )}
                                />
                            </Grid>
                        ))}
                    </Grid>
                </Collapse>
            </Box>
        </Box>
    );
}
