import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';

import Link from '@mui/material/Link';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { RECAPTCHA_SITE_KEY } from 'src/config';

import { FormHead } from 'src/auth/components/form-head';

import { SignUpForm } from './SignUpForm';
import { AuthLoader } from '../../shared';
import { useSignUp } from './hooks/useSignUp';

// ----------------------------------------------------------------------

function SignUpContainer() {
  const { t, onSubmitHandler, isLoading } = useSignUp();

  return (
    <>
      {isLoading && <AuthLoader />}

      <FormHead
        title={t('GET_STARTED')}
        description={
          <>
            {`${t('ALREADY_HAVE_ACC')} `}
            <Link component={RouterLink} href={paths.auth.signIn} variant="subtitle2">
              {t('SIGN_IN')}
            </Link>
          </>
        }
      />

      <SignUpForm
        onSubmitHandler={onSubmitHandler}
        signUpBtnText={t('CREATE_ACC')}
        isLoading={isLoading}
      />
    </>
  );
}

export function SignUpView() {
  const { currentLang } = useTranslate('translation');
  const siteKey = RECAPTCHA_SITE_KEY;

  return (
    <GoogleReCaptchaProvider reCaptchaKey={siteKey} language={currentLang.value || 'en'}>
      <SignUpContainer />
    </GoogleReCaptchaProvider>
  );
}
