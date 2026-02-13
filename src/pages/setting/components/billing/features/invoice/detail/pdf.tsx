import type { IInvoice } from 'src/types/invoice';

import { useMemo } from 'react';
import {
  Page,
  Text,
  View,
  Font,
  Image,
  Document,
  StyleSheet,
  PDFDownloadLink,
} from '@react-pdf/renderer';

import { Button } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import { useTheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';

import { fDate } from 'src/utils/format-time';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { formatPrice } from '../../../utils/format-price';

// ----------------------------------------------------------------------

type InvoicePDFProps = {
  invoice?: IInvoice;
  currentStatus: string;
};

export function InvoicePDFDownload({ invoice, currentStatus }: InvoicePDFProps) {
  const { t } = useTranslate('translation');

  const renderButton = (loading: boolean) => (
    <Tooltip title="Download">
      <IconButton>
        {loading ? (
          <CircularProgress size={24} color="inherit" />
        ) : (
          <Iconify icon="eva:cloud-download-fill" />
        )}
      </IconButton>
    </Tooltip>
  );

  return (
    <PDFDownloadLink
      document={<InvoicePdfDocument invoice={invoice} currentStatus={currentStatus} />}
      fileName={`${invoice?.id}.pdf`}
    >
      {({ loading }) =>
        loading ? (
          <Button
            variant="outlined"
            color="primary"
            startIcon={<CircularProgress size={16} />}
            disabled
            sx={{ textTransform: 'none' }}
          >
            {t('PREPARING_PDF')}
          </Button>
        ) : (
          <Button
            variant="contained"
            startIcon={<Iconify icon="mdi:download" width={20} />}
            sx={{ textTransform: 'none' }}
          >
            {t('DOWNLOAD_PDF')}
          </Button>
        )
      }
    </PDFDownloadLink>
  );
}

Font.register({
  family: 'Cairo',
  fonts: [
    {
      src: '/fonts/Cairo-Regular.ttf',
    },
    {
      src: '/fonts/Cairo-Bold.ttf',
      fontWeight: 'bold',
    },
  ],
});

const useStyles = () =>
  useMemo(
    () =>
      StyleSheet.create({
        page: {
          fontSize: 10,
          lineHeight: 1.6,
          fontFamily: 'Cairo',
          backgroundColor: '#FFFFFF',
          padding: '30px 40px',
        },
        // Header styles
        headerTitle: {
          fontSize: 20,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 15,
          color: '#1a1a1a',
        },
        headerSubtitle: {
          fontSize: 12,
          textAlign: 'center',
          marginBottom: 30,
          color: '#666666',
        },
        // Layout containers
        row: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 20,
          alignItems: 'flex-end',
        },
        leftColumn: {
          width: '48%',
        },
        rightColumn: {
          width: '48%',
          alignItems: 'flex-end',
          textAlign: 'right',
        },
        // Logo and company info
        logo: {
          width: 120,
          height: 120,
          marginBottom: 20,
          objectFit: 'contain',
        },
        sectionTitle: {
          fontSize: 11,
          fontWeight: 'bold',
          color: '#2e7d32',
          marginBottom: 8,
        },
        companyName: {
          fontSize: 9,
          fontWeight: 'bold',
          marginBottom: 4,
          color: '#1a1a1a',
        },
        text: {
          fontSize: 9,
          marginBottom: 3,
          color: '#4a4a4a',
        },
        vatText: {
          fontSize: 9,
          fontWeight: 'bold',
          color: '#2e7d32',
          marginBottom: 3,
        },
        statusLabel: {
          fontSize: 10,
          fontWeight: 'bold',
          backgroundColor: '#e8f5e8',
          color: '#2e7d32',
          padding: '6px',
          borderRadius: 4,
          textAlign: 'center',
        },
        // Divider
        divider: {
          borderBottomWidth: 1,
          borderBottomColor: '#e0e0e0',
          marginVertical: 25,
        },
        // Table styles
        tableTitle: {
          fontSize: 12,
          fontWeight: 'bold',
          marginBottom: 15,
          color: '#1a1a1a',
        },
        table: {
          marginBottom: 20,
        },
        tableHeader: {
          flexDirection: 'row',
          backgroundColor: '#f5f5f5',
          paddingVertical: 10,
          paddingHorizontal: 8,
          borderBottomWidth: 1,
          borderBottomColor: '#e0e0e0',
        },
        tableRow: {
          flexDirection: 'row',
          paddingVertical: 12,
          paddingHorizontal: 8,
          borderBottomWidth: 1,
          borderBottomColor: '#f0f0f0',
        },
        // Table cells
        cell1: { width: '5%', fontSize: 9 }, // #
        cell2: { width: '30%', fontSize: 9 }, // Description
        cell3: { width: '10%', fontSize: 9, textAlign: 'center' }, // Qty
        cell4: { width: '15%', fontSize: 9, textAlign: 'right' }, // Unit Price
        cell5: { width: '10%', fontSize: 9, textAlign: 'right' }, // Discount
        cell6: { width: '15%', fontSize: 9, textAlign: 'right' }, // VAT
        cell7: { width: '15%', fontSize: 9, textAlign: 'right' }, // Total
        // Table content
        cellTitle: {
          fontSize: 9,
          fontWeight: 'bold',
          marginBottom: 2,
        },
        headerText: {
          fontSize: 9,
          fontWeight: 'bold',
          color: '#1a1a1a',
        },
        vatSubtext: {
          fontSize: 7,
          color: '#666666',
          marginTop: 2,
        },
        // Totals section
        totalsContainer: {
          alignItems: 'flex-end',
          marginTop: 20,
          marginBottom: 25,
        },
        totalsBox: {
          minWidth: 280,
        },
        totalRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingVertical: 6,
          paddingHorizontal: 12,
        },
        totalLabel: {
          fontSize: 9,
          color: '#4a4a4a',
        },
        totalValue: {
          fontSize: 9,
          fontWeight: 'bold',
          color: '#1a1a1a',
        },
        finalTotalRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingVertical: 10,
          paddingHorizontal: 12,
          backgroundColor: '#f8f9fa',
          marginTop: 8,
          borderRadius: 4,
        },
        finalTotalLabel: {
          fontSize: 11,
          fontWeight: 'bold',
          color: '#2e7d32',
        },
        finalTotalValue: {
          fontSize: 11,
          fontWeight: 'bold',
          color: '#2e7d32',
        },
        // Currency note
        currencyNote: {
          fontSize: 8,
          textAlign: 'center',
          color: '#666666',
          marginBottom: 25,
        },
        // Footer
        footerDivider: {
          borderBottomWidth: 1,
          borderBottomColor: '#e0e0e0',
          marginVertical: 25,
        },
        footerContainer: {
          flexDirection: 'row',
          justifyContent: 'space-between',
        },
        footerLeft: {
          width: '65%',
        },
        footerRight: {
          width: '30%',
        },
        footerTitle: {
          fontSize: 10,
          fontWeight: 'bold',
          marginBottom: 10,
          color: '#1a1a1a',
        },
        footerText: {
          fontSize: 9,
          marginBottom: 8,
          color: '#4a4a4a',
          lineHeight: 1.4,
        },
        complianceBox: {
          backgroundColor: '#f8f9fa',
          padding: 12,
          borderRadius: 4,
          marginTop: 15,
        },
        complianceTitle: {
          fontSize: 8,
          fontWeight: 'bold',
          marginBottom: 4,
          color: '#1a1a1a',
        },
        complianceText: {
          fontSize: 8,
          color: '#4a4a4a',
          lineHeight: 1.3,
        },
        paymentMethod: {
          fontSize: 9,
          marginBottom: 4,
          color: '#4a4a4a',
        },
      }),
    []
  );

const INVOICE_STATUS_MAP: Record<string, { label: string; color: string; bgColor: string }> = {
  paid: {
    label: 'Paid',
    color: '#2e7d32',
    bgColor: '#e8f5e9',
  },
  posted: {
    label: 'Posted (Pending Collection)',
    color: '#0277bd',
    bgColor: '#e1f5fe',
  },
  payment_due: {
    label: 'Payment Due',
    color: '#c62828',
    bgColor: '#ffebee',
  },
  not_paid: {
    label: 'Not Paid',
    color: '#c62828',
    bgColor: '#ffebee',
  },
  voided: {
    label: 'Voided',
    color: '#6d4c41',
    bgColor: '#efebe9',
  },
  pending: {
    label: 'Pending',
    color: '#9e9d24',
    bgColor: '#f9fbe7',
  },
};

function InvoicePdfDocument({ invoice, currentStatus }: any) {
  const currentTheme = useTheme();
  const { mode } = currentTheme.palette;
  const companyLogo = mode === 'light' ? 'company_logo_light' : 'company_logo_dark';
  const styles = useStyles();

  const currency = invoice?.currency_code || 'SAR';
  const exchangeRate = invoice?.exchange_rate || 1;
  const seller = invoice?.site_details_at_creation?.organization_address || {};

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

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <Text style={styles.headerTitle}>فاتورة/Bill</Text>
        <Text style={styles.headerSubtitle}>رقم الفاتورة/Bill Number: {invoice?.id}</Text>

        {/* Company Logo and Customer Info Row */}
        <View style={styles.row}>
          {/* Left: Company Info */}
          <View style={styles.leftColumn}>
            <Image
              source={`${CONFIG.assetsDir}/assets/images/logo/${companyLogo}.png`}
              style={styles.logo}
            />

            <Text style={styles.sectionTitle}>البائع / Seller</Text>
            <Text style={styles.companyName}>{seller.organization_name || ''}</Text>
            <Text style={styles.text}>{seller.line1 || ''}</Text>
            <Text style={styles.text}>
              {seller.city || ''}, {seller.state || ''}, {seller.country_code || ''}
            </Text>
            <Text style={styles.text}>ZIP / الرمز البريدي: {seller.zip || ''}</Text>
            <Text style={styles.text}>Phone / الهاتف: {seller.phone || ''}</Text>
            <Text style={styles.vatText}>VAT No / الرقم الضريبي: {seller.vat_number || ''}</Text>
            {/* <Text style={styles.vatText}>CR No / رقم السجل التجاري: {seller.cr_number || ''}</Text> */}
          </View>

          {/* Right: Customer and Dates */}
          <View style={styles.rightColumn}>
            <Text style={styles.sectionTitle}>المشتري / Buyer</Text>
            <Text style={styles.companyName}>{invoice?.billing_address?.company || ''}</Text>
            <Text style={styles.text}>{invoice?.billing_address?.company || ''}</Text>
            <Text style={styles.text}>{invoice?.billing_address?.country || ''}</Text>

            <View>
              <Text style={styles.sectionTitle}>تاريخ الفاتورة / Bill Date</Text>
              <Text style={styles.text}>{fDate(invoice?.date * 1000) || ''}</Text>
            </View>

            <View>
              <Text style={styles.sectionTitle}>تاريخ الاستحقاق / Due Date</Text>
              <Text style={styles.text}>{fDate(invoice?.due_date * 1000) || ''}</Text>
            </View>

            {(() => {
              const statusKey = invoice?.status || 'paid';
              const statusMeta = INVOICE_STATUS_MAP[statusKey] || INVOICE_STATUS_MAP.paid;

              return (
                <Text
                  style={[
                    styles.statusLabel,
                    {
                      backgroundColor: statusMeta.bgColor,
                      color: statusMeta.color,
                    },
                  ]}
                >
                  {statusMeta.label}
                </Text>
              );
            })()}
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Items Table */}
        <Text style={styles.tableTitle}>البند / Items</Text>
        <View style={styles.table}>
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.cell1, styles.headerText]}>#</Text>
            <Text style={[styles.cell2, styles.headerText]}>البند / Description</Text>
            <Text style={[styles.cell3, styles.headerText]}>الكمية / Qty</Text>
            <Text style={[styles.cell4, styles.headerText]}>سعر الوحدة / Unit Price</Text>
            <Text style={[styles.cell5, styles.headerText]}>الخصم / Discount</Text>
            <Text style={[styles.cell6, styles.headerText]}>الضريبة / VAT</Text>
            <Text style={[styles.cell7, styles.headerText]}>الإجمالي / Total</Text>
          </View>

          {/* Table Rows */}
          {invoice?.line_items?.map((row: any, index: number) => {
            const itemTotal = row.unit_amount * row.quantity;
            const itemDiscount = row.discount_amount || 0;
            const itemTax = row.tax_amount || 0;
            const itemFinalTotal = itemTotal - itemDiscount + itemTax;

            return (
              <View key={index} style={styles.tableRow}>
                <Text style={styles.cell1}>{index + 1}</Text>
                <View style={styles.cell2}>
                  <Text style={styles.cellTitle}>
                    {row.title || row.description || 'Service Item'}
                  </Text>
                  <Text style={styles.text}>{row.description || 'وصف البند'}</Text>
                </View>
                <Text style={styles.cell3}>{row.quantity || 1}</Text>
                <Text style={styles.cell4}>{formatPrice(row.unit_amount) || 0}</Text>
                <Text style={styles.cell5}>{formatPrice(itemDiscount)}</Text>
                <View style={styles.cell6}>
                  <Text>{formatPrice(itemTax)}</Text>
                  <Text style={styles.vatSubtext}>(0% VAT)</Text>
                </View>
                <Text style={styles.cell7}>{formatPrice(itemFinalTotal)}</Text>
              </View>
            );
          })}
        </View>

        {/* Totals Section */}
        <View style={styles.totalsContainer}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>المجموع الفرعي / Subtotal</Text>
              <Text style={styles.totalValue}>{formatPrice(subtotal)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>الخصم / Discount</Text>
              <Text style={styles.totalValue}>-{formatPrice(discount)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>المبلغ الخاضع للضريبة / Taxable Amount</Text>
              <Text style={styles.totalValue}>{formatPrice(subtotal - discount)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>ضريبة القيمة المضافة (0%) / VAT (0%)</Text>
              <Text style={styles.totalValue}>{formatPrice(taxAmount)}</Text>
            </View>
            <View style={styles.finalTotalRow}>
              <Text style={styles.finalTotalLabel}>
                الإجمالي شامل الضريبة / Total Including VAT
              </Text>
              <Text style={styles.finalTotalValue}>{formatPrice(totalAmount)}</Text>
            </View>
          </View>
        </View>

        {/* Currency Note */}
        {currency !== 'SAR' ? (
          <Text style={styles.currencyNote}>
            * This invoice was issued in {currency}. Exchange rate applied: 1 {currency} ={' '}
            {exchangeRate} SAR{'\n'}* تم إصدار هذه الفاتورة بعملة {currency}. سعر الصرف المطبق: 1{' '}
            {currency} = {exchangeRate} ريال سعودي
          </Text>
        ) : (
          <Text style={styles.currencyNote}>
            جميع المبالغ بالريال السعودي / All amounts in Saudi Riyal
          </Text>
        )}

        {/* Footer Divider */}
        <View style={styles.footerDivider} />

        {/* Footer Section */}
        <View style={styles.footerContainer}>
          <View style={styles.footerLeft}>
            <Text style={styles.footerTitle}>ملاحظات / Notes:</Text>
            <Text style={styles.footerText}>
              Thank you! Should you require VAT adjustments or additional notes, kindly let us know.
            </Text>
            <Text style={styles.footerText}>
              شكراً لكم! إذا كنتم بحاجة إلى تعديلات على ضريبة القيمة المضافة أو ملاحظات إضافية، يرجى
              إبلاغنا.
            </Text>

            {/* <View style={styles.complianceBox}>
              <Text style={styles.complianceTitle}>
                ZATCA Compliance / الامتثال لهيئة الزكاة والضريبة والجمارك:
              </Text>
              <Text style={styles.complianceText}>
                This invoice is issued in compliance with ZATCA e-invoicing regulations.{'\n'}
                هذه الفاتورة صادرة وفقاً لأنظمة الفوترة الإلكترونية لهيئة الزكاة والضريبة والجمارك.
              </Text>
            </View> */}
          </View>

          <View style={styles.footerRight}>
            <Text style={styles.footerTitle}>طرق الدفع / Payment Methods</Text>
            <Text style={styles.paymentMethod}>Bank Transfer / تحويل بنكي</Text>
            <Text style={styles.paymentMethod}>Credit Card / بطاقة ائتمان</Text>
            <Text style={styles.paymentMethod}>Cash / نقداً</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
