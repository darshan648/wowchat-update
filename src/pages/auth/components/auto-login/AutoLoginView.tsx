import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';

import { useTranslate } from 'src/locales';
import { RECAPTCHA_SITE_KEY } from 'src/config';

import { useAutoLogin } from './hooks/use-auto-login';
import { AutoLoginLoader } from './components/AutoLoginLoader';

export function AutoLoginView() {
  const { currentLang, t } = useTranslate('translation');
  const siteKey = RECAPTCHA_SITE_KEY;

  const loadingMessage = `${t('PLEASE_WAIT')} ${t('LOGGING_YOU_IN')}`;

  return (
    <GoogleReCaptchaProvider reCaptchaKey={siteKey} language={currentLang.value || 'en'}>
      <AutoLoginContent loadingMessage={loadingMessage} />
    </GoogleReCaptchaProvider>
  );
}

function AutoLoginContent({ loadingMessage }: { loadingMessage: string }) {
  const { isLoading, isRecaptchaReady } = useAutoLogin();

  return (
    <AutoLoginLoader
      isLoading={isLoading}
      isRecaptchaReady={isRecaptchaReady}
      loadingMessage={loadingMessage}
    />
  );
}
