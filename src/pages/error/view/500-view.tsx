import { m } from 'framer-motion';

import { Box } from '@mui/material';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { RootState } from 'src/redux/store';
import { useAppSelector } from 'src/hook/hooks';
import { ServerErrorIllustration } from 'src/assets/illustrations';

import { varBounce, MotionContainer } from 'src/components/animate';

// ----------------------------------------------------------------------

export function View500() {
  const { t } = useTranslate('translation');
  const { loginApiData } = useAppSelector((state) => (state as RootState).auth);
  return (
    // <SimpleLayout
    //   slotProps={{
    //     content: { compact: true },
    //   }}
    // >
    <Box
      sx={{
        // backgroundColor: 'red',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 'auto',
        marginRight: 'auto',
      }}
    >
      <Container component={MotionContainer} sx={{ width: 'auto' }}>
        {/* <m.div variants={varBounce('in')}>
          <Typography variant="h3" sx={{ mb: 2 }}>
            {t('500_INTERNAL_SERVER_ERR')}
          </Typography>
        </m.div> */}

        <m.div variants={varBounce('in')}>
          <Typography sx={{ color: 'text.secondary' }}>{t('ERROR_TRY_LATER')}</Typography>
        </m.div>

        <m.div variants={varBounce('in')}>
          <ServerErrorIllustration sx={{ my: { xs: 5, sm: 10 } }} />
        </m.div>

        <Button component={RouterLink} href={loginApiData && 'role' in loginApiData && loginApiData?.role === 'Super Admin'
          ? paths.tenant.root
          : paths.dashboard.root} size="large" variant="contained">
          {t('GO_TO_HOME')}
        </Button>
      </Container>
    </Box>

    // </SimpleLayout>
  );
}
