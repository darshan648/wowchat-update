import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';

import { useTranslate } from 'src/locales';
import { RECAPTCHA_SITE_KEY } from 'src/config';

import { SignInForm } from './SignInForm';
import { AuthLoader } from '../../shared';
import { useSignIn } from './hooks/useSignIn';

// ----------------------------------------------------------------------

function SignInContainer() {
  const { t, methods, onSubmit, isLoading } = useSignIn();

  return (
    <>
      {isLoading && <AuthLoader />}

      <SignInForm t={t} methods={methods} onSubmit={onSubmit} isLoading={isLoading} />
    </>
  );
}

export function SignInView() {
  const { currentLang } = useTranslate('translation');
  const siteKey = RECAPTCHA_SITE_KEY;

  return (
    <GoogleReCaptchaProvider reCaptchaKey={siteKey} language={currentLang.value || 'en'}>
      <SignInContainer />
    </GoogleReCaptchaProvider>
  );
}
