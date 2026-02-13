import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { formatPrice } from '../../utils/format-price';

export function EstimatePaymentSummary({
  sx,
  estimateItem,
  addOnList,
  handleRemoveAddon,
  handleBuyMutation,
  isSuperAdmin = false,
  selectedPlan = null,
  ...other
}: any) {
  const { t } = useTranslate('translation');
  const theme = useTheme();

  const [priceDelta, setPriceDelta] = useState<number | null>(null);
  const [animate, setAnimate] = useState(false);
  const prevTotalRef = useRef(0);

  const totalAddonPrice = estimateItem?.total ?? 0;

  useEffect(() => {
    const prevTotal = prevTotalRef.current;
    const delta = totalAddonPrice - prevTotal;

    if (delta !== 0) {
      setPriceDelta(delta);
      setAnimate(true);
      prevTotalRef.current = totalAddonPrice;

      const timeout = setTimeout(() => setAnimate(false), 300);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [totalAddonPrice]);

  const [lineItems, setLineItems] = useState<any[]>([]);

  useEffect(() => {
    if (estimateItem?.line_items && addOnList?.length) {
      // Clone original line_items
      const updatedLineItems = estimateItem.line_items.map((item: any) => ({ ...item }));

      const mergedAddons = addOnList
        .map((addon: any) => {
          if (!addon) return null;

          const existingItem = updatedLineItems.find((item: any) => item.entity_id === addon.id);

          return existingItem
            ? {
                ...existingItem,
                label: addon.label || existingItem.label || '',
                AddonType: addon.AddonType || existingItem.AddonType || '',
              }
            : null;
        })
        .filter(Boolean);

      setLineItems([...mergedAddons]);
    }
  }, [estimateItem?.line_items, addOnList]);

  const handleRemove = (row: any) => {
    const index = addOnList?.findIndex((addon: any) => addon?.id === row?.entity_id);
    if (index !== -1) {
      handleRemoveAddon(index);
    } else {
      console.warn('Addon not found for removal:', row.entity_id);
    }
  };

  return (
    <Box
      sx={[
        {
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
          bgcolor: 'background.neutral',
          boxShadow: 1,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {/* Title */}
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        {t('SUMMARY_TITLE')}
      </Typography>

      <Divider sx={{ borderStyle: 'dashed', mb: 3 }} />

      <Stack spacing={2.5}>
        {/* Add-ons List */}
        {!estimateItem || estimateItem?.line_items?.length === 0 ? (
          <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary', py: 2 }}>
            {t('ADDONS_EMPTY')}
          </Typography>
        ) : (
          <Box
            sx={{
              maxHeight: estimateItem.line_items.length > 3 ? 300 : 'auto', // show scroll if more than 3
              overflowY: estimateItem.line_items.length > 3 ? 'auto' : 'visible',
              pr: 1,
              '&::-webkit-scrollbar': { width: '6px' },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: theme.palette.primary.main,
                borderRadius: '3px',
              },
              '&::-webkit-scrollbar-track': {
                backgroundColor: theme.palette.background.default,
                borderRadius: '3px',
              },
              scrollbarWidth: 'thin',
              scrollbarColor: `${theme.palette.grey[400]} ${theme.palette.background.default}`,
            }}
          >
            <Stack spacing={2}>
              {lineItems?.map((row: any, index: number) => {
                // ✅ Plan name logic (moved outside JSX)
                const isStarter = row.label?.toLowerCase().includes('startup');
                const isPremium = row.label?.toLowerCase().includes('enterprise');
                const planName = isStarter
                  ? t('STARTUP_PLAN')
                  : isPremium
                    ? t('ENTERPRISE_PLAN')
                    : row.label;

                return (
                  <Box
                    key={row.id || index}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: 'background.paper',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: 1,
                    }}
                  >
                    {/* Top Row: Title + Price + Remove */}
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="subtitle1" fontWeight={600}>
                        {`${index + 1}. ${t(row.AddonType.toUpperCase() === 'CHARGE' ? 'BUNDLE' : row.AddonType.toUpperCase() === 'ADDON' ? 'ADDONS' : row.AddonType.toUpperCase()) || ''}`}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Iconify icon="lucide-saudi-riyal" width={16} />
                        <Typography variant="subtitle1" fontWeight={600}>
                          {formatPrice(
                            row.amount != null
                              ? row.amount - (row.discount_amount || 0)
                              : row.unit_amount * row.quantity - (row.discount_amount || 0)
                          )}
                        </Typography>
                        <IconButton size="small" onClick={() => handleRemove(row)}>
                          <Iconify icon="eva:close-fill" width={20} />
                        </IconButton>
                      </Box>
                    </Box>

                    {/* Details Section */}
                    <Typography variant="body2" color="text.secondary">
                      {row.AddonType === 'plan' ? planName : row.label}{' '}
                      {selectedPlan && selectedPlan.period_unit && row?.AddonType === 'plan'
                        ? selectedPlan.period_unit === 'month'
                          ? t('MONTHLY')
                          : t('YEARLY')
                        : null}
                    </Typography>

                    <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t('QTY')}: {row.quantity}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t('UNIT_PRICE')}: <Iconify icon="lucide-saudi-riyal" width={14} />{' '}
                        {formatPrice(row.unit_amount)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t('DISCOUNT')}: <Iconify icon="lucide-saudi-riyal" width={14} />{' '}
                        {formatPrice(row.discount_amount || 0)}{' '}
                        {(() => {
                          const lineItemDiscount = estimateItem?.line_item_discounts?.find(
                            (d: any) => d.line_item_id === row.id
                          );
                          const discount = lineItemDiscount
                            ? estimateItem?.discounts?.find(
                                (d: any) => d.entity_id === lineItemDiscount.entity_id
                              )
                            : null;

                          return discount?.discount_percentage
                            ? `(${discount.discount_percentage}%)`
                            : '';
                        })()}
                      </Typography>
                    </Stack>
                  </Box>
                );
              })}
            </Stack>
          </Box>
        )}

        <Divider sx={{ borderStyle: 'dashed', my: 2 }} />

        {/* Total Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'flex-start' },
            gap: 3,
          }}
        >
          {/* Total Billed */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Typography variant="h6" fontWeight={600}>
              {t('TOTAL_BILLED')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
              <Iconify icon="lucide-saudi-riyal" width={20} />
              <Typography variant="h4" sx={{ ml: 0.5 }}>
                {formatPrice(estimateItem?.total)}
              </Typography>

              {animate && priceDelta && priceDelta !== 0 && (
                <Typography
                  variant="subtitle2"
                  sx={{
                    position: 'absolute',
                    top: -20,
                    right: -30,
                    color: priceDelta > 0 ? 'success.main' : 'error.main',
                    opacity: 1,
                    animation: 'fadeMove 1s ease-out forwards',
                  }}
                >
                  {priceDelta > 0 ? `+${formatPrice(priceDelta)}` : `${formatPrice(priceDelta)}`}
                </Typography>
              )}
            </Box>
          </Box>

          {/* Credits Applied (if any) */}
          {estimateItem?.credits_applied > 0 && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Typography variant="h6" fontWeight={600}>
                {t('CREDITS_APPLIED')}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Iconify icon="lucide-saudi-riyal" width={20} />
                <Typography variant="h4" sx={{ ml: 0.5 }}>
                  - {formatPrice(estimateItem?.credits_applied)}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Payable Amount */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Typography variant="h6" fontWeight={600}>
              {t('PAYABLE_AMOUNT')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Iconify icon="lucide-saudi-riyal" width={20} />
              <Typography variant="h4" sx={{ ml: 0.5 }}>
                {formatPrice(estimateItem?.amount_due)}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Stack>

      {/* Buy Button */}
      <Tooltip
        title={addOnList.length === 0 ? t('BUY_TOOLTIP') : ''}
        disableHoverListener={addOnList.length !== 0}
      >
        <span
          style={{
            display: 'inline-block',
            width: '100%',
            cursor: addOnList.length === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          <Button
            fullWidth
            size="large"
            variant="contained"
            disabled={addOnList.length === 0}
            sx={{ mt: 3 }}
            onClick={() => {
              handleBuyMutation(estimateItem);
              setPriceDelta(null);
            }}
          >
            {isSuperAdmin ? t('ADD') : t('BUTTON_BUY')}
          </Button>
        </span>
      </Tooltip>

      <style>{`
        @keyframes fadeMove {
          0% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-10px); }
        }
      `}</style>
    </Box>
  );
}
