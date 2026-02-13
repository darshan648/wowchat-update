import type { TFunction } from 'i18next';

import { m } from 'framer-motion';

import {
  Box,
  Card,
  Chip,
  Stack,
  Avatar,
  Button,
  Typography,
  CardContent,
  Grid2 as Grid,
} from '@mui/material';

import { Iconify } from 'src/components/iconify';

import { formatPrice } from '../../../utils/format-price';
import { transformAddons } from '../../../utils/billing-transformers';

const MotionCard = m(Card);
const MotionBox = m(Box);

type Props = {
  subscription: any;
  t: TFunction;
  changeTab: (tab: string) => void;
};

export function PlanAddonsGrid({ subscription, t, changeTab }: Props) {
  return (
    <MotionBox
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3 }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {t('ACTIVE_ADDONS')}
        </Typography>
        <Button
          variant="contained"
          onClick={() => changeTab('addons')}
          endIcon={<Iconify icon="solar:arrow-right-bold" />}
        >
          {t('MANAGE_ADDONS')}
        </Button>
      </Stack>

      {subscription?.addons && subscription.addons.length > 0 ? (
        <Grid container spacing={3}>
          {transformAddons(subscription.addons || [], t)
            .flatMap((group: any) => group.options)
            .map((addon: any, index: number) => (
              <Grid key={addon.id || index} size={{ xs: 12, sm: 6, md: 4 }}>
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                >
                  <MotionCard
                    whileHover={{ y: -4, scale: 1.02 }}
                    elevation={2}
                    sx={(theme) => ({
                      borderRadius: 3,
                      position: 'relative',
                      overflow: 'hidden',
                      border: `1px solid ${theme.palette.divider}`,
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: `linear-gradient(90deg, ${theme.palette.success.dark}, ${theme.palette.success.main})`,
                      },
                    })}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                        <Avatar
                          sx={(theme) => ({
                            bgcolor: theme.palette.success.dark,
                            width: 48,
                            height: 48,
                          })}
                        >
                          <Iconify
                            icon={
                              addon.item_type === 'charge'
                                ? 'solar:bolt-bold'
                                : 'solar:widget-add-bold'
                            }
                            width={24}
                          />
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                            {addon.label || addon.addonName || addon.name || 'Add-on'}
                          </Typography>
                          <Chip
                            label={t('ACTIVE')}
                            color="success"
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        </Box>
                      </Stack>

                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {t('QUANTITY')}
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {addon.quantity || 1}
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                          <Typography variant="body2" color="text.secondary">
                            {t('AMOUNT')}
                          </Typography>

                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyItems: 'center',
                            }}
                          >
                            <Iconify
                              icon="lucide-saudi-riyal"
                              sx={{ mr: 0.5, color: 'success.main' }}
                            />
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 700,
                                color: 'success.main',
                                textAlign: 'center',
                              }}
                            >
                              {formatPrice(addon.amount) || addon.unit_price || 0}
                            </Typography>
                          </Box>
                        </Box>
                      </Stack>
                    </CardContent>
                  </MotionCard>
                </m.div>
              </Grid>
            ))}
        </Grid>
      ) : (
        <MotionCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          elevation={2}
          sx={{ py: 6, textAlign: 'center', borderRadius: 3 }}
        >
          <Stack spacing={3} alignItems="center">
            <Avatar
              sx={(theme) => ({
                bgcolor: theme.palette.grey[100],
                width: 80,
                height: 80,
              })}
            >
              <Iconify
                icon="solar:layers-line-duotone"
                width={40}
                sx={{ color: 'text.disabled' }}
              />
            </Avatar>
            <Box>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
                {t('NO_ACTIVE_ADDONS')}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                {t('NO_ACTIVE_ADDONS_DESC')}
              </Typography>
              <Button
                variant="contained"
                color="primary"
                onClick={() => changeTab('addons')}
                startIcon={<Iconify icon="solar:layers-bold" />}
                sx={{ borderRadius: 2 }}
              >
                {t('BROWSE_ADDONS')}
              </Button>
            </Box>
          </Stack>
        </MotionCard>
      )}
    </MotionBox>
  );
}
