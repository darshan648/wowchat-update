import React from 'react';
import { m } from 'framer-motion';

import Grid from '@mui/material/Grid2';
import { Box, Stack, Avatar, Container, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { AuthLoader } from 'src/pages/auth/shared';

import { Iconify } from 'src/components/iconify';

import CardDetailsDialog from '../../../shared/dialogs/payment';
// Custom Hooks & Utils
import { useBillingData } from '../../../hooks/use-billing-data';
import { useBillingCart } from '../../../hooks/use-billing-cart';
import { usePaymentHandlers } from '../../../hooks/use-payment-handlers';
import { mapAddonPurchasePayload } from '../../../utils/payload-mappers';
import { DropdownAddonSection } from '../sections/dropdown-addon-section';
import { EstimatePaymentSummary } from '../../../shared/ui/estimate-summary';
import { BillingEmptyState } from '../../../shared/ui/empty-states/billing-empty-state';

type addOnProps = {
  allCoupons?: any[];
  isTenant?: boolean;
};

function AddOnView({ allCoupons = [], isTenant = false }: addOnProps) {
  const { t } = useTranslate('translation');

  // ✅ Replaced Fetching Logic
  const { addonsData, currency, loading: loader } = useBillingData(isTenant, false);

  // ✅ Replaced Cart & Checkout Logic
  const {
    cartItems: addOnList,
    estimateItem,
    isEstimateLoading, // used in UI
    paymentDialog: cardDialog,
    addToCart: handleNewAddonAdd,
    removeFromCart: handleRemoveAddon,
    initiatePurchase: handleBuyMutation, // maps to handleBuyMutation for now
    clearCart,
  } = useBillingCart({ addonsData });

  // Payment handlers
  const { handlePaymentSuccess, handlePaymentClose } = usePaymentHandlers({
    clearCartOnSuccess: true,
    clearCart,
  });

  const leftGridSize = { xs: 12, sm: 12, md: 8, lg: 8, xl: 9 };
  const rightGridSize = { xs: 12, sm: 12, md: 4, lg: 4, xl: 3 };

  if (loader) return <AuthLoader />;

  return (
    <>
      <Container
        maxWidth={false}
        sx={{
          px: { xs: 2, md: 3 },
          py: { xs: 2, md: 3 },
        }}
      >
        {addonsData.length > 0 ? (
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Grid container spacing={3}>
              {/* Left Column: Addon Cards */}
              <Grid
                size={{ ...leftGridSize }}
                sx={(theme) => ({
                  p: { xs: 0, md: 3 },
                  borderRadius: 3,
                  border: {
                    xs: 'none',
                    md: `1px solid ${theme.palette.divider}`,
                  },
                  bgcolor: { xs: 'transparent', md: theme.palette.background.neutral },
                })}
              >
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                >
                  {/* Section Headers and Cards by Type */}
                  <Stack
                    direction={{ xs: 'column', md: 'column', lg: 'row' }}
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={4}
                    my={1}
                  >
                    {/* Bundle/Charge Section */}
                    <DropdownAddonSection
                      title={t('BUNDLES_ONE_TIME_PURCHASE')}
                      description={t('ONE_TIME_CHARGES_DESCRIPTION')}
                      chipLabel={t('ONE_TIME')}
                      icon="solar:box-bold"
                      itemType="charge"
                      addonsData={addonsData}
                      handleNewAddonAdd={handleNewAddonAdd}
                      allCoupons={allCoupons}
                      isTenant={isTenant}
                    />
                    <DropdownAddonSection
                      title={t('ADDONS_RECURRING')}
                      description={t('ADDONS_RECURRING_DESC')}
                      chipLabel={t('RECURRING')}
                      icon="solar:widget-add-bold"
                      itemType="addon"
                      addonsData={addonsData}
                      allCoupons={allCoupons}
                      handleNewAddonAdd={handleNewAddonAdd}
                      isTenant={isTenant}
                    />
                  </Stack>
                </m.div>
              </Grid>

              {/* Right Column: Summary */}
              <Grid
                size={{ ...rightGridSize }}
                component={m.div}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <Box
                  sx={(theme) => ({
                    position: 'sticky',
                    top: 24,
                    bgcolor: theme.palette.background.paper,
                    borderRadius: 3,
                    border: `1px solid ${theme.palette.divider}`,
                    overflow: 'hidden',
                  })}
                >
                  {/* Summary Header */}
                  {isEstimateLoading && <AuthLoader />}
                  <Box
                    sx={(theme) => ({
                      p: 3,
                      bgcolor: theme.palette.primary.main,
                      color: theme.palette.primary.contrastText,
                    })}
                  >
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <Avatar
                        sx={(theme) => ({
                          bgcolor: theme.palette.primary.contrastText,
                          color: theme.palette.primary.main,
                          width: 40,
                          height: 40,
                        })}
                      >
                        <Iconify icon="solar:cart-bold" width={20} />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {t('ORDER_SUMMARY')}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          {addOnList.length} {t('ITEMS_SELECTED')}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>

                  <EstimatePaymentSummary
                    currency={currency}
                    addOnList={addOnList}
                    estimateItem={estimateItem}
                    handleRemoveAddon={handleRemoveAddon}
                    handleBuyMutation={handleBuyMutation}
                  />
                </Box>
              </Grid>
            </Grid>
          </m.div>
        ) : (
          <BillingEmptyState
            icon="solar:widget-add-line-duotone"
            title={t('NO_ADDONS_TITLE')}
            description={t('NO_ADDONS_TEXT')}
            animate
          />
        )}
      </Container>

      <CardDetailsDialog
        open={cardDialog.value}
        onClose={(status) => {
          handlePaymentClose(status);
          cardDialog.onFalse();
        }}
        onSuccess={handlePaymentSuccess}
        estimateItem={estimateItem || null}
        selectedPlan={null}
        currency={estimateItem?.currency_code || 'SAR'}
        cardDetailsKey="buyAddOn"
        isSuperAdmin={isTenant}
        actionPayload={mapAddonPurchasePayload(addOnList)}
      />
    </>
  );
}

export default AddOnView;
