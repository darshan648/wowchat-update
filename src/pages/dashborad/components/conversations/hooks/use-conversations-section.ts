import { useState, useEffect } from 'react';

import { useTranslate } from 'src/locales';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';

import {
  useGetUserCountMutation,
  useGetAccountCountMutation,
  useGetContactCountMutation,
  useGetMessageDetailsMutation,
  useGetConversationDetailMutation,
} from '../../../slice/dashboardApi';

// ----------------------------------------------------------------------

interface UseConversationsProps {
  dateRange: { startDate: string; endDate: string } | null;
  timeRangeValue: any;
}

export function useConversationsSection({ dateRange, timeRangeValue }: UseConversationsProps) {
  const { t } = useTranslate('translation');
  const { isView: isUserView } = useModulePermissions('user');

  const [getMessageDetails, { isLoading: isGettingMessageDetail, isError: isMessageError }] =
    useGetMessageDetailsMutation();
  const [
    getConversationDetail,
    { isLoading: isGettingConversationDetail, isError: isConversationError },
  ] = useGetConversationDetailMutation();
  const [getAccountCount, { isLoading: isGettingAccountCount, isError: isAccountError }] =
    useGetAccountCountMutation();
  const [getContactCount, { isLoading: isGettingContactCount, isError: isContactError }] =
    useGetContactCountMutation();
  const [getUserCount, { isLoading: isGettingUserDetail, isError: isUserError }] =
    useGetUserCountMutation();

  const [MessageDetails, setMessageDetail] = useState<any>([]);
  const [totalStatistics, setTotalStatistics] = useState(['0', '0', '0']);
  const [conversationDetail, setConversationDetail] = useState<any>([]);
  const [AccCount, setAccCount] = useState(0);
  const [contactCount, setContactCount] = useState(0);
  const [userCount, setUserCount] = useState<any>([]);

  useEffect(() => {
    if (!dateRange) return;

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

    const generateChartData = (data: any) => {
      const categories: string[] = [];
      const messagesData: number[] = [];
      const receivedData: number[] = [];
      const sentData: number[] = [];

      for (const item of data) {
        categories.push(formatDate(item.date));
        messagesData.push(item.messages);
        receivedData.push(item.received);
        sentData.push(item.sent);
      }

      return {
        series: [
          {
            name: timeRangeValue.label,
            categories,
            data: [
              { name: t('CONVERSATIONS'), data: messagesData },
              { name: t('MSG_RECEIVED'), data: receivedData },
              { name: t('MSG_SENT'), data: sentData },
            ],
          },
        ],
      };
    };

    const getTotals = (data: any) =>
      data.reduce(
        (acc: any, item: any) => {
          acc[0] += item.messages;
          acc[1] += item.received;
          acc[2] += item.sent;
          return acc;
        },
        [0, 0, 0]
      );

    const _conversationsList = (data: {
      total: number;
      openConversation: number;
      closeConversation: number;
      unAssign: number;
    }) => [
      {
        title: t('CONVERSATION_OPEN'),
        total: data.openConversation,
        icon: 'assets/icons/courses/ic-courses-progress.svg',
      },
      {
        title: t('CONVERSATION_UNASSIGNED'),
        total: data.unAssign,
        color: 'secondary',
        icon: 'assets/icons/courses/ic-conversation-unassigned.svg',
      },
      {
        title: t('CONVERSATION_CLOSE'),
        total: data.closeConversation,
        color: 'success',
        icon: 'assets/icons/courses/ic-courses-completed.svg',
      },
      {
        title: t('COVERSATION_TOTAL'),
        total: data.total,
        color: 'info',
        icon: 'assets/icons/courses/ic-conversation-unattended.svg',
      },
    ];

    const { startDate, endDate, ...rest } = dateRange as any;

    const payload: any = {
      ...rest,
      from: startDate,
      to: endDate,
    };

    const userPayload: any = { ...dateRange };

    getConversationDetail(payload)
      .unwrap()
      .then((response) => setConversationDetail(_conversationsList(response)))
      .catch((error) => console.error('❌ ~ getConversationDetails ~ error:', error));

    getAccountCount(payload)
      .unwrap()
      .then((res) => setAccCount(res.total))
      .catch((err) => console.error('❌ ~ getAccountCount ~ error:', err));

    getContactCount(payload)
      .unwrap()
      .then((res) => setContactCount(res.total))
      .catch((err) => console.error('❌ ~ getContactCount ~ error:', err));

    getMessageDetails(payload)
      .unwrap()
      .then((response) => {
        setTotalStatistics(getTotals(response));
        setMessageDetail(generateChartData(response));
      })
      .catch((error) => console.error('❌ ~ getMessageDetails ~ error:', error));

    if (isUserView) {
      getUserCount(userPayload)
        .unwrap()
        .then((res) => setUserCount(res.users))
        .catch((err) => console.error('❌ ~ getContactCount ~ error:', err));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange, isUserView, timeRangeValue, t]);

  return {
    MessageDetails,
    totalStatistics,
    conversationDetail,
    AccCount,
    contactCount,
    userCount,
    isGettingMessageDetail,
    isGettingConversationDetail,
    isGettingAccountCount,
    isGettingContactCount,
    isGettingUserDetail,
    isUserView,
    isMessageError,
    isConversationError,
    isAccountError,
    isContactError,
    isUserError,
  };
}
