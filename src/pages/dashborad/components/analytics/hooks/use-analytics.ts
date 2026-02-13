import { useState, useEffect } from 'react';

import { useTranslate } from 'src/locales';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';

import {
  useGetTicketCountMutation,
  useGetCallGraphDetailMutation,
} from '../../../slice/dashboardApi';

// ----------------------------------------------------------------------

interface UseAnalyticsProps {
  dateRange: { startDate: string; endDate: string } | null;
  timeRangeValue: any; // Using any for simplicity as filter type is complex
}

export function useAnalytics({ dateRange, timeRangeValue }: UseAnalyticsProps) {
  const { t } = useTranslate('translation');
  const { isView: isTicketView } = useModulePermissions('ticket');

  const [getCallGraphDetail, { isLoading: isGettingCallGraphDetail, isError: callGraphError }] =
    useGetCallGraphDetailMutation();
  const [getTicketCount, { isLoading: isGettingticketCallDetail, isError: ticketDetailsError }] =
    useGetTicketCountMutation();

  const [callGraphDetail, setCallGraphDetail] = useState<any>(null);
  const [ticketCount, setTicketCount] = useState<any>(undefined);

  function formatDate(dateString: string): string {
    const months = [
      t('JAN'),
      t('FEB'),
      t('MAR'),
      t('APR'),
      t('MAY'),
      t('JUN'),
      t('JUL'),
      t('AUG'),
      t('SEP'),
      t('OCT'),
      t('NOV'),
      t('DEC'),
    ];

    const dateObj = new Date(dateString);
    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = months[dateObj.getMonth()];

    return `${day} ${month}`;
  }

  const convertCallDataToChartFormat = (callData: any[]) => {
    const categories = callData.map((item) => formatDate(item.date));

    const series = [
      { name: t('INCOMING_CALLS'), data: callData.map((item) => item.incoming) },
      { name: t('OUTGOING_CALLS'), data: callData.map((item) => item.outgoing) },
    ];

    return {
      categories,
      series: [{ name: timeRangeValue.label, data: series }],
    };
  };

  const convertTicketDataToSeries = (data: any) => ({
    series: [
      { label: t('OPEN'), value: Math.floor((data.openTicket / data.total) * 100) || 0 },
      {
        label: t('IN_PROGRESS'),
        value: Math.floor((data.inProgressTicket / data.total) * 100) || 0,
      },
      { label: t('ON_HOLD'), value: Math.floor((data.onholdTicket / data.total) * 100) || 0 },
      { label: t('COMPLETED'), value: Math.floor((data.closeTicket / data.total) * 100) || 0 },
    ],
    total: data.total,
  });

  useEffect(() => {
    if (!dateRange) return;

    const { startDate, endDate, ...rest } = dateRange as any;

    const payload: any = {
      ...rest,
      from: startDate,
      to: endDate,
    };

    getCallGraphDetail(payload)
      .unwrap()
      .then((response) => setCallGraphDetail(convertCallDataToChartFormat(response)))
      .catch((error) => console.error('❌ ~ getCallGraphDetail ~ error:', error));

    if (isTicketView) {
      getTicketCount(payload)
        .unwrap()
        .then((response) => setTicketCount(convertTicketDataToSeries(response)))
        .catch((error) => console.error('❌ ~ getTicketCount ~ error:', error));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange, isTicketView, timeRangeValue]);

  return {
    callGraphDetail,
    ticketCount,
    isGettingCallGraphDetail,
    isGettingticketCallDetail,
    callGraphError,
    ticketDetailsError,
    isTicketView,
  };
}
