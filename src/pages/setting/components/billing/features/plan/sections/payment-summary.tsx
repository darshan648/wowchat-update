import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import {
  Table,
  Tooltip,
  TableRow,
  TableHead,
  TableCell,
  TableBody,
  IconButton,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { formatPrice } from '../../../utils/format-price';

// ----------------------------------------------------------------------

export function PaymentSummary({
  sx,
  addOnList,
  currency,
  handleRemoveAddon,
  hanldeBuyMutaion,
  ...other
}: any) {
  const { t } = useTranslate('translation');

  const [priceDelta, setPriceDelta] = useState<number | null>(null);
  const [animate, setAnimate] = useState(false);
  const prevTotalRef = useRef(0);

  function calculateTotalAddonPrice(list: any) {
    if (list.length === 0) return 0;
    return list.reduce((total: any, item: any) => total + item.price * item.quantity, 0);
  }

  const totalAddonPrice = calculateTotalAddonPrice(addOnList);

  useEffect(() => {
    const prevTotal = prevTotalRef.current;
    const delta = totalAddonPrice - prevTotal;

    if (delta !== 0) {
      setPriceDelta(delta);
      setAnimate(true);
      prevTotalRef.current = totalAddonPrice;

      const timeout = setTimeout(() => {
        setAnimate(false);
      }, 300);

      return () => clearTimeout(timeout);
    }

    return undefined;
  }, [totalAddonPrice]);

  return (
    <Box
      sx={[
        {
          p: 5,
          borderRadius: 2,
          bgcolor: 'background.neutral',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Typography variant="h6" sx={{ mb: 2 }}>
        {t('SUMMARY_TITLE')}
      </Typography>

      <Divider sx={{ borderStyle: 'dashed' }} />

      <Stack spacing={2.5}>
        {/* Add-ons Table */}
        <Box>
          <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>
            {t('VIEW_ADDONS')}
          </Typography>

          {addOnList.length === 0 ? (
            <Typography
              variant="body2"
              sx={{ textAlign: 'center', color: 'text.secondary', py: 1 }}
            >
              {t('ADDONS_EMPTY')}
            </Typography>
          ) : (
            <Box
              sx={{
                overflow: 'auto',
              }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'background.neutral' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>{t('ADDONS_HEADER')}</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>{t('ADDONS_QTY')}</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>{t('ADDONS_TOTAL')}</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>

                <TableBody>
                  {addOnList.map((row: any, index: number) => (
                    <TableRow
                      key={index}
                      sx={{ borderBottom: '1px dashed', borderColor: 'divider' }}
                    >
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {`#${index + 1} ${row.AddonType}`}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'flex', alignItems: 'center' }}
                        >
                          {row.label}
                          <Iconify icon="lucide-saudi-riyal" width={16} sx={{ mx: 0.5 }} />
                          {formatPrice(row.price)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">{row.quantity}</Typography>
                      </TableCell>

                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Iconify icon="lucide-saudi-riyal" width={16} sx={{ mx: 0.5 }} />
                          <Typography variant="body2" fontWeight="medium">
                            {formatPrice(row.price * row.quantity)}
                          </Typography>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <IconButton size="small" onClick={() => handleRemoveAddon(index)}>
                          <Iconify icon="eva:close-fill" width={20} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        {/* Total Billed Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="subtitle1">{t('TOTAL_BILLED')}</Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, position: 'relative' }}>
            <Iconify icon="lucide-saudi-riyal" />
            <Typography variant="h4">{formatPrice(totalAddonPrice)}</Typography>

            {animate && priceDelta !== 0 && (
              <Typography
                variant="subtitle2"
                sx={{
                  position: 'absolute',
                  top: -20,
                  right: -30,
                  color: priceDelta && priceDelta > 0 ? 'success.main' : 'error.main',
                  opacity: 1,
                  animation: 'fadeMove 1s ease-out forwards',
                }}
              >
                {priceDelta && priceDelta > 0
                  ? `+${formatPrice(priceDelta)}`
                  : `${formatPrice(priceDelta)}`}
              </Typography>
            )}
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
            sx={{ mt: 3, mb: 3 }}
            onClick={() => {
              hanldeBuyMutaion();
              setPriceDelta(null);
            }}
          >
            {t('BUTTON_BUY')}
          </Button>
        </span>
      </Tooltip>

      {/* Payment Note */}
      <Stack alignItems="center" spacing={1}>
        <Typography variant="caption" sx={{ color: 'text.disabled', textAlign: 'center' }}>
          {t('PAYMENT_NOTE')}
        </Typography>
      </Stack>

      {/* Keyframe animation for price delta */}
      <style>{`
        @keyframes fadeMove {
          0% {
            opacity: 1;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(-10px);
          }
        }
      `}</style>
    </Box>
  );
}
