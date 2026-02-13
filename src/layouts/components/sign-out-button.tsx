import type { ButtonProps } from '@mui/material/Button';

import { useCallback } from 'react';

import Button from '@mui/material/Button';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type Props = ButtonProps & {
  onClose?: () => void;
};

export function SignOutButton({ onClose, sx, ...other }: Props) {
  // const router = useRouter();

  const { t } = useTranslate('translation');

  const handleLogout = useCallback(async () => {
    onClose?.();
  }, [onClose]);

  return (
    <Button
      variant="contained"
      sx={[...(Array.isArray(sx) ? sx : [sx]), { width: '100%' }]}
      onClick={handleLogout}
      {...other}
    >
      {t('LOGOUT')}
    </Button>
  );
}
