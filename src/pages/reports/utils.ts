import { formatDate } from 'src/utils/commonUtils';

/**
 * Format call parties (from/to) with contact/user information
 */
export function formatCallParties(call: any) {
  const getLast9 = (num: any) => num?.toString().slice(-9);

  const getPartyInfo = (number: any) => {
    const phoneLength = number?.toString().length || 0;

    let display = '';
    let contactId: string | null = null;

    if (phoneLength < 5 && call.user) {
      display = `${call.user.firstName || ''} ${call.user.lastName || ''}`.trim();
    } else if (getLast9(number) === getLast9(call.contact.phone)) {
      display = `${call.contact.firstName || ''} ${call.contact.lastName || ''}`.trim();

      if (!display) {
        if (phoneLength < 5 && call.user) {
          display = `${call.user.firstName || ''} ${call.user.lastName || ''}`.trim();
        } else {
          display = call.contact.phone || '';
        }
      }

      contactId = call.contact.id;
    }

    if (!display) {
      display = number;
    }

    return {
      number,
      display,
      contactId,
      numberView: /^\d+$/.test(display),
    };
  };

  return {
    from: getPartyInfo(call.source),
    to: getPartyInfo(call.destination),
  };
}

/**
 * Convert conversation API response to table row format
 */
export function convertConversationToTableRow(conversation: any) {
  const {
    id,
    createdAt,
    updatedAt,
    contact,
    status,
    outbound,
    inbound,
    total,
    channel,
    assignedUser,
    assignedTeam,
  } = conversation;

  return {
    date: createdAt,
    conversationId: id,
    createdTime: createdAt,
    lastModified: updatedAt,
    receivedMessages: inbound || 0,
    totalMessages: total || 0,
    sentMessages: outbound || 0,
    assignTo: assignedUser?.name || assignedTeam?.name || '',
    status: status || '-',
    channel: channel?.channelName || '-',
    contactName: contact ? `${contact.firstName || ''} ${contact.lastName || ''}`.trim() : '-',
    channelType: channel?.channelType || '-',
    accountName: contact?.company?.name || '',
  };
}

/**
 * Configuration for chart series mapping
 */
export interface ChartSeriesConfig {
  dataKey: string;
  labelKey: string;
}

/**
 * Generic function to transform API data into chart series format
 */
export function transformToChartSeries(
  data: any[],
  timeDuration: string | null,
  months: string[],
  t: any,
  filterName: any,
  seriesConfigs: ChartSeriesConfig[]
) {
  const categories: string[] = [];
  const seriesData: Record<string, number[]> = {};

  seriesConfigs.forEach((config) => {
    seriesData[config.dataKey] = [];
  });

  for (const item of data) {
    categories.push(
      formatDate({
        dateString: item.date || item.hour,
        type: (timeDuration as 'hours' | 'date' | 'month') || 'date',
        months,
      })
    );

    seriesConfigs.forEach((config) => {
      seriesData[config.dataKey].push(item?.[config.dataKey] || 0);
    });
  }

  return {
    series: [
      {
        name: filterName,
        categories,
        data: seriesConfigs.map((config) => ({
          name: t(config.labelKey),
          data: seriesData[config.dataKey],
          group: 'apexcharts-axis-0',
        })),
      },
    ],
  };
}

/**
 * Generate chart data for Message Report (Message Type)
 */
export function generateMesssageTypeData(
  data: any,
  timeDuration: any,
  months: string[],
  t: any,
  filter: any
) {
  const configs: ChartSeriesConfig[] = [
    { dataKey: 'inbound', labelKey: 'MSG_RECEIVED' },
    { dataKey: 'outbound', labelKey: 'MSG_SENT' },
  ];

  return transformToChartSeries(data, timeDuration, months, t, filter, configs);
}

/**
 * Generate chart data for Message Report (Channel Type)
 */
const channelKeys = {
  WHATSAPP: 'whatsapp',
  LIVE_CHAT: 'live_chat',
  EMAIL: 'email',
  INSTAGRAM: 'instagram',
  MESSENGER: 'messenger',
  LINE: 'line',
  SMS: 'sms',
};

export function generateChannelTypeData(
  data: any,
  timeDuration: any,
  months: string[],
  t: any,
  filter: any
) {
  const configs: ChartSeriesConfig[] = Object.entries(channelKeys).map(([labelKey, dataKey]) => ({
    dataKey,
    labelKey,
  }));

  return transformToChartSeries(data, timeDuration, months, t, filter, configs);
}

/**
 * Generate chart data for Conversation Report
 */
export function generateConvsersationTypeData(
  data: any,
  timeDuration: any,
  months: string[],
  t: any,
  filter: any
) {
  const configs: ChartSeriesConfig[] = [
    { dataKey: 'total', labelKey: 'TOTAL' },
    { dataKey: 'openConversation', labelKey: 'OPEN_CONVERSATION' },
    { dataKey: 'closeConversation', labelKey: 'CLOSE_CONVERSATION' },
  ];

  return transformToChartSeries(data, timeDuration, months, t, filter, configs);
}

/**
 * Filter active channels based on count
 */
export function filterActiveChannels(countsArray: any, channelsArray: any) {
  // Defensive checks to prevent errors when data is undefined or not an array
  if (
    !countsArray ||
    !Array.isArray(countsArray) ||
    !channelsArray ||
    !Array.isArray(channelsArray)
  ) {
    return channelsArray || [];
  }

  const activeTypes = new Set(
    countsArray.filter((item: any) => item._count > 0).map((item: any) => item.channelType)
  );

  return channelsArray.filter((channel: any) => activeTypes.has(channel.value));
}

/**
 * Get localized month labels
 */
export const getMonthLabels = (t: any) => [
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
