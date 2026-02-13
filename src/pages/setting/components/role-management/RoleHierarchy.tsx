// src\pages\setting\components\role-management\RoleHierarchy.tsx

import { Icon } from '@iconify/react';
import React, { useState } from 'react';

import { Box, Paper, alpha, Avatar, Tooltip, useTheme, Typography, IconButton } from '@mui/material';

import type { TreeNode } from './types';

interface RoleHierarchyProps {
    data: TreeNode;
    onAdd: (parentId: string) => void;
    onEdit: (roleId: string) => void;
    onDelete: (roleId: string) => void;
}

const RoleNode: React.FC<{
    node: TreeNode;
    onAdd: (id: string) => void;
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
    level?: number;
    isLast?: boolean;
}> = ({ node, onAdd, onEdit, onDelete, level = 0, isLast = false }) => {
    const [hover, setHover] = useState(false);
    const [isExpanded, setIsExpanded] = useState(true); // Default expanded
    const theme = useTheme();

    const isRoot = node.type === 'root';
    const hasChildren = node.children && node.children.length > 0;

    // Extract first and last name for avatar
    const getInitials = (label: string) => {
        const words = label.split(' ');
        if (words.length >= 2) {
            return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
        }
        return label.charAt(0).toUpperCase();
    };

    // Professional color scheme based on level and type
    const getNodeColors = () => {
        if (isRoot) {
            return {
                bg: theme.palette.primary.main,
                text: theme.palette.common.white,
                border: 'none',
                avatarBg: theme.palette.primary.dark,
                shadow: 3,
                accentColor: theme.palette.primary.dark,
            };
        }

        // Color schemes for different hierarchy levels
        const levelColors = [
            { bg: '#f0f4ff', text: '#1a237e', avatarBg: '#283593', accentColor: '#3949ab' }, // Level 1 (CEO)
            { bg: '#f5f7ff', text: '#283593', avatarBg: '#3949ab', accentColor: '#5c6bc0' }, // Level 2
            { bg: '#fafbff', text: '#3949ab', avatarBg: '#5c6bc0', accentColor: '#7986cb' }, // Level 3
            { bg: '#ffffff', text: '#5c6bc0', avatarBg: '#7986cb', accentColor: '#9fa8da' }, // Level 4+
        ];

        const colors = levelColors[Math.min(level - 1, levelColors.length - 1)] || {
            bg: '#ffffff',
            text: theme.palette.text.primary,
            avatarBg: theme.palette.primary.main,
            accentColor: theme.palette.primary.main,
        };
        
        return {
            bg: colors.bg,
            text: colors.text,
            border: `1px solid ${alpha(colors.accentColor, 0.2)}`,
            avatarBg: colors.avatarBg,
            shadow: 2,
            accentColor: colors.accentColor,
        };
    };

    const colors = getNodeColors();

    const handleExpandToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsExpanded(!isExpanded);
    };

    return (
        <Box
            sx={{
                position: 'relative',
                ml: level > 0 ? 6 : 0,
                pl: level > 0 ? 2 : 0,
            }}
        >
            <Box
                onMouseEnter={() => setHover(true)}
                onMouseLeave={() => setHover(false)}
                sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    mb: 3,
                    position: 'relative',
                    transition: 'all 0.3s ease',
                }}
            >

                <Paper
                    elevation={colors.shadow}
                    onClick={() => !isRoot && onEdit(node.id)}
                    sx={{
                        p: 2.5,
                        px: 3,
                        minWidth: 260,
                        maxWidth: 320,
                        backgroundColor: colors.bg,
                        color: colors.text,
                        borderRadius: 2.5,
                        cursor: isRoot ? 'default' : 'pointer',
                        border: colors.border,
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                            transform: !isRoot ? 'translateY(-4px) scale(1.02)' : 'none',
                            boxShadow: theme.shadows[8],
                            backgroundColor: isRoot ? colors.bg : alpha(colors.bg, 0.98),
                            borderColor: alpha(colors.accentColor, 0.4),
                        },
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2.5,
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '4px',
                            background: `linear-gradient(90deg, ${colors.accentColor} 0%, ${alpha(colors.accentColor, 0.7)} 100%)`,
                            opacity: 0.9,
                        },
                        '&::after': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            border: `2px solid transparent`,
                            borderRadius: 'inherit',
                            background: `linear-gradient(135deg, ${alpha(colors.accentColor, 0.1)} 0%, transparent 100%)`,
                            pointerEvents: 'none',
                        }
                    }}
                >
                    {/* Avatar with professional styling */}
                    <Avatar
                        sx={{
                            width: 48,
                            height: 48,
                            bgcolor: colors.avatarBg,
                            color: theme.palette.common.white,
                            fontWeight: 'bold',
                            fontSize: '1rem',
                            border: `3px solid ${theme.palette.common.white}`,
                            boxShadow: `0 4px 12px ${alpha(colors.avatarBg, 0.3)}`,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'scale(1.1)',
                                boxShadow: `0 6px 16px ${alpha(colors.avatarBg, 0.4)}`,
                            }
                        }}
                    >
                        {getInitials(node.label)}
                    </Avatar>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography 
                            variant="subtitle1" 
                            fontWeight="bold"
                            sx={{
                                fontSize: '1rem',
                                mb: 0.5,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                letterSpacing: 0.2,
                            }}
                        >
                            {node.label}
                        </Typography>
                        <Typography 
                            variant="caption"
                            sx={{
                                color: isRoot ? alpha(theme.palette.common.white, 0.85) : alpha(colors.text, 0.7),
                                fontSize: '0.75rem',
                                display: 'block',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                fontWeight: 500,
                            }}
                        >
                            {node.type === 'root' ? 'Organization Head' : 'Role'}
                            {level > 0 && ` • Level ${level}`}
                            {hasChildren && ` • ${node.children?.length} Sub-role${node.children && node.children.length > 1 ? 's' : ''}`}
                        </Typography>
                    </Box>

                    {/* Role type indicator */}
                    <Box
                        sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            bgcolor: alpha(colors.accentColor, 0.1),
                            color: colors.accentColor,
                            fontSize: '0.65rem',
                            fontWeight: 'bold',
                            px: 1,
                            py: 0.25,
                            borderRadius: 1,
                            border: `1px solid ${alpha(colors.accentColor, 0.2)}`,
                        }}
                    >
                        {node.type}
                    </Box>
                </Paper>

                {/* Action Buttons - Always visible for root, hover for others */}
                <Box
                    sx={{
                        ml: 1.5,
                        display: 'flex',
                        gap: 0.75,
                        opacity: (hover || isRoot) ? 1 : 0,
                        transition: 'all 0.3s ease',
                        zIndex: 10,
                    }}
                >
                    {/* Expand/Collapse Button - Only show if node has children */}
                    {hasChildren && (
                        <Tooltip title={isExpanded ? "Collapse Children" : "Expand Children"} arrow placement="top">
                            <IconButton
                                size="medium"
                                onClick={handleExpandToggle}
                                sx={{
                                    bgcolor: 'background.paper',
                                    border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                                    color: 'info.main',
                                    boxShadow: theme.shadows[1],
                                    '&:hover': {
                                        bgcolor: 'info.lighter',
                                        transform: 'scale(1.1)',
                                    },
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                <Icon 
                                    icon={isExpanded ? "mdi:chevron-up" : "mdi:chevron-down"} 
                                    width={20} 
                                />
                            </IconButton>
                        </Tooltip>
                    )}

                    <Tooltip title="Add Sub-role" arrow placement="top">
                        <IconButton
                            size="medium"
                            sx={{ 
                                bgcolor: 'background.paper',
                                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                                boxShadow: theme.shadows[1],
                                '&:hover': {
                                    bgcolor: 'primary.lighter',
                                    transform: 'scale(1.1)',
                                },
                                transition: 'all 0.2s ease',
                            }}
                            onClick={(e) => {
                                e.stopPropagation();
                                onAdd(node.id);
                            }}
                        >
                            <Icon icon="mdi:account-plus" width={18} />
                        </IconButton>
                    </Tooltip>
                    
                    {!isRoot && (
                        <>
                            <Tooltip title="Edit Role" arrow placement="top">
                                <IconButton
                                    size="medium"
                                    sx={{ 
                                        bgcolor: 'background.paper',
                                        border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                                        boxShadow: theme.shadows[1],
                                        '&:hover': {
                                            bgcolor: 'success.lighter',
                                            transform: 'scale(1.1)',
                                        },
                                        transition: 'all 0.2s ease',
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onEdit(node.id);
                                    }}
                                >
                                    <Icon icon="mdi:pencil" width={18} />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Role" arrow placement="top">
                                <IconButton
                                    size="medium"
                                    sx={{ 
                                        bgcolor: 'background.paper',
                                        border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                                        color: 'error.main',
                                        boxShadow: theme.shadows[1],
                                        '&:hover': {
                                            bgcolor: 'error.lighter',
                                            transform: 'scale(1.1)',
                                        },
                                        transition: 'all 0.2s ease',
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(node.id);
                                    }}
                                >
                                    <Icon icon="mdi:trash-can-outline" width={18} />
                                </IconButton>
                            </Tooltip>
                        </>
                    )}
                </Box>
            </Box>

            {/* Children container - Conditionally rendered based on isExpanded */}
            {hasChildren && isExpanded && (
                <Box sx={{ 
                    position: 'relative',
                    borderLeft: `2px dashed ${alpha(theme.palette.primary.main, 0.41)}`,
                    ml: level > 0 ? 2 : 0,
                    pl: level > 0 ? 2 : 0,
                }}>
                    {node.children!.map((child, index) => {
                        const isFirst = index === 0;
                        const isLastChild = index === node.children!.length - 1;

                        return (
                            <Box 
                                key={child.id} 
                                sx={{ 
                                    position: 'relative',
                                    '&::before': isFirst && level === 0 ? {
                                        content: '""',
                                        position: 'absolute',
                                        top: -42,
                                        left: -2,
                                        height: 34,
                                        width: 2,
                                        bgcolor: alpha(theme.palette.primary.main, 0.42),
                                    } : undefined,
                                }}
                            >
                                {/* Horizontal connector for all children */}
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        // left: -2,
                                        top: 40,
                                        width: 80,
                                        height: 2,
                                        bgcolor: alpha(theme.palette.primary.main, 0.42),
                                    }}
                                />

                                <RoleNode
                                    node={child}
                                    onAdd={onAdd}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                    level={level + 1}
                                    isLast={isLastChild}
                                />
                            </Box>
                        );
                    })}
                </Box>
            )}

            {/* Collapsed indicator - Shows when children are collapsed */}
            {hasChildren && !isExpanded && (
                <Box
                    sx={{
                        position: 'relative',
                        ml: level > 0 ? 2 : 0,
                        pl: level > 0 ? 2 : 0,
                    }}
                >
                    <Box
                        sx={{
                            position: 'relative',
                            display: 'flex',
                            alignItems: 'center',
                            mb: 3,
                        }}
                    >
                        {/* Collapsed connector line */}
                        <Box
                            sx={{
                                position: 'absolute',
                                left: -2,
                                top: 0,
                                width: 2,
                                height: '24px',
                                bgcolor: alpha(theme.palette.primary.main, 0.42),
                            }}
                        />
                        <Box
                            sx={{
                                position: 'absolute',
                                left: -2,
                                top: 24,
                                width: 20,
                                height: 2,
                                bgcolor: alpha(theme.palette.primary.main, 0.42),
                            }}
                        />
                        
                        {/* Collapsed indicator box */}
                        <Box
                            sx={{
                                ml: 6,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                cursor: 'pointer',
                                p: 1,
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.primary.main, 0.05),
                                border: `1px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                    transform: 'translateY(-2px)',
                                    boxShadow: theme.shadows[1],
                                }
                            }}
                            onClick={handleExpandToggle}
                        >
                            <Icon 
                                icon="mdi:chevron-right" 
                                width={16} 
                                color={theme.palette.primary.main}
                                style={{ transition: 'transform 0.2s ease' }}
                            />
                            <Typography variant="caption" color="primary" fontWeight="medium">
                                Show {node.children?.length} sub-role{node.children && node.children.length > 1 ? 's' : ''}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            )}
        </Box>
    );
};

export default function RoleHierarchy({ data, onAdd, onEdit, onDelete }: RoleHierarchyProps) {
    const theme = useTheme();

    return (
        <Box
            sx={{
                p: 4,
                overflowX: 'auto',
                minHeight: 'calc(100vh - 100px)',
                backgroundColor: '#f8fafc',
                backgroundImage: 'radial-gradient(at 40% 20%, rgba(240, 249, 255, 0.5) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(248, 250, 252, 0.5) 0px, transparent 50%), radial-gradient(at 0% 50%, rgba(240, 249, 255, 0.5) 0px, transparent 50%)',
                position: 'relative',
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    // height: '4px',
                    // background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                    opacity: 0.8,
                }
            }}
        >
            <Box
                sx={{
                    maxWidth: '1400px',
                    margin: '0 auto',
                    position: 'relative',
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: 3,
                    p: 4,
                    boxShadow: theme.shadows[1],
                }}
            >
                <Typography 
                    variant="h4" 
                    fontWeight="bold" 
                    sx={{ 
                        mb: 4, 
                        color: 'text.primary',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                    }}
                >
                    <Icon icon="mdi:account-network" width={32} />
                    Organizational Role Hierarchy
                    <Typography 
                        component="span" 
                        variant="caption"
                        sx={{
                            ml: 2,
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            color: theme.palette.primary.main,
                            px: 2,
                            py: 0.5,
                            borderRadius: 2,
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                        }}
                    >
                        {data.children?.length || 0} Roles
                    </Typography>
                </Typography>
                
                <RoleNode node={data} onAdd={onAdd} onEdit={onEdit} onDelete={onDelete} level={0} />
            </Box>
        </Box>
    );
}

// end