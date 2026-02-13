import { useState, useEffect } from 'react';

import { useParams } from 'src/routes/hooks';

import { useInvoiceDetailMutation } from '../slice/billingApi';

export function useBillingInvoice() {
  const { id = '' } = useParams();
  const [getInvoiceDetail, { isLoading }] = useInvoiceDetailMutation();
  const [invoiceDetail, setInvoiceDetail] = useState<any>(null);

  useEffect(() => {
    const fetchInvoiceDetail = async () => {
      try {
        const response = await getInvoiceDetail({ id });
        const invoiceData = response?.data?.data?.invoice?.invoice;

        if (!invoiceData) {
          console.warn('No invoice data found in response');
          return;
        }

        const {
          id: invoiceId,
          status,
          currency_code,
          exchange_rate,
          date,
          due_date,
          site_details_at_creation,
          billing_address,
          line_items = [],
        } = invoiceData;

        const structuredData = {
          id: invoiceId,
          status,
          currency_code,
          exchange_rate,
          date,
          due_date,
          site_details_at_creation: {
            organization_address: site_details_at_creation?.organization_address || '',
          },
          billing_address,
          line_items: line_items.map((item: any) => ({
            title: item.description,
            description: item.description,
            quantity: item.quantity,
            unit_amount: item.unit_amount,
            amount: item.amount,
            tax_amount: item.tax_amount,
            discount_amount: item.discount_amount ?? 0,
          })),
        };

        setInvoiceDetail(structuredData);
      } catch (error) {
        console.error('Failed to fetch invoice detail:', error);
      }
    };

    fetchInvoiceDetail();
  }, [getInvoiceDetail, id]);

  return {
    invoiceDetail,
    isLoading,
  };
}
