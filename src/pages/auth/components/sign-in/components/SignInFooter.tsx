import { Box, Link, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

interface SignInFooterProps {
  t: (key: string) => string;
}

/**
 * Sign-in footer component with sign-up link
 * Reusable footer pattern for auth pages
 */
export function SignInFooter({ t }: SignInFooterProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        textAlign: 'center',
        mt: 4,
        pt: 3,
        borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
      }}
    >
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
        {t('DONT_HAVE_ACC')}
      </Typography>
      <Link
        component={RouterLink}
        href={paths.auth.signUp}
        sx={{
          color: 'primary.main',
          fontWeight: 600,
          textDecoration: 'none',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          transition: 'all 0.3s ease',
          '&:hover': {
            gap: 1,
            textDecoration: 'underline',
          },
        }}
      >
        {t('GET_STARTED')}
        <Iconify icon="solar:arrow-right-bold" width={16} />
      </Link>
    </Box>
  );
}
