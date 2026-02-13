import type { ReactNode } from 'react';

import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';

import { useTranslate } from 'src/locales';
import { RECAPTCHA_SITE_KEY } from 'src/config';

export function RecaptchaProviderWrapper({ children }: { children: ReactNode }) {
  const siteKey = RECAPTCHA_SITE_KEY;
  const { currentLang } = useTranslate('translation');

  return (
    <GoogleReCaptchaProvider
      reCaptchaKey={siteKey}
      language={currentLang.value || 'en'}
      scriptProps={{
        async: true,
        defer: true,
        appendTo: 'head',
        nonce: undefined,
      }}
    >
      {children}
    </GoogleReCaptchaProvider>
  );
}
