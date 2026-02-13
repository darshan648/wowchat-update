import { toast } from 'sonner';
import { useNavigate } from 'react-router';
import { useState, useEffect, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useChannelContext } from 'src/pages/channel/hooks';
import {
  MICROSOFT_TEAMS_SCOPES,
  MICROSOFT_TEAMS_CLIENT_ID,
  MICROSOFT_TEAMS_TENANT_ID,
  MICROSOFT_TEAMS_REDIRECT_URl,
} from 'src/config';

interface TeamsAuthProps {
  provider?: string;
  id?: string;
}

export const useMicrosoftTeamsAuthPopup = ({ provider = '', id = '' }: TeamsAuthProps = {}) => {
  // OAuth config
  const teamsAuthConfig = {
    clientId: MICROSOFT_TEAMS_CLIENT_ID,
    tenantId: MICROSOFT_TEAMS_TENANT_ID,
    redirectUri: MICROSOFT_TEAMS_REDIRECT_URl,
    scopes: MICROSOFT_TEAMS_SCOPES,
  };

  const navigate = useNavigate();
  const { t } = useTranslate('translation');
  const {
    state: channelState,
    handleMicrosoftTeamsDetail,
    handleMicrosoftDetail,
  } = useChannelContext();

  const [isTeamsConnected, setIsTeamsConnected] = useState(false);
  const { microsoftTeamsDetails, channelType, emailProviderType } = channelState;

  // Encode state object
  const stateObject = encodeURIComponent(
    JSON.stringify({ ...(!id && { step: 2 }), ...(id && { id, provider }) })
  );

  // -------------------------------------------------------------
  // 🔵 Step 1: Redirect user to Microsoft Teams OAuth
  // -------------------------------------------------------------
  const loginWithMicrosoftTeams = async () => {
    const authUrl = `https://login.microsoftonline.com/${teamsAuthConfig.tenantId}/oauth2/v2.0/authorize?client_id=${
      teamsAuthConfig.clientId
    }&response_type=code&redirect_uri=${encodeURIComponent(
      teamsAuthConfig.redirectUri
    )}&response_mode=query&scope=${encodeURIComponent(
      teamsAuthConfig.scopes
    )}&prompt=select_account&state=${stateObject}`;

    window.location.href = authUrl;
  };

  // -------------------------------------------------------------
  // 🔵 Step 2: Handle redirect back from Microsoft OAuth
  const handleMicrosoftRedirect = useCallback(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const stateParam = urlParams.get('state');

    if (!code) return;

    // -----------------------------
    // Parse state safely
    // -----------------------------
    let parsedState: { step?: number; provider?: string; id?: string } = {};
    try {
      parsedState = JSON.parse(decodeURIComponent(stateParam || '{}'));
    } catch (err) {
      console.warn('Invalid state param:', err);
    }

    // -----------------------------
    // Handle the code based on channelType
    // -----------------------------
    if (channelType === 'MICROSOFTTEAMS') {
      handleMicrosoftTeamsDetail(code);
      toast.success(t('MICROSOFT_TEAMS_CONNECTED_SUCCESSFULLY'));
    } else if (channelType === 'EMAIL') {
      handleMicrosoftDetail(code);
      toast.success(`${t(emailProviderType.toUpperCase())} ${t('ACCOUNT_VERIFIED_SUCCESSFULLY')}`);
    }

    // -----------------------------
    // Redirect logic
    // -----------------------------
    if (!parsedState.provider) {
      // fallback step
      navigate(`/channel/step?step=${channelType === 'EMAIL' ? 2 : 1}`, { replace: true });
    } else {
      navigate(`/channel/${parsedState.id}/edit`, { replace: true });
    }
  }, []);

  // -------------------------------------------------------------
  // 🔵 Step 3: Auto mark success if code exists
  // -------------------------------------------------------------
  useEffect(() => {
    if (microsoftTeamsDetails?.code) {
      setIsTeamsConnected(true);
    }
  }, [microsoftTeamsDetails?.code]);

  return {
    loginWithMicrosoftTeams,
    handleMicrosoftTeamsRedirect: handleMicrosoftRedirect,
    isTeamsConnected,
  };
};
