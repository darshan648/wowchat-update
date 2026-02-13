import type { IInvoice } from 'src/types/invoice';

import { useState, useCallback } from 'react';

import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import { useTheme } from '@mui/material/styles';

import { InvoiceToolbar } from './detail/toolbar';
import { InvoiceHeader } from './components/invoice-header';
import { InvoiceItemsTable } from './components/invoice-items-table';
import { InvoiceSummaryFooter } from './components/invoice-summary-footer';
import { InvoiceAddressSection } from './components/invoice-address-section';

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

  const _handleChangeStatus = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentStatus(event.target.value);
  }, []);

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
        <InvoiceHeader id={invoice?.id} />

        <InvoiceAddressSection
          companyLogo={companyLogo}
          seller={seller}
          billingAddress={invoice?.billing_address}
          date={invoice?.date}
          dueDate={invoice?.due_date}
          status={invoice?.status}
          statusColorMap={statusColorMap}
        />

        <Divider sx={{ my: 4 }} />

        <InvoiceItemsTable lineItems={invoice?.line_items} />

        <Divider sx={{ my: 3 }} />

        <InvoiceSummaryFooter
          subtotal={subtotal}
          discount={discount}
          taxAmount={taxAmount}
          totalAmount={totalAmount}
          currency={currency}
          exchangeRate={exchangeRate}
        />
      </Card>
    </>
  );
}
