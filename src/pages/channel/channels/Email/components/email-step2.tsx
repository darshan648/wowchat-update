import { emailStep1Data } from 'src/utils/constants';

import { useTranslate } from 'src/locales';
import { useChannelContext } from 'src/pages/channel/hooks';
import { ProviderList, ChannelStepLayout } from 'src/pages/channel/shared';

export function EmailStep2() {
  const { t } = useTranslate('translation');
  const { state: channelState, onSelectEmailProvider, onChangeStep } = useChannelContext();

  const handleDoubleClick = (value: string) => {
    onSelectEmailProvider(value);
    onChangeStep('next');
  };

  return (
    <ChannelStepLayout title="" subtitle="" isNextDisabled={!channelState.emailProviderType}>
      <ProviderList
        providers={emailStep1Data(t)}
        selectedProvider={channelState.emailProviderType}
        onSelect={onSelectEmailProvider}
        onDoubleClick={handleDoubleClick}
      />
    </ChannelStepLayout>
  );
}
