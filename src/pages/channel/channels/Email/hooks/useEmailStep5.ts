import { toast } from 'sonner';
import { useMemo, useState, useEffect, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { type RootState } from 'src/redux/store';
import { useChannelContext } from 'src/pages/channel/hooks';

export function useEmailStep5() {
  const { t } = useTranslate('translation');
  const { state, onChangeStep } = useChannelContext();
  const { loginApiData } = useAppSelector((rootState: RootState) => rootState.auth);

  const [websiteDetails, setWebsiteDetails] = useState({
    tenantId: '',
    webToken: '9HYgwfs6ZH8v1oD8bKqtZaX1',
    authToken: '',
    BASE_URL: '',
    welcomeTitle: '',
    welcomeTagline: '',
    widgetColor: '#000',
  });

  useEffect(() => {
    if (state.channelCreatedResponse) {
      setWebsiteDetails({
        tenantId: state.channelCreatedResponse.channel.tenantId,
        authToken: loginApiData && 'token' in loginApiData ? loginApiData.token : '',
        webToken: state.channelCreatedResponse.config.websiteToken,
        BASE_URL: state.channelCreatedResponse.config.domainUrl,
        welcomeTagline: state.channelCreatedResponse.config.welcomeTagline || '',
        welcomeTitle: state.channelCreatedResponse.config.welcomeTitle || '',
        widgetColor: state.channelCreatedResponse.config.widgetColor || '#000',
      });
    }
  }, [state.channelCreatedResponse, loginApiData]);

  const codeString = useMemo(() => {
    const rawScript = `<script>
    (function(d, t) {
      var g = d.createElement(t),
          s = d.getElementsByTagName(t)[0];
      g.src = '${window.location.origin}/sdk/chat-agent.js';
      g.defer = true;
      g.async = true;
      s.parentNode.insertBefore(g, s);
      g.onload = function() {
        window.liveChatSDK.run({
          tenantId: "${websiteDetails.tenantId}",
          websiteToken: "${websiteDetails.webToken}",
          welcomeTitle: "${websiteDetails.welcomeTitle}",
          welcomeTagline: "${websiteDetails.welcomeTagline}",
          widgetColor: "${websiteDetails.widgetColor}"
        });
      };
    })(document, 'script');
  </script>`;

    const encoded = btoa(unescape(encodeURIComponent(rawScript)));

    return `<script>
    (function(){
      const script = decodeURIComponent(escape(atob("${encoded}")));
      document.write(script);
    })();
  </script>`;
  }, [websiteDetails]);

  const copyText = useCallback(
    (text: string) => {
      const textArea = document.body.appendChild(document.createElement('textarea'));
      textArea.value = text;
      textArea.select();
      try {
        document.execCommand('copy');
        toast.success(t('SCRIPT_COPIED_SUCCESS'));
      } catch (err) {
        console.error('Failed to copy text: ', err);
      } finally {
        document.body.removeChild(textArea);
      }
    },
    [t]
  );

  const copyTextHandler = useCallback(() => {
    copyText(codeString);
  }, [codeString, copyText]);

  return {
    state,
    t,
    codeString,
    copyTextHandler,
    onChangeStep,
  };
}
