import { toast } from 'sonner';
import { useState } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

import { Box, Stack, alpha, Button, Typography, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import CardDetailsDialog from '../dialogs/payment-dialog';
import { useEstimateMutation } from '../../slice/billingApi';
import { PaymentDialog } from '../dialogs/generic-payment-dialog';

export default function QuantitySelector({
  fetchSubscriptions,
  quantity,
  isSuperAdmin,
  subscription,
  allCoupons = [],
}: any) {
  const { t } = useTranslate('translation');

  // States
  const [singleQuantity, setSingleQuantity] = useState(quantity || 1);
  const [isEditing, setIsEditing] = useState(false);
  const [tempQuantity, setTempQuantity] = useState(singleQuantity);
  const [estimateItem, setEstimateItem] = useState<any>(null);
  const [checkoutcoupon, setCheckOutCoupon] = useState<any>(null);

  // Dialogs
  const quantityMenu = useBoolean(false);
  const cardDialog = useBoolean(false);

  const [estimate, { isLoading: isEstimateLoading }] = useEstimateMutation();

  // Run checkout estimation (with optional coupon)
  const runCheckout = async (subscriptionData: any, singleQuantityVal: number, coupon?: any) => {
    const payload: any = {
      items: [
        {
          id: subscriptionData.plan?.item_price_id || '',
          quantity: singleQuantityVal || 1,
          item_type: subscriptionData.plan?.type || 'plan',
          ...(coupon?.id && coupon?.id !== 'none' && { couponId: coupon?.id || '' }),
        },
      ],
    };

    try {
      const response = await estimate(payload);
      setCheckOutCoupon(coupon);
      setEstimateItem(response?.data?.data?.estimate);
    } catch (err) {
      console.error('Checkout API error:', err);
      toast.error(t('SOMETHING_WENT_WRONG'));
    }
  };

  // Cancel edit
  const handleCancel = () => {
    setTempQuantity(singleQuantity);
    setIsEditing(false);
  };

  // Save edit and open confirmation
  const handleSubmit = () => {
    if (tempQuantity !== singleQuantity) {
      quantityMenu.onTrue();
      runCheckout(subscription, tempQuantity - singleQuantity);
    }
    setIsEditing(false);
  };

  // Close confirmation
  const onCloseHandler = () => {
    setTempQuantity(singleQuantity);
    setEstimateItem(null);
    quantityMenu.onFalse();
  };

  // Confirm dialog → Card dialog
  const onConfirmaHandler = async (item: any) => {
    quantityMenu.onFalse();
    if (!subscription?.plan?.item_price_id) {
      toast.error(t('SUBSCRIPTION_FAILED'));
      return;
    }
    setTimeout(() => {
      setEstimateItem(item);
      cardDialog.onTrue();
    }, 50);
  };

  // Payment success callback
  const onSuccess = (data: { id: string; status: string }) => {
    const { id, status } = data;

    if (status === 'paid') {
      toast.success(t('PAYMENT_SUCCESS'));
    } else if (status === 'failed' || status === 'cancelled') {
      toast.error(t('PAYMENT_FAILED'));
    } else {
      console.warn('Unknown payment status:', status);
    }
  };

  const handlePaymentClose = () => {
    cardDialog.onFalse();
    fetchSubscriptions?.();
  };

  return (
    <>
      {/* Quantity Display */}
      <Box
        sx={(theme) => ({
          textAlign: 'center',
          p: 2,
          borderRadius: 2,
          bgcolor:
            theme.palette.mode === 'dark'
              ? alpha(theme.palette.primary.dark, 0.15)
              : alpha(theme.palette.primary.light, 0.08),
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        })}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{
            position: 'relative',
            '&:hover .edit-icon': {
              opacity: 1,
            },
          }}
        >
          {isEditing ? (
            <>
              <Button
                variant="outlined"
                size="small"
                onClick={() => setTempQuantity(Math.max(1, tempQuantity - 1))}
                sx={{ minWidth: 20, width: 20, height: 20, borderRadius: 1, ml: 4 }}
                disabled={tempQuantity <= quantity}
              >
                <Iconify icon="ic:round-remove" width={18} />
              </Button>

              <Box
                sx={{
                  minWidth: 40,
                  textAlign: 'center',
                  py: 0.5,
                  px: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1,
                  bgcolor: 'background.neutral',
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {tempQuantity}
                </Typography>
              </Box>

              <Button
                variant="outlined"
                size="small"
                onClick={() => setTempQuantity(tempQuantity + 1)}
                sx={{ minWidth: 20, width: 20, height: 20, borderRadius: 1 }}
              >
                <Iconify icon="ic:round-add" width={18} />
              </Button>

              <Stack spacing={0.5} ml={1}>
                <IconButton
                  onClick={handleSubmit}
                  disabled={tempQuantity === singleQuantity}
                  color="success"
                  size="small"
                >
                  <Iconify icon="mdi:check-circle" width={18} />
                </IconButton>

                <IconButton onClick={handleCancel} color="error" size="small">
                  <Iconify icon="mdi:close-circle" width={18} />
                </IconButton>
              </Stack>
            </>
          ) : (
            <>
              <Typography variant="h5" sx={{ fontWeight: 700, ml: 4 }}>
                {singleQuantity}
              </Typography>

              <IconButton
                onClick={() => setIsEditing(true)}
                color="primary"
                size="small"
                className="edit-icon"
                sx={{
                  ml: 1,
                  opacity: { xs: 1, sm: 0 },
                  transition: 'opacity 0.2s',
                }}
              >
                <Iconify icon="solar:pen-bold" width={18} />
              </IconButton>
            </>
          )}
        </Stack>

        <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>
          {t('QUANTITY')}
        </Typography>
      </Box>

      {/* Confirmation Dialog */}
      <CardDetailsDialog
        open={quantityMenu.value}
        onClose={onCloseHandler}
        estimateItem={estimateItem}
        selectedPlan={subscription?.plan || null}
        currency={estimateItem?.currency_code || 'SAR'}
        cardDetailsKey="changePlanQuantity"
        isSuperAdmin={isSuperAdmin}
        actionPayload={{
          planId: subscription?.plan?.id || '',
          packagesId: subscription?.plan?.item_id || '',
          quantity: estimateItem?.line_items?.find(
            (itm: any) =>
              itm.entity_id === subscription?.plan?.id ||
              itm.entity_id === subscription?.plan?.item_id
          )?.quantity,
          ...(checkoutcoupon &&
            checkoutcoupon?.id !== 'none' && { couponId: checkoutcoupon?.id || '' }),
        }}
      />

      {/* Card Dialog */}
      <PaymentDialog
        open={cardDialog.value}
        onClose={handlePaymentClose}
        amount={estimateItem?.total || 0}
        description={`Change Plan Quantity: ${estimateItem?.total || 0} SAR`}
      />
    </>
  );
}
