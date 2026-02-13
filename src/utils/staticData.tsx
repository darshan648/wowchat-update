import type { TFunction } from 'i18next';

export const options = [
  { label: 'Channel Type', value: 'channel_type' },
  { label: 'Message Type', value: 'message_type' },
];

export const getTimeRangeOptions = (t: TFunction) => [
  { label: t('TODAY'), startValue: 0, endValue: 0 },
  { label: t('YESTERDAY'), startValue: 1, endValue: 1 },
  { label: t('LAST_2_DAYS'), startValue: 2, endValue: 1 },
  { label: t('LAST_7_DAYS'), startValue: 7, endValue: 1 },
  { label: t('LAST_30_DAYS'), startValue: 30, endValue: 1 },
  { label: t('CUSTOM'), startValue: 'custom' },
];

export const getOtherFilterOptions = (t: TFunction) => [
  { label: t('CHANNEL_TYPE'), value: 'channel_type' },
  { label: t('CHANNEL_NAME'), value: 'channel' },
  { label: t('USER'), value: 'user' },
  { label: t('TEAMS'), value: 'teams' },
];

export const getChannelTypeOptions = (t: TFunction) => [
  {
    label: t('WHATSAPP'),
    value: 'WHATSAPP',
    id: 'WHATSAPP',
    icon: 'hugeicons:whatsapp-business',
  },
  {
    label: t('EMAIL'),
    value: 'EMAIL',
    id: 'EMAIL',
    icon: 'material-symbols:mail-outline-rounded',
  },
  {
    label: t('VOICE'),
    value: 'VOICE',
    id: 'VOICE',
    icon: 'ci:user-voice',
  },
  {
    label: t('LIVE_CHAT'),
    value: 'LIVE_CHAT',
    id: 'LIVE_CHAT',
    icon: 'material-symbols:video-chat-outline',
  },
  {
    label: t('INSTAGRAM'),
    value: 'INSTAGRAM',
    id: 'INSTAGRAM',
    icon: 'mdi:instagram',
  },
  {
    label: t('MESSENGER'),
    value: 'MESSENGER',
    id: 'MESSENGER',
    icon: 'mingcute:messenger-fill',
  },
  {
    label: t('LINE'),
    value: 'LINE',
    id: 'LINE',
    icon: 'mage:line',
  },
  {
    label: t('SMS'),
    value: 'SMS',
    id: 'SMS',
    icon: 'fa-solid:sms',
  },
];

export const getMonthLabels = (t: TFunction) => [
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
