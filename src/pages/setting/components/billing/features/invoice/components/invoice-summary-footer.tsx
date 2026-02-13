import { Box, Stack, Divider, Typography, Grid } from '@mui/material';

import { formatPrice } from '../../../utils/format-price';

type Props = {
  subtotal: number;
  discount: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  exchangeRate: number;
};

export function InvoiceSummaryFooter({
  subtotal,
  discount,
  taxAmount,
  totalAmount,
  currency,
  exchangeRate,
}: Props) {
  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 4 }}>
        <Box sx={{ minWidth: 300 }}>
          <Stack spacing={1}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2">المجموع الفرعي / Subtotal</Typography>
              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                {formatPrice(subtotal)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2">الخصم / Discount</Typography>
              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                {`-   ${formatPrice(discount)}`}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2">المبلغ الخاضع للضريبة / Taxable Amount</Typography>
              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                {formatPrice(subtotal - discount)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2">ضريبة القيمة المضافة (0%) / VAT (0%)</Typography>
              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                {formatPrice(taxAmount)}
              </Typography>
            </Box>
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'success.main', mr: 1 }}>
                الإجمالي شامل الضريبة / Total Including VAT
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                {formatPrice(totalAmount)}
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Box>

      {currency !== 'SAR' ? (
        <Typography variant="caption" sx={{ display: 'block', textAlign: 'left', mb: 4 }}>
          * This invoice was issued in {currency}. Exchange rate applied: 1 {currency} ={' '}
          {exchangeRate} SAR
          <br />* تم إصدار هذه الفاتورة بعملة {currency}. سعر الصرف المطبق: 1 {currency} ={' '}
          {exchangeRate} ريال سعودي
        </Typography>
      ) : (
        <Typography variant="caption" sx={{ display: 'block', textAlign: 'left', mb: 4 }}>
          جميع المبالغ بالريال السعودي / All amounts in Saudi Riyal
        </Typography>
      )}

      <Divider sx={{ my: 4 }} />

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 2, direction: 'ltr' }}>
            ملاحظات / Notes:
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Thank you! Should you require VAT adjustments or additional notes, kindly let us know.
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, direction: 'ltr' }}>
            شكراً لكم! إذا كنتم بحاجة إلى تعديلات على ضريبة القيمة المضافة أو ملاحظات إضافية، يرجى
            إبلاغنا.
          </Typography>
        </Grid>

        <Grid item xs={12} md={4}>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 2 }}>
            طرق الدفع / Payment Methods
          </Typography>
          <Stack spacing={1}>
            <Typography variant="body2">Bank Transfer / تحويل بنكي</Typography>
            <Typography variant="body2">Credit Card / بطاقة ائتمان</Typography>
            <Typography variant="body2">Cash / نقداً</Typography>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
