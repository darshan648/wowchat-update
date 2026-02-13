import type { ReactNode } from 'react';

import { m } from 'framer-motion';

import { Box, Card, Stack, Avatar, Button, Typography } from '@mui/material';

import { Iconify } from 'src/components/iconify';

/**
 * Props for the BillingEmptyState component
 */
interface BillingEmptyStateProps {
  /** Icon name from Iconify */
  icon: string;
  /** Main heading text */
  title: string;
  /** Descriptive text below title */
  description: string;
  /** Optional action button configuration */
  action?: {
    /** Button label */
    label: string;
    /** Click handler */
    onClick: () => void;
    /** Button variant */
    variant?: 'contained' | 'outlined' | 'text';
    /** Button color */
    color?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
    /** Start icon */
    startIcon?: ReactNode;
  };
  /** Optional secondary action button */
  secondaryAction?: {
    label: string;
    onClick: () => void;
    variant?: 'contained' | 'outlined' | 'text';
  };
  /** Custom icon color */
  iconColor?: string;
  /** Custom icon background color */
  iconBgColor?: string;
  /** Enable animation */
  animate?: boolean;
}

/**
 * Reusable empty state component for billing module.
 * Provides consistent empty state UI across all billing features.
 *
 * @example
 * ```typescript
 * <BillingEmptyState
 *   icon="solar:widget-add-line-duotone"
 *   title={t('NO_ADDONS_TITLE')}
 *   description={t('NO_ADDONS_TEXT')}
 *   action={{
 *     label: t('BROWSE_ADDONS'),
 *     onClick: () => router.push('/billing/addons'),
 *     variant: 'contained'
 *   }}
 * />
 * ```
 */
export function BillingEmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  iconColor,
  iconBgColor,
  animate = true,
}: BillingEmptyStateProps) {
  const content = (
    <Card
      elevation={0}
      sx={(theme) => ({
        py: 8,
        px: 3,
        textAlign: 'center',
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        bgcolor: theme.palette.background.neutral,
      })}
    >
      <Stack spacing={3} alignItems="center">
        {/* Icon */}
        <Avatar
          sx={(theme) => ({
            bgcolor: iconBgColor || theme.palette.grey[100],
            width: 80,
            height: 80,
          })}
        >
          <Iconify icon={icon} width={40} sx={{ color: iconColor || 'text.disabled' }} />
        </Avatar>

        {/* Text Content */}
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 400, mx: 'auto' }}>
            {description}
          </Typography>
        </Box>

        {/* Action Buttons */}
        {(action || secondaryAction) && (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
            {action && (
              <Button
                variant={action.variant || 'contained'}
                color={action.color || 'primary'}
                onClick={action.onClick}
                startIcon={action.startIcon}
                size="large"
              >
                {action.label}
              </Button>
            )}
            {secondaryAction && (
              <Button
                variant={secondaryAction.variant || 'outlined'}
                onClick={secondaryAction.onClick}
                size="large"
              >
                {secondaryAction.label}
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Card>
  );

  // Wrap with animation if enabled
  if (animate) {
    return (
      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {content}
      </m.div>
    );
  }

  return content;
}
