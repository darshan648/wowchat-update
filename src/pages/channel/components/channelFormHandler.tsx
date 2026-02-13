import React, { useState } from 'react';

import { Box, Card } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';

import { LoadingScreen } from 'src/components/loading-screen';

import { ChannelForm } from './ChannelForm';
import { useChannelContext } from '../hooks';
import { useChannelSubmit } from '../hooks/useChannelSubmit';
import QRCodeDisplay from '../channels/Line/components/qrcode-display';
import { useConnectFb } from '../channels/Messenger/hooks/useConnectFb';
import { CopyScriptPage } from '../channels/Livechat/components/CopyScriptPage';
import { useConnectInstagram } from '../channels/Instagram/hooks/useConnectInsta';
import { useMicroSoftAuthPopup } from '../channels/Email/hooks/useMicroSoftAuthPopup';

function ChannelFormHandler({ selectedChannel, isLoading }: any) {
  const {
    state: channelState,
    handleGoogleDetail,
    handleMicrosoftDetail,
    handleFaceBookDeteail,
    setField,
  } = useChannelContext();

  React.useEffect(() => {
    const provider = selectedChannel?.config?.settings?.provider;
    if (provider === 'microsoft' || provider === 'google') {
      if (channelState.emailProviderType !== provider) {
        setField('emailProviderType', provider);
      }
    }
  }, [selectedChannel, channelState.emailProviderType, setField]);

  const [FacebookDetail, setFacebookDetail] = useState({});
  const { t } = useTranslate('translation');
  const router = useRouter();

  const { connect: connectMessenger, messengerToken } = useConnectFb({
    onSuccess: handleFaceBookDeteail,
  });

  const { connect: connectInstagram, instagramToken } = useConnectInstagram({
    onSuccess: handleFaceBookDeteail,
  });

  // Activate Microsoft Auth Redirect Listener
  useMicroSoftAuthPopup();

  const { onSubmit, isUpdateChannelLoading, redirectToScriptPage, redirectToQrPage, liveChatData } =
    useChannelSubmit(selectedChannel, channelState, FacebookDetail, instagramToken, messengerToken);

  const redirectToRoot = () => {
    router.push(paths.channel.root);
  };

  const handleSubmit = async (data: any) => {
    await onSubmit(data);

    handleGoogleDetail('');
    handleMicrosoftDetail('');
    handleFaceBookDeteail('');

    if (selectedChannel.channelType !== 'LIVE_CHAT' && selectedChannel.channelType !== 'LINE') {
      redirectToRoot();
    }
  };

  return (
    <Card sx={{ m: 2, px: 2, py: 3 }}>
      {isLoading ? (
        <Box>
          <LoadingScreen />
        </Box>
      ) : (
        <Card sx={{ height: '100%', p: 3 }}>
          {redirectToScriptPage ? (
            <CopyScriptPage
              scriptData={liveChatData?.config || null}
              redirectToRoot={redirectToRoot}
              t={t}
            />
          ) : redirectToQrPage ? (
            <QRCodeDisplay
              qrUrl={liveChatData?.config?.settings?.botInfo?.inviteLink}
              redirectToRoot={redirectToRoot}
            />
          ) : (
            <ChannelForm
              selectedChannel={selectedChannel}
              onSubmit={handleSubmit}
              isUpdateChannelLoading={isUpdateChannelLoading}
              FacebookDetail={FacebookDetail}
              setFacebookDetail={setFacebookDetail}
              connectMessenger={connectMessenger}
              connectInstagram={connectInstagram}
            />
          )}
        </Card>
      )}
    </Card>
  );
}

export default ChannelFormHandler;
