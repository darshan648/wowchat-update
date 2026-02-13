import type { IInvoice } from 'src/types/invoice';

import Box from '@mui/material/Box';

import { InvoicePDFDownload } from './pdf';

// ----------------------------------------------------------------------

type Props = {
  invoice?: IInvoice;
  currentStatus: string;
};

export function InvoiceToolbar({ invoice, currentStatus }: Props) {
  const renderDownloadButton = () =>
    invoice ? <InvoicePDFDownload invoice={invoice} currentStatus={currentStatus} /> : null;

  return (
    <Box
      sx={{
        gap: 3,
        display: 'flex',
        mb: { xs: 3, md: 5 },
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-end', sm: 'center' },
      }}
    >
      <Box
        sx={{
          gap: 1,
          width: 1,
          flexGrow: 1,
          display: 'flex',
        }}
      >
        {renderDownloadButton()}
      </Box>
    </Box>
  );
}
