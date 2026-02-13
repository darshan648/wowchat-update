import Link from '@mui/material/Link';

import { formatPhoneNumber } from 'src/utils/format-number';

// ----------------------------------------------------------------------

type Props = {
  value: string;
  row: any;
  handlePhoneNumberClick?: (row: any) => void;
};

// ----------------------------------------------------------------------

export function RowCellPhone({ value, row, handlePhoneNumberClick }: Props) {
  return (
    <Link
      component="button"
      onClick={() => handlePhoneNumberClick?.(row)}
      color="inherit"
      sx={{
        cursor: 'pointer',
        background: 'none',
        border: 'none',
        padding: 0,
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          color: 'primary.main',
          transform: 'translateX(4px)',
        },
      }}
    >
      {formatPhoneNumber(value)}
    </Link>
  );
}
