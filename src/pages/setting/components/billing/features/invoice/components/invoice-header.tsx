import { Box, Typography } from '@mui/material';

type Props = {
  id?: string;
};

export function InvoiceHeader({ id }: Props) {
  return (
    <Box sx={{ textAlign: 'center', mb: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
        فاتورة/Bill
      </Typography>
      <Typography variant="h6" sx={{ color: 'text.secondary' }}>
        رقم الفاتورة/Bill Number: {id}
      </Typography>
    </Box>
  );
}
