import type { Theme, SxProps } from '@mui/material/styles';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import {
  Table,
  Dialog,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  DialogTitle,
  DialogActions,
  DialogContent,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { formatPrice } from 'src/pages/setting/components/billing/utils/format-price';
import {
  useEstimateMutation,
  useGetCompareSubscriptionChangeMutation,
} from 'src/pages/setting/components/billing/slice/billingApi';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export type LimitChange = {
  key: string;
  label: string;
  currentValue: number | string | string[];
  newValue: number | string | string[];
  operation: 'replace' | 'add' | 'remove';
};

export type PermissionChange = {
  code: string;
  label: string;
  currentlyAssigned: boolean;
  willBeAssigned: boolean;
};

export type ComparisonData = {
  limitChanges: LimitChange[];
  permissionChanges: PermissionChange[];
};

export type PlanComparisonProps = {
  planId?: string;
  currentPlanId?: string;
  sx?: SxProps<Theme>;
  onConfirm?: (changes: ComparisonData) => void;
  onCancel?: () => void;
  showActions?: boolean;
  currentPlan: any;
  plan: any;
  open: boolean;
  onClose: () => void;
  isTenant?: boolean;
};

// ----------------------------------------------------------------------

export function PlanComparison({
  planId,
  currentPlanId,
  sx,
  onConfirm,
  onCancel,
  showActions = true,
  plan,
  currentPlan,
  open,
  onClose,
  isTenant = false,
}: PlanComparisonProps) {
  const { t } = useTranslate('translation');
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  const [comparisonData, setComparisonData] = useState<ComparisonData | null>(null);
  const [estimateItem, setEstimateItem] = useState<any>(null);

  const [getComparison, { isLoading, error }] = useGetCompareSubscriptionChangeMutation();
  const [estimate, { isLoading: isEstimateLoading }] = useEstimateMutation();

  const getPlanLabel = (name: string) => {
    if (name.toLowerCase().includes('startup')) return t('STARTUP_PLAN');
    if (name.toLowerCase().includes('enterprise')) return t('ENTERPRISE_PLAN');
    if (name.toLowerCase().includes('pro')) return t('PRO_PLAN');
    return name; // fallback: original name if no match
  };

  const runCheckout = async (updatedList: any[]) => {
    const payload = {
      items: updatedList.map((addon: any) => ({
        id: addon?.id || '',
        quantity: addon?.quantity || 1,
        item_type: addon?.item_type || '',
        ...(addon?.couponId && addon?.couponId !== 'none' && { couponId: addon?.couponId || '' }),
      })),
    };

    try {
      const response = await estimate(payload);
      setEstimateItem(response?.data?.data?.estimate);
    } catch (err) {
      console.error('Checkout API error:', err);
    }
  };

  const fetchComparison = async () => {
    if (!planId || !currentPlanId) return;

    try {
      const response = await getComparison({ planId }).unwrap();

      if (response.success && response.data) {
        const updated = { ...response.data };

        // 🟢 Add price & billing period comparison
        if (currentPlan && plan) {
          updated.limitChanges = [
            {
              key: 'billingPeriod',
              label: 'Billing Period',
              currentValue: currentPlan.period_unit,
              newValue: plan.period_unit,
              operation: 'replace',
            },
            ...response.data.limitChanges, // keep API-provided limit changes
          ];
        }

        setComparisonData(updated);
      }
    } catch (err) {
      console.error('Failed to fetch plan comparison:', err);
    }
  };

  useEffect(() => {
    fetchComparison();
    runCheckout([plan]);
  }, [planId, currentPlanId]);

  const getChangeIcon = (operation: string) => {
    switch (operation) {
      case 'add':
        return 'solar:add-circle-bold';
      case 'remove':
        return 'solar:minus-circle-bold';
      case 'replace':
        return 'solar:refresh-circle-bold';
      default:
        return 'solar:info-circle-bold';
    }
  };

  const formatValue = (value: any) => {
    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'boolean') return value ? 'Enabled' : 'Disabled';
    return String(value);
  };

  const formatLabel = (label: string) =>
    label
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\b\w+/g, (word) =>
        word.length <= 2 ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1).toLowerCase()
      )
      .trim();

  // =========================================================================================================================
  const getChangeStatus = (change: any) => {
    const isNumberChange =
      typeof change.currentValue === 'number' && typeof change.newValue === 'number';

    let status: 'upgrade' | 'downgrade' | 'changed' | 'nochange' = 'nochange';

    if (isNumberChange) {
      if (change.newValue > change.currentValue) status = 'upgrade';
      else if (change.newValue < change.currentValue) status = 'downgrade';
    } else if (Array.isArray(change.currentValue) && Array.isArray(change.newValue)) {
      const oldSet = new Set(change.currentValue);
      const newSet = new Set(change.newValue);

      const added = [...newSet].filter((item) => !oldSet.has(item));
      const removed = [...oldSet].filter((item) => !newSet.has(item));

      if (added.length > 0 && removed.length === 0) status = 'upgrade';
      else if (removed.length > 0 && added.length === 0) status = 'downgrade';
      else if (added.length > 0 || removed.length > 0) status = 'changed';
    } else if (change.key === 'billingPeriod') {
      if (change.currentValue !== change.newValue) {
        if (change.currentValue === 'month' && change.newValue === 'year') {
          status = 'upgrade';
        } else if (change.currentValue === 'year' && change.newValue === 'month') {
          status = 'downgrade';
        } else {
          status = 'changed';
        }
      }
    }

    return status;
  };

  // Map status → color
  const getChangeColor = (status: string) => {
    switch (status) {
      case 'upgrade':
        return 'success'; // green
      case 'downgrade':
        return 'error'; // red
      case 'changed':
        return 'warning'; // yellow/orange
      default:
        return 'info'; // blue (no change)
    }
  };

  const renderLimitChange = (change: LimitChange) => {
    const status = getChangeStatus(change);
    const color = getChangeColor(status);
    const icon = getChangeIcon(change.operation);

    const isNumberChange =
      typeof change.currentValue === 'number' && typeof change.newValue === 'number';

    let isUpgrade = false;
    let isDowngrade = false;
    let isChanged = false;

    if (isNumberChange) {
      isUpgrade = change.newValue > change.currentValue;
      isDowngrade = change.newValue < change.currentValue;
    } else if (Array.isArray(change.currentValue) && Array.isArray(change.newValue)) {
      const oldSet = new Set(change.currentValue);
      const newSet = new Set(change.newValue);

      const added = [...newSet].filter((item) => !oldSet.has(item));
      const removed = [...oldSet].filter((item) => !newSet.has(item));

      if (added.length > 0 && removed.length === 0) {
        isUpgrade = true;
      } else if (removed.length > 0 && added.length === 0) {
        isDowngrade = true;
      } else if (added.length > 0 || removed.length > 0) {
        isChanged = true;
      }
    } else if (change.key === 'billingPeriod') {
      if (change.currentValue !== change.newValue) {
        isChanged = true;

        // optional: treat yearly as upgrade, monthly as downgrade
        if (change.currentValue === 'month' && change.newValue === 'year') {
          isUpgrade = true;
        } else if (change.currentValue === 'year' && change.newValue === 'month') {
          isDowngrade = true;
        }
      }
    }

    return (
      <Card key={change.key} sx={{ p: 3, border: `1px solid`, borderColor: `${color}.light` }}>
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: `${color}.lighter`,
                color: `${color}.main`,
              }}
            >
              <Iconify icon={icon} width={20} />
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" color="text.primary">
                {t(formatLabel(change.label).replace(/\s+/g, '_').toUpperCase())}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                {isUpgrade && (
                  <Chip
                    label={t('UPGRADE')}
                    size="small"
                    color="success"
                    variant="outlined"
                    icon={<Iconify icon="solar:arrow-up-bold" width={12} />}
                  />
                )}
                {isDowngrade && (
                  <Chip
                    label={t('DOWNGRADE')}
                    size="small"
                    color="warning"
                    variant="outlined"
                    icon={<Iconify icon="solar:arrow-down-bold" width={12} />}
                  />
                )}
                {!isUpgrade && !isDowngrade && isChanged && (
                  <Chip
                    label={t('CHANGED')}
                    size="small"
                    color="info"
                    variant="outlined"
                    icon={<Iconify icon="solar:refresh-bold" width={12} />}
                  />
                )}
                {!isUpgrade && !isDowngrade && !isChanged && (
                  <Chip label={t('NO_CHANGE')} size="small" color="default" variant="outlined" />
                )}
              </Stack>
            </Box>
          </Stack>

          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: isDarkMode ? 'grey.800' : 'grey.50',
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {t('CURRENT')}
                </Typography>
                <Typography variant="h6" color="text.primary">
                  {formatValue(change.currentValue)}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: `${color}.lighter`,
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {t('NEW')}
                </Typography>
                <Typography variant="h6" color={`${color}.main`}>
                  {formatValue(change.newValue)}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Stack>
      </Card>
    );
  };

  // =========================================================================================================================

  const renderPermissionChange = (change: PermissionChange) => {
    const isGaining = !change.currentlyAssigned && change.willBeAssigned;
    const isLosing = change.currentlyAssigned && !change.willBeAssigned;

    let color: 'success' | 'error' | 'info' = 'info';
    let icon = 'solar:info-circle-bold';
    let statusText = t('NO_CHANGE');

    if (isGaining) {
      color = 'success';
      icon = 'solar:check-circle-bold';
      statusText = t('NEW_FEATURE');
    } else if (isLosing) {
      color = 'error';
      icon = 'solar:close-circle-bold';
      statusText = t('FEATURE_REMOVED');
    }

    return (
      <Card key={change.code} sx={{ p: 2.5, border: `1px solid`, borderColor: `${color}.light` }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: `${color}.lighter`,
              color: `${color}.main`,
            }}
          >
            <Iconify icon={icon} width={18} />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle2" color="text.primary">
                {t(change?.label?.replace(/\s+/g, '_').toUpperCase())}
              </Typography>
              <Chip
                label={statusText}
                size="small"
                color={color}
                variant="outlined"
                sx={{ fontSize: '0.75rem', height: 20 }}
              />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {change.currentlyAssigned ? t('CURRENTLY_AVAILABLE') : t('NOT_AVAILABLE')} →{' '}
              {change.willBeAssigned ? t('WILL_BE_AVAILABLE') : t('WILL_NOT_BE_AVAILABLE')}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                {t('CURRENT')}
              </Typography>
              <Box
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  bgcolor: change.currentlyAssigned
                    ? theme.palette.success.lighter
                    : theme.palette.error.lighter,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mt: 0.5,
                  color: change.currentlyAssigned ? 'success.main' : 'error.main',
                }}
              >
                <Iconify
                  icon={change.currentlyAssigned ? 'mdi:check-circle' : 'mdi:close-circle'}
                  width={12}
                  color={change.currentlyAssigned ? 'success.main' : 'error.main'}
                />
              </Box>
            </Box>
            <Iconify icon="solar:arrow-right-bold" width={16} color="grey.400" />
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                {t('NEW')}
              </Typography>
              <Box
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  bgcolor: change.willBeAssigned
                    ? theme.palette.success.lighter
                    : theme.palette.error.lighter,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mt: 0.5,
                  color: change.willBeAssigned ? 'success.main' : 'error.main',
                }}
              >
                <Iconify
                  icon={change.willBeAssigned ? 'mdi:check-circle' : 'mdi:close-circle'}
                  width={12}
                  color={change.willBeAssigned ? 'success.main' : 'error.main'}
                />
              </Box>
            </Box>
          </Stack>
        </Stack>
      </Card>
    );
  };
  // ======================================================================================================================
  const classifyChange = (change: any) => {
    const result = {
      isUpgrade: false,
      isDowngrade: false,
      isChanged: false,
    };

    // 🔹 Case 1: Permissions (boolean assign/unassign)
    if ('currentlyAssigned' in change && 'willBeAssigned' in change) {
      if (change.currentlyAssigned !== change.willBeAssigned) {
        result.isChanged = true;
        if (!change.currentlyAssigned && change.willBeAssigned) {
          result.isUpgrade = true; // permission added
        } else if (change.currentlyAssigned && !change.willBeAssigned) {
          result.isDowngrade = true; // permission removed
        }
      }
      return result;
    }

    // 🔹 Case 2: Numeric values
    const isNumberChange =
      typeof change.currentValue === 'number' && typeof change.newValue === 'number';

    if (isNumberChange) {
      result.isUpgrade = change.newValue > change.currentValue;
      result.isDowngrade = change.newValue < change.currentValue;
      result.isChanged = result.isUpgrade || result.isDowngrade;
    }
    // 🔹 Case 3: Array values
    else if (Array.isArray(change.currentValue) && Array.isArray(change.newValue)) {
      const oldSet = new Set(change.currentValue);
      const newSet = new Set(change.newValue);

      const added = [...newSet].filter((item) => !oldSet.has(item));
      const removed = [...oldSet].filter((item) => !newSet.has(item));

      if (added.length > 0 && removed.length === 0) {
        result.isUpgrade = true;
      } else if (removed.length > 0 && added.length === 0) {
        result.isDowngrade = true;
      } else if (added.length > 0 || removed.length > 0) {
        result.isChanged = true;
      }
    }
    // 🔹 Case 4: Billing period
    else if (change.key === 'billingPeriod') {
      if (change.currentValue !== change.newValue) {
        result.isChanged = true;
        if (change.currentValue === 'month' && change.newValue === 'year') {
          result.isUpgrade = true; // yearly as upgrade
        } else if (change.currentValue === 'year' && change.newValue === 'month') {
          result.isDowngrade = true; // monthly as downgrade
        }
      }
    }
    // 🔹 Case 5: Fallback (string/boolean/etc.)
    else {
      result.isChanged = change.currentValue !== change.newValue;
    }

    return result;
  };

  const renderSummary = () => {
    if (!comparisonData) return null;

    const allChanges = [
      ...(Array.isArray(comparisonData.limitChanges) ? comparisonData.limitChanges : []),
      ...(Array.isArray(comparisonData.permissionChanges) ? comparisonData.permissionChanges : []),
    ];

    let upgrades = 0;
    let downgrades = 0;
    let otherChanges = 0;

    allChanges.forEach((change) => {
      const { isUpgrade, isDowngrade, isChanged } = classifyChange(change);

      if (isUpgrade) upgrades++;
      else if (isDowngrade) downgrades++;
      else if (isChanged) otherChanges++;
    });

    const totalChanges = upgrades + downgrades + otherChanges;

    return (
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="subtitle2" gutterBottom>
          {t('PLAN_CHANGE_SUMMARY')}
        </Typography>
        <Typography variant="body2">
          {t('PLAN_CHANGE_DETAILS', {
            total: totalChanges,
            upgrades,
            downgrades,
            noChanges: allChanges.length - totalChanges,
          })}
        </Typography>
      </Alert>
    );
  };

  const hasChanges =
    comparisonData &&
    (comparisonData?.limitChanges?.length > 0 || comparisonData?.permissionChanges?.length > 0);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      {/* ---------------- Loading State ---------------- */}
      {isLoading || isEstimateLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8, ...sx }}>
          <Stack spacing={2} alignItems="center">
            <CircularProgress size={48} />
            <Typography variant="body1" color="text.secondary">
              {t('PLAN_COMPARISON_LOADING')}
            </Typography>
          </Stack>
        </Box>
      ) : error ? (
        // ---------------- Error State ----------------
        <Card sx={{ p: 3, textAlign: 'center', ...sx }}>
          <Stack spacing={3} alignItems="center">
            <Iconify icon="solar:danger-triangle-bold" width={64} color="error.main" />
            <Box>
              <Typography variant="h6" color="error.main" gutterBottom>
                {t('PLAN_COMPARISON_FAILED')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('PLAN_COMPARISON_RETRY_DESC')}
              </Typography>
            </Box>
            <Button
              variant="contained"
              onClick={fetchComparison}
              startIcon={<Iconify icon="solar:refresh-bold" />}
            >
              {t('RETRY')}
            </Button>
          </Stack>
        </Card>
      ) : !comparisonData ? (
        // ---------------- No Data ----------------
        <Card sx={{ p: 3, textAlign: 'center', ...sx }}>
          <Typography variant="body1" color="text.secondary">
            {t('NO_PLAN_COMPARISON_DATA')}
          </Typography>
        </Card>
      ) : (
        // ---------------- Main Content ----------------
        <>
          <DialogTitle>
            <Typography fontWeight="bold" component="span">
              {t('CONFIRM_PLAN')}
            </Typography>
          </DialogTitle>

          <DialogContent sx={{ py: 2 }}>
            <Box sx={sx}>
              {/* Pricing Preview */}
              <Box sx={{ my: 1 }}>
                <Typography variant="h5" color="text.primary" gutterBottom>
                  {t('PRICING_PREVIEW')}
                </Typography>
              </Box>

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
                  <Table>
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
                              {getPlanLabel(plan?.name || item.description)}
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
                              : '0'}{' '}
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

                      {/* Summary */}
                      {/* <TableRow>
                        <TableCell rowSpan={3} />
                        <TableCell colSpan={3} align="right">
                          {t('SUBTOTAL')}
                        </TableCell>
                        <TableCell align="right">{formatPrice(estimateItem.sub_total)}</TableCell>
                      </TableRow> */}
                      <TableRow>
                        <TableCell rowSpan={3} />

                        <TableCell colSpan={3} align="right">
                          {t('DISCOUNT')}
                        </TableCell>
                        <TableCell align="right">
                          {formatPrice(
                            estimateItem.line_items.reduce(
                              (acc: number, item: any) => acc + item.discount_amount,
                              0
                            )
                          )}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell colSpan={3} align="right">
                          <Typography fontWeight="bold">{t('TOTAL')}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body1">{formatPrice(estimateItem.total)}</Typography>
                        </TableCell>
                      </TableRow>
                      {estimateItem?.credits_applied > 0 && (
                        <TableRow>
                          <TableCell colSpan={3} align="right">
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
                        <TableCell colSpan={estimateItem?.credits_applied ? 4 : 3} align="right">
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
                </Box>
              )}

              {/* Plan Change Preview */}
              <Stack spacing={3}>
                <Box>
                  <Typography variant="h5" color="text.primary" gutterBottom>
                    {t('PLAN_CHANGE_PREVIEW_TITLE')}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {t('PLAN_CHANGE_PREVIEW_DESC')}
                  </Typography>
                </Box>

                {renderSummary()}

                {!hasChanges && (
                  <Alert severity="info">
                    <Typography variant="body2">{t('NO_PLAN_CHANGES_DETECTED')}</Typography>
                  </Alert>
                )}

                {comparisonData.limitChanges.length > 0 && (
                  <Box>
                    <Typography variant="h6" color="text.primary" gutterBottom>
                      {t('RESOURCE_LIMIT_CHANGES')}
                    </Typography>
                    <Grid container spacing={2}>
                      {comparisonData.limitChanges.map((change) => (
                        <Grid item xs={12} md={6} key={change.key}>
                          {renderLimitChange(change)}
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                )}

                {comparisonData.permissionChanges.length > 0 && (
                  <Box>
                    <Typography variant="h6" color="text.primary" gutterBottom>
                      {t('FEATURE_PERMISSION_CHANGES')}
                    </Typography>
                    <Stack spacing={2}>
                      {comparisonData.permissionChanges.map((change) =>
                        renderPermissionChange(change)
                      )}
                    </Stack>
                  </Box>
                )}

                {showActions && (
                  <>
                    <Divider />
                    <Stack direction="row" spacing={2} justifyContent="flex-end">
                      <Button
                        variant="outlined"
                        onClick={onCancel}
                        startIcon={<Iconify icon="solar:close-circle-bold" />}
                      >
                        {t('CANCEL')}
                      </Button>
                      <Button
                        variant="contained"
                        onClick={() => onConfirm?.(comparisonData)}
                        startIcon={<Iconify icon="solar:check-circle-bold" />}
                        disabled={!hasChanges}
                      >
                        {t('CONFIRM_CHANGES')}
                      </Button>
                    </Stack>
                  </>
                )}
              </Stack>
            </Box>
          </DialogContent>

          {/* Dialog Actions */}
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onClose} variant="outlined" color="inherit" size="medium">
              {t('CANCEL')}
            </Button>
            <Button
              onClick={() => onConfirm?.(estimateItem)}
              variant="contained"
              size="medium"
              color="success"
              sx={{ boxShadow: 'none' }}
            >
              {isTenant ? t('ADD') : t('PAY')}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
