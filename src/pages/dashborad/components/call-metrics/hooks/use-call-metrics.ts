import { useState, useEffect } from 'react';

import { useTranslate } from 'src/locales';

import { useGetCallDetailsMutation } from '../../../slice/dashboardApi';

// ----------------------------------------------------------------------

type CallData = {
  incoming: number;
  outgoing: number;
  missed: number;
  total: number;
  calltime: number;
  incomingBillSec: number;
  totalBillSec: number;
  outgoingBillSec: number;
  isShowCalltime: boolean;
};

type DashboardCallItem = {
  title: string;
  total: number;
  type: string;
  calltime: string;
  color: string;
  isShowCalltime: boolean;
};

interface UseCallMetricsProps {
  dateRange: { startDate: string; endDate: string } | null;
}

export function useCallMetrics({ dateRange }: UseCallMetricsProps) {
  const { t } = useTranslate('translation');
  const [getCallDetails, { isLoading, isError }] = useGetCallDetailsMutation();
  const [callDetails, setCallDetail] = useState<DashboardCallItem[]>([]);

  function formatDuration(seconds: number) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    let result = '';

    if (hrs > 0) result += `${hrs} hour${hrs > 1 ? 's' : ''}, `;
    if (mins > 0 || hrs > 0) result += `${mins} minute${mins > 1 ? 's' : ''}, `;
    result += `${secs} second${secs !== 1 ? 's' : ''}`;

    return result;
  }

  const formatDashboardCallList = (data: CallData): DashboardCallItem[] => [
    {
      title: t('INCOMING_CALLS'),
      total: data.incoming,
      type: 'incoming_calls',
      calltime: formatDuration(data?.incomingBillSec || 0),
      color: 'info.main',
      isShowCalltime: true,
    },
    {
      title: t('OUTGOING_CALLS'),
      total: data.outgoing,
      type: 'outgoing_calls',
      calltime: formatDuration(data?.outgoingBillSec || 0),
      color: 'success.main',
      isShowCalltime: true,
    },
    {
      title: t('NOT_ANSWERED'),
      total: data.missed,
      type: 'missed_calls',
      calltime: formatDuration(0),
      color: 'error.main',
      isShowCalltime: false,
    },
    {
      title: t('TOTAL_CALLS'),
      total: data.total,
      type: 'total_calls',
      calltime: formatDuration(data?.totalBillSec || 0),
      color: 'info.main',
      isShowCalltime: true,
    },
  ];

  useEffect(() => {
    if (!dateRange) return;

    const { startDate, endDate, ...rest } = dateRange as any;

    const payload: any = {
      ...rest,
      from: startDate,
      to: endDate,
    };

    getCallDetails(payload)
      .unwrap()
      .then((response) => {
        setCallDetail(formatDashboardCallList(response));
      })
      .catch((error) => {
        console.error('❌ ~ getCallDetails ~ error:', error);
      });
  }, [dateRange]);

  return {
    callDetails,
    isLoading,
    isError,
  };
}
