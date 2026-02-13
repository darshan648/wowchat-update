import type { IInvoice } from 'src/types/invoice';

import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import TableRow from '@mui/material/TableRow';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { fDate } from 'src/utils/format-time';

import { CONFIG } from 'src/global-config';

import { Label } from 'src/components/label';

import { InvoiceToolbar } from './toolbar';
import { formatPrice } from '../../../utils/format-price';

// ----------------------------------------------------------------------

type Props = {
  invoice?: IInvoice | null;
};

export function InvoiceDetails({ invoice }: any) {
  const [currentStatus, setCurrentStatus] = useState(invoice?.status);
  const currentTheme = useTheme();
  const { mode } = currentTheme.palette;
  const companyLogo = mode === 'light' ? 'company_logo_light' : 'company_logo_dark';

  const currency = invoice?.currency_code || 'SAR';
  const exchangeRate = invoice?.exchange_rate || 1;
  const seller = invoice?.site_details_at_creation?.organization_address || {};

  const handleChangeStatus = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentStatus(event.target.value);
  }, []);

  // Format amount function to match PDF

  // Calculate totals for all line items
  const calculateTotals = () => {
    if (!invoice?.line_items?.length)
      return { subtotal: 0, discount: 0, taxAmount: 0, totalAmount: 0 };

    let subtotal = 0;
    let discount = 0;
    let taxAmount = 0;

    invoice.line_items.forEach((item: any) => {
      const itemSubtotal = item.unit_amount * item.quantity;
      subtotal += itemSubtotal;
      discount += item.discount_amount || 0;
      taxAmount += item.tax_amount || 0;
    });

    const totalAmount = subtotal - discount + taxAmount;

    return { subtotal, discount, taxAmount, totalAmount };
  };

  const { subtotal, discount, taxAmount, totalAmount } = calculateTotals();

  const statusColorMap: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
    paid: 'success',
    posted: 'warning', // Payment not yet collected, within due period
    payment_due: 'error', // Retry attempts ongoing
    not_paid: 'error', // All attempts failed
    voided: 'default', // Voided invoice
    pending: 'warning', // Still in progress
  };

  return (
    <>
      <InvoiceToolbar invoice={invoice} currentStatus={invoice?.status || ''} />

      <Card
        sx={{
          pt: 4,
          px: 4,
          pb: 4,
          width: '100%',
          mx: 'auto',
          backgroundColor: 'background.paper',
        }}
      >
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
            فاتورة/Bill
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.secondary' }}>
            رقم الفاتورة/Bill Number: {invoice?.id}
          </Typography>
        </Box>

        <Grid container spacing={4} justifyContent="space-between" alignItems="end">
          {/* Left Column - Seller Info */}
          <Grid item xs={12} md={6}>
            <Box
              component="img"
              alt="Company Logo"
              src={`${CONFIG.assetsDir}/assets/images/logo/${companyLogo}.png`}
              sx={{
                width: 120,
                height: 120,
                borderRadius: 1,
                objectFit: 'contain',
                mb: 3,
              }}
            />

            <Stack spacing={1}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 'bold', color: 'primary.main', direction: 'ltr' }}
              >
                البائع / Seller
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                {seller.organization_name || 'Organization Name'}
              </Typography>
              <Typography variant="body2">{seller.line1 || 'Address Line 1'}</Typography>
              <Typography variant="body2">
                {seller.city || 'City'}, {seller.state || 'State'}, {seller.country_code || 'SA'}
              </Typography>
              <Typography variant="body2">ZIP / الرمز البريدي: {seller.zip || '00000'}</Typography>
              <Typography variant="body2">
                Phone / الهاتف: {seller.phone || '+966 111111111'}
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontWeight: 'bold', color: 'primary.main', direction: 'ltr' }}
              >
                VAT No / الرقم الضريبي: {seller.vat_number || ''}
              </Typography>
              {/* <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                CR No / رقم السجل التجاري: {seller.cr_number || ''}
              </Typography> */}
            </Stack>
          </Grid>

          {/* Middle Column - Customer & Dates */}
          <Grid item xs={12} md={6} sx={{ textAlign: 'right' }}>
            <Stack spacing={3}>
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 'bold', color: 'primary.main', mb: 1 }}
                >
                  المشتري / Buyer
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                  {invoice?.billing_address?.company || 'Customer Name'}
                </Typography>
                <Typography variant="body2">{invoice?.billing_address?.company || ''}</Typography>
                <Typography variant="body2">
                  {invoice?.billing_address?.country || 'Country'}
                </Typography>
              </Box>

              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 'bold', color: 'primary.main', mb: 1 }}
                >
                  تاريخ الفاتورة / Bill Date
                </Typography>
                <Typography variant="body2">
                  {fDate(invoice?.date * 1000) || '21 Jul 2025'}
                </Typography>
              </Box>

              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 'bold', color: 'primary.main', mb: 1 }}
                >
                  تاريخ الاستحقاق / Due Date
                </Typography>
                <Typography variant="body2">
                  {fDate(invoice?.due_date * 1000) || '21 Jul 2025'}
                </Typography>
              </Box>

              <Box>
                <Label
                  variant="soft"
                  color={statusColorMap[invoice?.status?.toLowerCase() || 'paid']}
                  sx={{ alignSelf: 'flex-start', px: 2, py: 0.5 }}
                >
                  {invoice?.status?.replace(/_/g, ' ') || 'PAID'}
                </Label>
              </Box>
            </Stack>
          </Grid>

          {/* Right Column - QR Code */}
          {/* <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
              <Box sx={{ textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 120,
                    height: 120,
                    border: '2px solid #000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#fff',
                    mb: 1,
                  }}
                >
                  <svg width="100" height="100" viewBox="0 0 100 100">
                    <rect x="5" y="5" width="15" height="15" fill="#000" />
                    <rect x="7" y="7" width="11" height="11" fill="#fff" />
                    <rect x="9" y="9" width="7" height="7" fill="#000" />

                    <rect x="80" y="5" width="15" height="15" fill="#000" />
                    <rect x="82" y="7" width="11" height="11" fill="#fff" />
                    <rect x="84" y="9" width="7" height="7" fill="#000" />

                    <rect x="5" y="80" width="15" height="15" fill="#000" />
                    <rect x="7" y="82" width="11" height="11" fill="#fff" />
                    <rect x="9" y="84" width="7" height="7" fill="#000" />

                    <rect x="30" y="30" width="40" height="40" fill="#000" />
                    <rect x="32" y="32" width="36" height="36" fill="#fff" />
                    <rect x="40" y="40" width="20" height="20" fill="#000" />
                    <rect x="45" y="45" width="10" height="10" fill="#fff" />
                  </svg>
                </Box>
                <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                  ZATCA QR Code
                </Typography>
                <br />
                <Typography variant="caption">رمز الاستجابة السريعة</Typography>
              </Box>
            </Box>
          </Grid> */}
        </Grid>

        <Divider sx={{ my: 4 }} />

        <Typography sx={{ fontSize: 12, fontWeight: 'bold', marginBottom: 2, direction: 'ltr' }}>
          البند / Items
        </Typography>
        {/* Items Table */}
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 'bold', width: '5%' }}>#</TableCell>
              <TableCell sx={{ fontWeight: 'bold', width: '30%' }}>البند / Description</TableCell>
              <TableCell sx={{ fontWeight: 'bold', width: '10%', textAlign: 'center' }}>
                الكمية / Qty
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', width: '15%', textAlign: 'right' }}>
                سعر الوحدة / Unit Price
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', width: '10%', textAlign: 'right' }}>
                الخصم / Discount
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', width: '15%', textAlign: 'right' }}>
                الضريبة / VAT
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', width: '15%', textAlign: 'right' }}>
                الإجمالي / Total
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {invoice?.line_items?.map((row: any, index: number) => {
              const itemTotal = row.unit_amount * row.quantity;
              const itemDiscount = row.discount_amount || 0;
              const itemTax = row.tax_amount || 0;
              const itemFinalTotal = itemTotal - itemDiscount + itemTax;

              return (
                <TableRow key={index}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                      {row.title || row.description || 'Service Item'}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {row.description || 'وصف البند'}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ textAlign: 'center' }}>{row.quantity || 0}</TableCell>
                  <TableCell sx={{ textAlign: 'right' }}>
                    {formatPrice(row.unit_amount) || 0}
                  </TableCell>
                  <TableCell sx={{ textAlign: 'right' }}>{formatPrice(itemDiscount)}</TableCell>
                  <TableCell sx={{ textAlign: 'right' }}>
                    <Typography variant="body2">{itemTax}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      (0% VAT)
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ textAlign: 'right', fontWeight: 'bold' }}>
                    {formatPrice(itemFinalTotal)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        <Divider sx={{ my: 3 }} />

        {/* Totals Section */}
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

        {/* Currency Note */}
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

        {/* Footer Section */}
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

            {/* <Box sx={{ p: 2, backgroundColor: 'background.paper', borderRadius: 1 }}>
              <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block', mb: 1 }}>
                ZATCA Compliance / الامتثال لهيئة الزكاة والضريبة والجمارك:
              </Typography>
              <Typography variant="caption">
                This invoice is issued in compliance with ZATCA e-invoicing regulations.
              </Typography>
              <br />
              <Typography variant="caption">
                هذه الفاتورة صادرة وفقاً لأنظمة الفوترة الإلكترونية لهيئة الزكاة والضريبة والجمارك.
              </Typography>
            </Box> */}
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
      </Card>
    </>
  );
}
