import type { CardProps } from '@mui/material/Card';

import { useState } from 'react';
import { varAlpha } from 'minimal-shared/utils';
import { m, AnimatePresence } from 'framer-motion';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { TextField, Autocomplete } from '@mui/material';

import { useTranslate } from 'src/locales';
import { PlanStarterIcon, PlanPremiumIcon } from 'src/assets/icons';
import { formatPrice } from 'src/pages/setting/components/billing/utils/format-price';

import { Iconify } from 'src/components/iconify';

type Props = CardProps & {
  index: number;
  card: {
    id: string;
    price: number;
    name: string;
    features: any[];
    active: boolean;
    period_unit: string;
    planCurrency: string;
  };
  handleSubscriptionBtnClick: (id: string, coupon?: any) => void;
  allCoupons?: any[];
  isTenant?: boolean;
};

export function PricingCard({
  card,
  sx,
  handleSubscriptionBtnClick,
  allCoupons = [],
  isTenant = false,
  ...other
}: Props) {
  const { t } = useTranslate('translation');
  const [selectedCoupon, setSelectedCoupon] = useState<any>(isTenant ? allCoupons[0] : null);
  const { name, price, features, id, active } = card;

  const isStarter = name.includes('Startup');
  const isPremium = name.includes('Enterprise');

  const renderIcon = () => (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      {isStarter && <PlanStarterIcon sx={{ width: 64 }} />}
      {isPremium && <PlanPremiumIcon sx={{ width: 64 }} />}
    </Box>
  );

  const renderSubscription = () => (
    <Stack spacing={1}>
      <Typography variant="h4" sx={{ textTransform: 'capitalize' }}>
        {isStarter && t('STARTUP_PLAN')}
        {isPremium && t('ENTERPRISE_PLAN')}
        {!isStarter && !isPremium && name}
      </Typography>
    </Stack>
  );

  const renderPrice = () => (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Typography variant="h4">
        <Iconify icon="lucide-saudi-riyal" sx={{ mr: 0.5 }} />
      </Typography>

      <m.div
        key={card?.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Typography variant="h2">{formatPrice(price)}</Typography>
      </m.div>

      <Typography
        component="span"
        sx={{
          ml: 1,
          alignSelf: 'center',
          typography: 'body2',
          color: 'text.disabled',
        }}
      >
        {`/ ${t('USER')} / ${card?.period_unit === 'month' ? t('MONTH') : t('YEAR')}`}
      </Typography>
    </Box>
  );

  const getPlanLabel = (act: boolean, planName: string) => {
    if (act) return t('CURRENT_PLAN');
    return t('CHANGE_PLAN');
  };

  const [showAll, setShowAll] = useState(false);

  const visibleItems = showAll ? features : features.length > 0 ? features.slice(0, 5) : [];

  const renderList = () => (
    <Stack spacing={1.5}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box component="span" sx={{ typography: 'overline' }}>
          {t('FEATURES')}
        </Box>
      </Box>

      <AnimatePresence initial={false}>
        {visibleItems.map((item: any) => (
          <Box
            key={item}
            component={m.div}
            layout
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            sx={{ overflow: 'hidden' }}
          >
            <Box sx={{ gap: 1, display: 'flex', typography: 'body2', alignItems: 'center' }}>
              <Iconify icon="eva:checkmark-fill" width={16} />
              {t(item)}
            </Box>
          </Box>
        ))}
      </AnimatePresence>

      {features.length > 5 && (
        <Button
          size="small"
          onClick={() => {
            if (!showAll) {
              window.open('https://ucaas.sa/pricing', '_blank');
            }
            setShowAll((prev) => !prev);
          }}
          sx={{ alignSelf: 'flex-start', paddingLeft: 0 }}
        >
          {showAll ? t('SEE_LESS') : t('SEE_MORE')}
        </Button>
      )}
    </Stack>
  );

  return (
    <Box
      component={m.div}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      sx={[
        (theme) => ({
          padding: '30px',
          gap: 4,
          display: 'flex',
          borderRadius: 2,
          flexDirection: 'column',
          bgcolor: 'background.default',
          boxShadow: theme.vars.customShadows.card,
          [theme.breakpoints.up('md')]: {
            boxShadow: 'none',
          },
          ...(isStarter && {
            borderTopRightRadius: { md: 0 },
            borderBottomRightRadius: { md: 0 },
          }),
          ...((isStarter || isPremium) && {
            [theme.breakpoints.up('md')]: {
              boxShadow: `-40px 40px 80px 0px ${varAlpha(theme.vars.palette.grey['500Channel'], 0.16)}`,
              ...theme.applyStyles('dark', {
                boxShadow: `-40px 40px 80px 0px ${varAlpha(theme.vars.palette.common.blackChannel, 0.16)}`,
              }),
            },
          }),
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {renderIcon()}
      {renderSubscription()}
      {renderPrice()}

      {allCoupons?.length > 0 && isTenant && (
        <Box sx={{ mb: 2 }}>
          <Autocomplete
            options={allCoupons}
            value={selectedCoupon}
            onChange={(e, value) => setSelectedCoupon(value)}
            getOptionLabel={(opt) => opt?.name || ''}
            disabled={active}
            renderInput={(params) => (
              <TextField {...params} label={t('DISCOUNT_COUPON')} variant="outlined" />
            )}
          />
        </Box>
      )}
      <Divider sx={{ borderStyle: 'dashed' }} />
      {renderList()}
      <Button
        fullWidth
        size="large"
        variant="contained"
        disabled={active}
        sx={{ mt: 2 }}
        onClick={() => handleSubscriptionBtnClick(id, selectedCoupon)}
      >
        {active ? t('CURRENT_PLAN') : t('CHANGE_PLAN')}
      </Button>
    </Box>
  );
}
