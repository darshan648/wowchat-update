import type { Theme, SxProps } from '@mui/material/styles';

import Box from '@mui/material/Box';

import { getCurrencySymbol } from 'src/components/pricing/view';

// ----------------------------------------------------------------------

export function InvoiceTotalSummary({
  sx,
  taxes,
  shipping,
  subtotal,
  discount,
  totalAmount,
  currency,
  ...other
}: any) {
  const rowStyles: SxProps<Theme> = {
    display: 'flex',
    alignItems: 'center',
  };

  const labelStyles: SxProps<Theme> = {
    color: 'text.secondary',
    minWidth: 120,
  };

  const valueStyles: SxProps<Theme> = {
    width: 160,
    textAlign: 'right',
    fontWeight: 'fontWeightSemiBold',
  };

  return (
    <Box
      sx={[
        {
          mt: 3,
          gap: 2,
          display: 'flex',
          textAlign: 'right',
          typography: 'body2',
          alignItems: 'flex-end',
          flexDirection: 'column',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Box sx={rowStyles}>
        <Box component="span" sx={labelStyles}>
          Subtotal / المجموع
        </Box>
        <Box component="span" sx={valueStyles}>
          {subtotal != null ? `${getCurrencySymbol(currency)} ${subtotal}` : '-'}
        </Box>
      </Box>

      <Box sx={rowStyles}>
        <Box component="span" sx={labelStyles}>
          Discount / الخصم
        </Box>
        <Box component="span" sx={[valueStyles, discount != null && { color: 'error.main' }]}>
          {discount != null ? `${getCurrencySymbol(currency)} ${discount}` : '-'}
        </Box>
      </Box>

      <Box sx={rowStyles}>
        <Box component="span" sx={labelStyles}>
          Taxes / الضريبة
        </Box>
        <Box component="span" sx={valueStyles}>
          {taxes != null ? `${getCurrencySymbol(currency)} ${taxes}` : '-'}
        </Box>
      </Box>

      <Box sx={[rowStyles, { typography: 'subtitle1', fontWeight: 'bold' }]}>
        <Box component="span">Total / الإجمالي</Box>
        <Box component="span" sx={valueStyles}>
          {totalAmount != null ? `${getCurrencySymbol(currency)} ${totalAmount}` : '-'}
        </Box>
      </Box>
    </Box>
  );
}
