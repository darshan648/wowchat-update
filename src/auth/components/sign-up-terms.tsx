import type { BoxProps } from '@mui/material/Box';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

export function SignUpTerms({ sx, ...other }: BoxProps) {
  const { t } = useTranslate('translation');

  return (
    <Box
      component="span"
      sx={[
        () => ({
          mt: 3,
          display: 'block',
          textAlign: 'center',
          typography: 'caption',
          color: 'text.secondary',
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {`${t('BY_SIGNING_UP_I_AGREE')} `}
      <Link underline="always" color="text.primary">
        {t('TERMS_OF_SERVICE')}
      </Link>
      {` ${t('AND')} `}
      <Link underline="always" color="text.primary">
        {t('PRIVACY_POLICY')}
      </Link>
      .
    </Box>
  );
}
