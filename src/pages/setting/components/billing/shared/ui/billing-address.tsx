import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { formatPrice } from '../../utils/format-price';
import { QuantityInput, CouponSelector } from './form-controls';

// ----------------------------------------------------------------------

type Props = {
  AddOn: any;
  handleNewAddonAdd: any;
  allCoupons?: any[];
  isTenant?: boolean;
  itemType?: string;
};

export function PaymentBillingAddress({
  AddOn,
  handleNewAddonAdd,
  allCoupons = [],
  isTenant = false,
  itemType,
  ...other
}: Props) {
  const { t } = useTranslate('translation');
  const { options = [], title } = AddOn || {};

  const [selectedOptions, setSelectedOptions] = useState<any[]>([]);
  const [singleQuantity, setSingleQuantity] = useState(1);
  const [singleCoupon, setSingleCoupon] = useState<any>(allCoupons[0] || null);

  // ----------------- Helpers -----------------

  // 🔹 Reset coupons when parent allCoupons changes
  useEffect(() => {
    setSelectedOptions((prev) =>
      prev.map((opt) => {
        if (opt?.coupon && !allCoupons?.some((c: any) => c?.id === opt?.coupon?.id)) {
          return { ...opt, coupon: null };
        }
        return opt;
      })
    );
  }, [allCoupons]);

  useEffect(() => {
    if (
      singleCoupon &&
      !allCoupons?.some(
        (c: any) => c?.id === (typeof singleCoupon === 'string' ? singleCoupon : singleCoupon?.id)
      )
    ) {
      setSingleCoupon('none');
    }
  }, [allCoupons]);

  // 🔹 Exclude coupons already selected by other options
  const getAvailableCoupons = (optionId: string) => {
    const usedCouponIds = selectedOptions
      .filter((opt) => opt?.coupon && opt?.id !== optionId)
      .map((opt) => opt?.coupon?.id);

    return (allCoupons || []).filter(
      (coupon: any) => coupon?.id && !usedCouponIds.includes(coupon.id)
    );
  };

  // ----------------- Render Section -----------------
  const renderOptionsSection = () => {
    if (!options?.length) return null;

    // Single option card
    if (options.length === 1 && options[0]?.id) {
      const option = options[0];
      const handleDirectAddToCart = () => {
        handleNewAddonAdd({
          AddonType: itemType,
          currentBuddle: option.value,
          quantity: singleQuantity,
          couponId: singleCoupon === 'none' ? null : singleCoupon,
        });
        setSingleQuantity(1);
        setSingleCoupon('none');
      };

      return (
        <Box sx={{ height: '100%', py: 1 }}>
          <Stack spacing={1.5}>
            {isTenant && (
              <Box sx={{ my: 1.5 }}>
                <CouponSelector
                  coupons={allCoupons}
                  selectedItemId={option.id}
                  value={typeof singleCoupon === 'string' ? singleCoupon : singleCoupon?.id}
                  onChange={setSingleCoupon}
                  isTenant={isTenant}
                />
              </Box>
            )}

            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <Iconify icon="lucide-saudi-riyal" sx={{ mr: 0.5, color: 'primary.main' }} />
                <Typography variant="body1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                  {formatPrice(option?.price)}
                </Typography>
              </Box>

              <QuantityInput
                value={singleQuantity}
                onChange={setSingleQuantity}
                disabled={option?.active && option?.item_type === 'plan'}
                size="small"
              />
            </Stack>

            <Stack spacing={1} sx={{ mb: 2, mt: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', mr: 0.5 }}>
                  {t('TOTAL')}:
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Iconify icon="lucide-saudi-riyal" sx={{ mx: 0.5, color: 'primary.main' }} />
                  <Typography variant="body1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {formatPrice(option?.price * singleQuantity)}
                  </Typography>
                </Box>
              </Box>

              <Button
                fullWidth
                variant="contained"
                onClick={handleDirectAddToCart}
                sx={{
                  py: 1,
                  fontWeight: 600,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '0.9rem',
                  boxShadow: 1,
                  mt: 1.5,
                  '&:hover': {
                    boxShadow: 3,
                    transform: 'translateY(-1px)',
                  },
                }}
                disabled={option?.active && option?.item_type === 'plan'}
              >
                {option?.item_type === 'plan'
                  ? option?.active
                    ? t('CURRENT_PLAN')
                    : t('SELECT_PLAN')
                  : t('ADD')}
              </Button>
            </Stack>
          </Stack>
        </Box>
      );
    }

    // Multi-option interface
    return (
      <Stack spacing={2} sx={{ py: 2, px: 1 }}>
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
          {t('PLEASE_SELECT_OPTIONS')} {/* Or any message like "Multiple options available" */}
        </Typography>
      </Stack>
    );
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 180,
        bgcolor: 'background.paper',
      }}
      {...other}
    >
      <Stack>
        <Divider sx={{ borderStyle: 'dashed' }} />
        {renderOptionsSection()}
      </Stack>
    </Box>
  );
}
