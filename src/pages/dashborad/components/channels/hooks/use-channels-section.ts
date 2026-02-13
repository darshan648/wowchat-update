import { useState, useEffect } from 'react';

import { useTranslate } from 'src/locales';

import { useGetChannelCountMutation } from '../../../slice/dashboardApi';

// ----------------------------------------------------------------------

interface UseChannelsProps {
  dateRange: { startDate: string; endDate: string } | null;
}

export function useChannelsSection({ dateRange }: UseChannelsProps) {
  const { t } = useTranslate('translation');
  const [getChannelCount, { isLoading: isGettingChannelCount, isError }] =
    useGetChannelCountMutation();

  const updateChannelData = (data: { _count: number; channelType: string }[]) => {
    const countMap = new Map(data.map((item) => [item.channelType, item._count]));

    return [
      {
        channel_name: t('WHATSAPP_BUSINESS'),
        value: 'WHATSAPP',
        icon: '/assets/icons/navbar/ic-variance-whatsapp-business.svg',
      },
      {
        channel_name: t('EMAIL'),
        value: 'EMAIL',
        icon: '/assets/icons/navbar/ic-variance-mail.svg',
      },
      {
        channel_name: t('LIVE_CHAT'),
        value: 'LIVE_CHAT',
        icon: '/assets/icons/navbar/ic-variance-livechat.svg',
      },
      {
        channel_name: t('VOICE'),
        value: 'VOICE',
        icon: '/assets/icons/navbar/ic-variance-voice.svg',
      },
      {
        channel_name: t('MESSENGER'),
        value: 'MESSENGER',
        icon: '/assets/icons/navbar/ic-variance-facebook.svg',
      },
      {
        channel_name: t('INSTAGRAM'),
        value: 'INSTAGRAM',
        icon: '/assets/icons/navbar/ic-variance-instagram.svg',
      },
      {
        channel_name: t('SMS'),
        value: 'SMS',
        icon: '/assets/icons/navbar/ic-variance-sms.svg',
      },
      {
        channel_name: t('LINE'),
        value: 'LINE',
        icon: '/assets/icons/navbar/ic-variance-line.svg',
      },
    ].map((item) => ({
      ...item,
      count: countMap.get(item.value) || 0,
    }));
  };

  const [channelCount, setChannelCount] = useState<any>(updateChannelData([]));

  useEffect(() => {
    if (!dateRange) return;
    const payload: any = { ...dateRange };

    getChannelCount(payload)
      .unwrap()
      .then((res) => setChannelCount(updateChannelData(res.channels)))
      .catch((err) => console.error('❌ ~ getChannelCount ~ error:', err));

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange]);

  return {
    channelCount,
    isGettingChannelCount,
    isError,
  };
}
