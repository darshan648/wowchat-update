import type { usePopover } from 'minimal-shared/hooks';

import { Box, Button, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  row: any;
  isTenantInvoice?: boolean;
  handlePayNowButton?: (row: any) => void;
  menuActions: ReturnType<typeof usePopover>;
  openinvoiceUtils: (event: React.MouseEvent<HTMLElement>, row: any) => void;
  t: (key: string) => string;
};

// ----------------------------------------------------------------------

export function RowCellInvoiceUtils({
  row,
  isTenantInvoice,
  handlePayNowButton,
  menuActions,
  openinvoiceUtils,
  t,
}: Props) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {!isTenantInvoice && (
        <Button
          variant="contained"
          color="primary"
          onClick={() => handlePayNowButton?.(row)}
          disabled
          sx={{
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            },
          }}
        >
          {t('PAY_NOW')}
        </Button>
      )}
      <IconButton
        color={menuActions.open ? 'inherit' : 'default'}
        onClick={(e) => openinvoiceUtils(e, row)}
        sx={{
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'scale(1.1)',
            backgroundColor: 'action.hover',
          },
        }}
      >
        <Iconify icon="eva:more-vertical-fill" />
      </IconButton>
    </Box>
  );
}
