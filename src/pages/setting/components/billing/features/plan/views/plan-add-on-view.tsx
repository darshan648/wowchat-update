import type { RootState } from 'src/redux/store';

import React, { useState, useCallback } from 'react';

import Grid from '@mui/material/Grid2';
import { Box, Stack, Avatar, Container, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { AuthLoader } from 'src/pages/auth/shared';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';

import { AddonSection } from '../sections/addon-section';
import CardDetailsDialog from '../../../shared/dialogs/payment';
// Custom Hooks & Utils
import { useBillingData } from '../../../hooks/use-billing-data';
import { useBillingCart } from '../../../hooks/use-billing-cart';
import { PlanCardRenderer } from '../components/plan-card-renderer';
import { usePaymentHandlers } from '../../../hooks/use-payment-handlers';
import { EstimatePaymentSummary } from '../../../shared/ui/estimate-summary';
import { mapSubscriptionChangePayload } from '../../../utils/payload-mappers';
import { BillingEmptyState } from '../../../shared/ui/empty-states/billing-empty-state';

// ===============================
// Component
// ===============================
export function PlanAddOnView({ allCoupons = [], isTenant = false }: any) {
  const { loginApiData } = useAppSelector((state: RootState) => state.auth);
  const { t } = useTranslate('translation');
  const router = useRouter();

  // ✅ Hooks for Data & Cart
  const { addonsData, plans, currency, loading, noActivePlan } = useBillingData(isTenant, false);

  const {
    cartItems: addOnList,
    estimateItem,
    isEstimateLoading,
    paymentDialog: cardDialog,
    addToCart: handleNewAddonAdd,
    removeFromCart: handleRemoveAddon,
    clearCart,
  } = useBillingCart({ addonsData, noActivePlan });

  // Derive selectedPlan from cart + plans
  const selectedCartPlan = addOnList.find((item) => item.item_type === 'plan');
  const selectedPlan = selectedCartPlan
    ? {
        ...plans.find((p) => p.id === selectedCartPlan.id),
        quantity: selectedCartPlan.quantity,
        couponId: selectedCartPlan.couponId,
      }
    : null;

  // ----------------- Handlers -----------------

  // Payment handlers
  const { handlePaymentSuccess, handlePaymentClose } = usePaymentHandlers({
    clearCartOnSuccess: true,
    clearCart,
    redirectOnSuccess: isTenant ? paths.tenant.root : undefined,
  });

  const handleBuyMutation = async (lineItems: any) => {
    // Logic handled mostly by EstimatePaymentSummary calling initiatePurchase?
    // Wait, PlanAddOnView defines handleBuyMutation which sets estimateItem and opens dialog.
    // My useBillingCart creates a handleBuyMutation equivalent called initiatePurchase which opens dialog.
    // But initiatePurchase doesn't TAKE lineItems as arg. It uses internal cartItems.
    // EstimatePaymentSummary PASSES lineItems (which is estimateItem) to handleBuyMutation.

    // The original code:
    // const handleBuyMutation = async (lineItems: any) => { setEstimateItem(lineItems); cardDialog.onTrue(); }

    // Since useBillingCart already HAS estimateItem in state, we don't need to set it again.
    // We just need to open the dialog.
    if (!lineItems || lineItems?.line_items?.length === 0) {
      toast.error(t('SUBSCRIPTION_FAILED'));
      return;
    }
    cardDialog.onTrue();
  };

  // ----------------- Memoized Plan Card -----------------

  const [expandedCards, setExpandedCards] = useState<{ [key: string]: boolean }>({});

  const toggleExpand = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const renderPlanCard = useCallback(
    (option: any, index: number) => (
      <PlanCardRenderer
        key={option.id}
        option={option}
        index={index}
        isExpanded={!!expandedCards[option.id]}
        onToggleExpand={toggleExpand}
        onAddToCart={handleNewAddonAdd}
        allCoupons={allCoupons}
        isTenant={isTenant}
      />
    ),
    [expandedCards, allCoupons, isTenant, handleNewAddonAdd]
  );

  // ----------------- Render -----------------
  if (loading) return <AuthLoader />;

  const leftGridSize = { xs: 12, sm: 12, md: 8, lg: 8, xl: 9 };
  const rightGridSize = { xs: 12, sm: 12, md: 4, lg: 4, xl: 3 };

  return (
    <Container maxWidth={false} sx={{ px: { xs: 2, md: 3 }, py: { xs: 2, md: 3 } }}>
      {addonsData.length > 0 ? (
        <Grid container spacing={3}>
          {/* Left: Addon Sections */}
          <Grid
            size={leftGridSize}
            sx={(theme) => ({
              p: { xs: 0, md: 3 },
              borderRadius: 3,
              border: { xs: 'none', md: `1px solid ${theme.palette.divider}` },
              bgcolor: { xs: 'transparent', md: theme.palette.background.neutral },
            })}
          >
            <Stack spacing={4}>
              <AddonSection
                title={t('SUBSCRIPTION_PLANS')}
                description={t('SUBSCRIPTION_DESCRIPTION')}
                chipLabel={t('SUBSCRIPTION')}
                icon="solar:rocket-bold-duotone"
                itemType="plan"
                addonsData={addonsData}
                handleNewAddonAdd={handleNewAddonAdd}
                renderCard={renderPlanCard}
                allCoupons={allCoupons}
                isTenant={isTenant}
              />
              <AddonSection
                title={t('BUNDLES_ONE_TIME_PURCHASE')}
                description={t('ONE_TIME_CHARGES_DESCRIPTION')}
                chipLabel={t('ONE_TIME')}
                icon="solar:box-bold"
                itemType="charge"
                addonsData={addonsData}
                handleNewAddonAdd={handleNewAddonAdd}
                condition={noActivePlan ? addOnList.some((a) => a.item_type === 'plan') : true}
                allCoupons={allCoupons}
                isTenant={isTenant}
              />
              <AddonSection
                title={t('ADDONS_RECURRING')}
                description={t('ADDONS_RECURRING_DESC')}
                chipLabel={t('RECURRING')}
                icon="solar:widget-add-bold"
                itemType="addon"
                addonsData={addonsData}
                handleNewAddonAdd={handleNewAddonAdd}
                condition={noActivePlan ? addOnList.some((a) => a.item_type === 'plan') : true}
                allCoupons={allCoupons}
                isTenant={isTenant}
              />
            </Stack>
          </Grid>

          {/* Right: Summary */}
          <Grid size={rightGridSize}>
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
                    <Typography variant="h6" fontWeight={700}>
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
                isSuperAdmin={isTenant}
                selectedPlan={selectedPlan}
              />
            </Box>
          </Grid>
        </Grid>
      ) : (
        <BillingEmptyState
          icon="solar:widget-add-line-duotone"
          title={t('NO_ADDONS_TITLE')}
          description={t('NO_ADDONS_TEXT')}
          animate
        />
      )}

      <CardDetailsDialog
        open={cardDialog.value}
        onClose={(status) => {
          handlePaymentClose(status);
          cardDialog.onFalse();
        }}
        onSuccess={handlePaymentSuccess}
        estimateItem={estimateItem || null}
        selectedPlan={selectedPlan}
        currency={estimateItem?.currency_code || 'SAR'}
        cardDetailsKey="AddOrChangeSubscriptionPlan"
        isSuperAdmin={isTenant}
        actionPayload={
          selectedPlan ? mapSubscriptionChangePayload(selectedPlan, addOnList) : { addOns: [] }
        }
      />
    </Container>
  );
}
