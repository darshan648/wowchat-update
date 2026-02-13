import { Box, Grid, Stack, Typography } from '@mui/material';

import { fDate } from 'src/utils/format-time';

import { CONFIG } from 'src/global-config';

import { Label } from 'src/components/label';

type Props = {
  companyLogo: string;
  seller: any;
  billingAddress: any;
  date: number;
  dueDate: number;
  status: string;
  statusColorMap: Record<string, 'success' | 'warning' | 'error' | 'default'>;
};

export function InvoiceAddressSection({
  companyLogo,
  seller,
  billingAddress,
  date,
  dueDate,
  status,
  statusColorMap,
}: Props) {
  return (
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
              {billingAddress?.company || 'Customer Name'}
            </Typography>
            <Typography variant="body2">{billingAddress?.company || ''}</Typography>
            <Typography variant="body2">{billingAddress?.country || 'Country'}</Typography>
          </Box>

          <Box>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 'bold', color: 'primary.main', mb: 1 }}
            >
              تاريخ الفاتورة / Bill Date
            </Typography>
            <Typography variant="body2">{fDate(date * 1000) || '21 Jul 2025'}</Typography>
          </Box>

          <Box>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 'bold', color: 'primary.main', mb: 1 }}
            >
              تاريخ الاستحقاق / Due Date
            </Typography>
            <Typography variant="body2">{fDate(dueDate * 1000) || '21 Jul 2025'}</Typography>
          </Box>

          <Box>
            <Label
              variant="soft"
              color={statusColorMap[status?.toLowerCase() || 'paid']}
              sx={{ alignSelf: 'flex-start', px: 2, py: 0.5 }}
            >
              {status?.replace(/_/g, ' ') || 'PAID'}
            </Label>
          </Box>
        </Stack>
      </Grid>
    </Grid>
  );
}
