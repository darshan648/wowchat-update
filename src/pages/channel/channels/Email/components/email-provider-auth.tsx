import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';

type EmailProviderAuthProps = {
  provider: 'google' | 'microsoft';
  onClick: () => void;
  disabled?: boolean;
  label: string;
};

export function EmailProviderAuth({ provider, onClick, disabled, label }: EmailProviderAuthProps) {
  const theme = useTheme();

  const icon = provider === 'google' ? 'flat-color-icons:google' : 'logos:microsoft-icon';

  return (
    <Button
      variant="outlined"
      onClick={onClick}
      disabled={disabled}
      startIcon={<Iconify icon={icon} width={24} />}
      sx={{
        width: 'fit-content',
        minWidth: 240,
        py: 1,
        borderWidth: 2,
        '&:hover': {
          borderWidth: 2,
          backgroundColor: theme.palette.action.hover,
        },
      }}
    >
      {label}
    </Button>
  );
}
