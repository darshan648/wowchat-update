import type { RootState } from 'src/redux/store';

import { m } from 'framer-motion';

import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { ForbiddenIllustration } from 'src/assets/illustrations';

import { varBounce, MotionContainer } from 'src/components/animate';

// ----------------------------------------------------------------------
type props = {
  isShowButton?: boolean;
};

export function Content403({ isShowButton = true }: props) {
  const { t } = useTranslate('translation');
  const { loginApiData } = useAppSelector((state) => (state as RootState).auth);

  return (
    <Container component={MotionContainer}>
      <m.div variants={varBounce('in')}>
        <Typography variant="h3" sx={{ mb: 2 }}>
          {t('NO_PERMISSION')}
        </Typography>
      </m.div>

      <m.div variants={varBounce('in')}>
        <Typography sx={{ color: 'text.secondary' }}>
          {t('PAGE_ACCESS_RESTRICTION_DESC')}
        </Typography>
      </m.div>

      <m.div variants={varBounce('in')}>
        <ForbiddenIllustration sx={{ my: { xs: 5, sm: 10 } }} />
      </m.div>

      {isShowButton && (
        <Button
          component={RouterLink}
          href={
            loginApiData && 'role' in loginApiData && loginApiData?.role === 'Super Admin'
              ? paths.tenant.root
              : paths.dashboard.root
          }
          size="large"
          variant="contained"
        >
          {t('GO_TO_HOME')}
        </Button>
      )}
    </Container>
  );
}
