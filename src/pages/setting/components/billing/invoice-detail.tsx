import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/global-config';

import { useBillingInvoice } from './hooks/use-billing-invoice';
import { InvoiceDetailsView } from './features/invoice/detail/detail-view';

// ----------------------------------------------------------------------

const metadata = { title: `Invoice details | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  const { invoiceDetail, isLoading } = useBillingInvoice();

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <InvoiceDetailsView invoice={invoiceDetail} isLoading={isLoading} />
    </>
  );
}
