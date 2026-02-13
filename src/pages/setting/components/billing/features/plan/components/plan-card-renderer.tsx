import React from 'react';
import { m } from 'framer-motion';

import { Box, Card, Stack, Button, Typography, CardContent } from '@mui/material';

import { useTranslate } from 'src/locales';
import PlanStarterIcon from 'src/assets/icons/plan-starter-icon';
import PlanPremiumIcon from 'src/assets/icons/plan-premium-icon';

import { Iconify } from 'src/components/iconify';

import { PaymentBillingAddress } from '../../../shared/ui/billing-address';

/**
 * Props for PlanCardRenderer component
 */
interface PlanCardRendererProps {
  /** Plan option details */
  option: any;
  /** Index for animation delay */
  index: number;
  /** State of expanded features for this plan */
  isExpanded: boolean;
  /** Toggle features expansion */
  onToggleExpand: (id: string) => void;
  /** Callback to add to cart */
  onAddToCart: (addon: any) => void;
  /** All available coupons */
  allCoupons: any[];
  /** Is user a tenant */
  isTenant: boolean;
}

/**
 * Component for rendering a plan card with icons, features and billing options.
 */
export function PlanCardRenderer({
  option,
  index,
  isExpanded,
  onToggleExpand,
  onAddToCart,
  allCoupons,
  isTenant,
}: PlanCardRendererProps) {
  const { t } = useTranslate('translation');

  const isStarter = option.label?.toLowerCase().includes('startup');
  const isPremium = option.label?.toLowerCase().includes('enterprise');

  const renderIcon = () =>
    isStarter ? (
      <PlanStarterIcon sx={{ width: 48 }} />
    ) : isPremium ? (
      <PlanPremiumIcon sx={{ width: 48 }} />
    ) : null;

  const planName = isStarter ? t('STARTUP_PLAN') : isPremium ? t('ENTERPRISE_PLAN') : option.label;

  const visibleItems = isExpanded
    ? option.features
    : option.features.length > 0
      ? option.features.slice(0, 5)
      : [];

  return (
    <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 4 }} key={option.id}>
      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: index * 0.1 }}
      >
        <Card
          elevation={0}
          sx={(theme) => ({
            borderRadius: 3,
            border: `1px solid ${theme.palette.divider}`,
            transition: 'all 0.3s ease-in-out',
            position: 'relative',
            overflow: 'hidden',
            minHeight: 120,
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: theme.shadows[8],
              borderColor: theme.palette.primary.main,
            },
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.light})`,
            },
          })}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              {renderIcon()}
              <Typography variant="h4">
                {planName} {option.period_unit === 'month' ? t('MONTHLY') : t('YEARLY')}
              </Typography>
            </Box>
            <Stack spacing={1.5}>
              {visibleItems?.map((f: string) => (
                <Box key={f} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon="eva:checkmark-fill" width={16} /> {t(f)}
                </Box>
              ))}
              {option?.features?.length > 5 && (
                <Button
                  size="small"
                  onClick={() => {
                    if (!isExpanded) {
                      window.open('https://ucaas.sa/pricing', '_blank');
                    }
                    onToggleExpand(option.id);
                  }}
                  sx={{ alignSelf: 'flex-start', paddingLeft: 0, my: 1 }}
                >
                  {isExpanded ? t('SEE_LESS') : t('SEE_MORE')}
                </Button>
              )}
            </Stack>
            <PaymentBillingAddress
              AddOn={{
                title: option.categoryTitle,
                description: option.categoryDescription,
                options: [option],
              }}
              handleNewAddonAdd={onAddToCart}
              isTenant={isTenant}
              itemType={option?.item_type}
              allCoupons={allCoupons}
            />
          </CardContent>
        </Card>
      </m.div>
    </Grid>
  );
}

// Internal Grid helper for standalone usage
import Grid from '@mui/material/Grid2';
