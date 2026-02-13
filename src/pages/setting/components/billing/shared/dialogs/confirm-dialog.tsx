import { useState } from 'react';

import {
  Box,
  Stack,
  alpha,
  Button,
  Typography,
  IconButton,
  TableHead,
  TableCell,
  TableBody,
  TableRow,
  Table,
  Autocomplete,
  TextField,
} from '@mui/material';

import { AuthLoader } from 'src/pages/auth/shared';

import { ConfirmDialog } from 'src/components/custom-dialog';

import { formatPrice } from '../../utils/format-price';

type AmountConfirmDialogProps = {
  isOpen?: boolean;
  onConfirmHandler?: () => void;
  onCloseHandler?: () => void;
  t: (key: string, options?: any) => string;
  isLoading?: boolean;
  isEstimateLoading?: boolean;
  estimateItem?: any;
  allCoupons?: any[];
  subscription?: any;
  singleQuantity?: number;
  runCheckout?: (subscription: any, qty: number, coupon?: any) => Promise<void>;
  isSuperAdmin?: boolean;
};
export const AmountConfirmDialog = ({
  isOpen = false,
  onConfirmHandler = () => {},
  onCloseHandler = () => {},
  t,
  isLoading,
  isEstimateLoading,
  estimateItem,
  allCoupons = [],
  subscription,
  singleQuantity,
  runCheckout,
  isSuperAdmin,
}: AmountConfirmDialogProps) => {
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
  const [isApplying, setIsApplying] = useState(false);

  const handleClose = () => {
    if (!isLoading) onCloseHandler?.();
  };

  const handleApplyCoupon = async () => {
    if (!subscription || !singleQuantity || !runCheckout || !selectedCoupon) return;
    try {
      setIsApplying(true);
      await runCheckout(
        subscription,
        singleQuantity - subscription?.plan?.quantity || 1,
        selectedCoupon
      );
    } finally {
      setIsApplying(false);
    }
  };

  const getPlanLabel = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('startup')) return t('STARTUP_PLAN');
    if (lower.includes('enterprise')) return t('ENTERPRISE_PLAN');
    if (lower.includes('pro')) return t('PRO_PLAN');
    return name;
  };

  return (
    <ConfirmDialog
      maxWidth="lg"
      fullWidth
      disableEnforceFocus
      disableAutoFocus
      open={isOpen}
      onClose={handleClose}
      title={t('CHANGE_PLAN_QUANTITY')}
      content={
        <>
          {(isLoading || isEstimateLoading || !estimateItem) && <AuthLoader />}

          <Typography variant="body1" sx={{ mb: 2 }}>
            {t('CHANGE_PLAN_QUANTITY_CONFIRMATION', {
              quantity: estimateItem?.line_items?.[0]?.quantity ?? 0,
            })}
          </Typography>

          {estimateItem && (
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                p: 3,
                mx: 'auto',
                my: 2,
              }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t('PLAN')}</TableCell>
                    <TableCell align="right">{t('PRICE')}</TableCell>
                    <TableCell align="right">{t('QUANTITY')}</TableCell>
                    <TableCell align="right">{t('DISCOUNT')}</TableCell>
                    <TableCell align="right">{t('TOTAL')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {estimateItem.line_items.map((item: any) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Typography fontWeight="medium">
                          {getPlanLabel(item.description)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {item.description}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{formatPrice(item.unit_amount)}</TableCell>
                      <TableCell align="right">{item.quantity}</TableCell>
                      <TableCell align="right">
                        {item.discount_amount > 0
                          ? `-${formatPrice(item.discount_amount)}`
                          : formatPrice(0)}{' '}
                        {(() => {
                          const lineItemDiscount = estimateItem?.line_item_discounts?.find(
                            (d: any) => d.line_item_id === item.id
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
                      </TableCell>
                      <TableCell align="right">{formatPrice(item.amount)}</TableCell>
                    </TableRow>
                  ))}

                  {/* Discount Row */}
                  <TableRow>
                    <TableCell rowSpan={2} />
                    <TableCell colSpan={3} align="right">
                      {t('DISCOUNT')}
                    </TableCell>
                    <TableCell align="right">
                      {formatPrice(
                        estimateItem.line_items.reduce(
                          (acc: any, item: any) => acc + item.discount_amount,
                          0
                        )
                      )}
                    </TableCell>
                  </TableRow>

                  {/* Total Row */}
                  <TableRow>
                    <TableCell colSpan={3} align="right">
                      <Typography fontWeight="bold">{t('TOTAL')}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" fontWeight="bold">
                        {formatPrice(estimateItem.total)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                  {estimateItem?.credits_applied > 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="right">
                        <Typography fontWeight="bold">{t('CREDITS_APPLIED')}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" fontWeight="bold">
                          {'- '}
                          {formatPrice(estimateItem?.credits_applied)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                  <TableRow>
                    <TableCell colSpan={4} align="right">
                      <Typography fontWeight="bold">{t('PAYABLE_AMOUNT')}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" fontWeight="bold">
                        {formatPrice(estimateItem?.amount_due)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              {/* Coupon Section */}
              {isSuperAdmin && (
                <Stack direction="row" spacing={2} mt={3} alignItems="center">
                  <Autocomplete
                    sx={{ width: '30%' }}
                    size="small"
                    disableClearable
                    options={allCoupons}
                    getOptionLabel={(option: any) => option?.code || option?.name || ''}
                    value={selectedCoupon}
                    onChange={(_, newValue) => setSelectedCoupon(newValue)}
                    renderInput={(params) => <TextField {...params} label={t('DISCOUNT_COUPON')} />}
                  />
                  <Button
                    variant="contained"
                    color="success"
                    onClick={handleApplyCoupon}
                    disabled={!selectedCoupon}
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    {t('APPLY')}
                  </Button>
                </Stack>
              )}
            </Box>
          )}
        </>
      }
      action={
        <Button variant="contained" color="success" onClick={onConfirmHandler} disabled={isLoading}>
          {isSuperAdmin ? t('ADD') : t('PAY')}
        </Button>
      }
    />
  );
};
