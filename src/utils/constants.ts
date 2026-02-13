const templatesData = [
  {
    status: 'Approved',
    title: 'Template_1',
    message:
      'Hi [Name], \nThanks for reaching out! We’ve received your inquiry about [Product/Service]. Our team will review your request and get back to you within [X] hours.',
    additionalInfo: 'If you have any questions in the meantime, don’t hesitate to contact us!',
    timestamp: '12 Feb 2025 12:00 PM',
    mediatype: '',
  },
  {
    status: 'Approved',
    title: 'Template_2',
    message:
      'Hi [Name], \nThanks for reaching out! We’ve received your inquiry about [Product/Service]. Our team will review your request and get back to you within [X] hours.',
    additionalInfo: 'If you have any questions in the meantime, don’t hesitate to contact us!',
    timestamp: '12 Feb 2025 12:00 PM',
    mediatype: 'image',
  },
  {
    status: 'Approved',
    title: 'Template_3',
    message:
      'Hi [Name], \nThanks for reaching out! We’ve received your inquiry about [Product/Service]. Our team will review your request and get back to you within [X] hours.',
    additionalInfo: 'If you have any questions in the meantime, don’t hesitate to contact us!',
    timestamp: '12 Feb 2025 12:00 PM',
    mediatype: 'link',
  },
  {
    status: 'Approved',
    title: 'Template_4',
    message:
      'Hi [Name], \nThanks for reaching out! We’ve received your inquiry about [Product/Service]. Our team will review your request and get back to you within [X] hours.',
    additionalInfo: 'If you have any questions in the meantime, don’t hesitate to contact us!',
    timestamp: '12 Feb 2025 12:00 PM',
    mediatype: 'media',
  },
];

export const _teamStatus = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
];

export const _status = [`Open`, `Colsed`];

export const _userStatus = ['ACTIVE', 'INACTIVE'];

export const _businessIndustry = [
  { value: 'technology', label: 'TECHNOLOGY' },
  { value: 'healthcare', label: 'HEALTHCARE' },
  { value: 'finance', label: 'FINANCE' },
  { value: 'retail', label: 'RETAIL' },
  { value: 'manufacturing', label: 'MANUFACTURING' },
];

export const _companySize = [
  { value: '1-10', label: '1-10_EMPLOYEES' },
  { value: '11-50', label: '11-50_EMPLOYEES' },
  { value: '51-200', label: '51-200_EMPLOYEES' },
  { value: '201-500', label: '201-500_EMPLOYEES' },
  { value: '501-1000', label: '501-1000_EMPLOYEES' },
];

export const _templateList = templatesData.map((_, index) => ({
  ..._,
  id: index.toString(),
  templateName: _.title,
  templateMsg: _.message,
}));

export const _priorityOptions = [
  { label: 'LOW', value: 'low' },
  { label: 'NORMAL', value: 'normal' },
  { label: 'HIGH', value: 'high' },
];

export const _statusOptions = [
  { label: 'OPEN', value: 'open' },
  { label: 'IN_PROGRESS', value: 'in progress' },
  { label: 'ON_HOLD', value: 'on hold' },
  { label: 'COMPLETED', value: 'completed' },
];

export const channelStep1Data = (t: any) => [
  {
    channel_name: t('WHATSAPP_BUSINESS'),
    value: 'WHATSAPP',
    icon: '/assets/icons/navbar/ic-variance-whatsapp-business.svg',
    description: t('WHATSAPP_DESCRIPTION'),
    category: 'MESSAGING',
  },
  {
    channel_name: t('EMAIL'),
    value: 'EMAIL',
    icon: '/assets/icons/navbar/ic-variance-mail.svg',
    description: t('EMAIL_DESCRIPTION'),
    category: 'MESSAGING',
  },
  {
    channel_name: t('LIVE_CHAT'),
    value: 'LIVE_CHAT',
    icon: '/assets/icons/navbar/ic-variance-livechat.svg',
    description: t('LIVE_CHAT_DESCRIPTION'),
    category: 'MESSAGING',
  },
  {
    channel_name: t('DID_VOICE'),
    value: 'VOICE',
    icon: '/assets/icons/navbar/ic-variance-voice.svg',
    description: t('VOICE_DESCRIPTION'),
    category: 'VOICE',
  },
  {
    channel_name: t('MESSENGER'),
    value: 'MESSENGER',
    icon: '/assets/icons/navbar/ic-variance-facebook.svg',
    description: t('MESSENGER_DESCRIPTION'),
    category: 'SOCIAL',
  },
  {
    channel_name: t('INSTAGRAM'),
    value: 'INSTAGRAM',
    icon: '/assets/icons/navbar/ic-variance-instagram.svg',
    description: t('INSTAGRAM_DESCRIPTION'),
    category: 'SOCIAL',
  },
  {
    channel_name: t('SMS'),
    value: 'SMS',
    icon: '/assets/icons/navbar/ic-variance-sms.svg',
    description: t('SMS_DESCRIPTION'),
    category: 'MESSAGING',
  },
  {
    channel_name: t('LINE'),
    value: 'LINE',
    icon: '/assets/icons/navbar/ic-variance-line.svg',
    description: t('LINE_DESCRIPTION'),
    category: 'SOCIAL',
  },
  {
    channel_name: t('TELEGRAM'),
    value: 'TELEGRAM',
    icon: '/assets/icons/navbar/ic-variance-telegram.svg',
    description: t('TELEGRAM_DESCRIPTION'),
    category: 'SOCIAL',
  },
  {
    channel_name: t('TEAMS'),
    value: 'MICROSOFTTEAMS',
    icon: '/assets/icons/navbar/ic-variance-teams.svg',
    description: t('TEAMS_DESCRIPTION'),
  },
];

export const emailStep1Data = (t: any) => [
  {
    channel_name: t('MICROSOFT'),
    value: 'microsoft',
    icon: '/assets/icons/navbar/ic-microsoft.svg',
    description: t('CONNECT_WITH_MICROSOFT_ACCOUNT'), // example description
    isPopular: true, // popular provider
  },
  {
    channel_name: t('GOOGLE'),
    value: 'google',
    icon: '/assets/icons/navbar/ic-gmail.svg',
    description: t('CONNECT_WITH_GOOGLE_ACCOUNT'),
    isPopular: true,
  },
  {
    channel_name: t('OTHER_PROVIDERS'),
    value: 'other_provider',
    icon: '/assets/icons/navbar/ic-mail.svg',
    description: t('CONNECT_WITH_OTHER_EMAIL_PROVIDER'),
    isPopular: false,
  },
];

export const smsStep1Data = (t: any) => [
  {
    channel_name: t('TWILIO'),
    value: 'twilio',
    icon: '/assets/icons/navbar/ic-twilio.svg',
    description: t(
      'Global cloud communications platform with robust APIs, high deliverability rates, and comprehensive developer tools for scalable messaging solutions.'
    ),
  },
  {
    channel_name: t('PLIVO'),
    value: 'plivo',
    icon: '/assets/icons/navbar/ic-plivo.svg',
    description: t(
      'Voice and SMS API platform offering flexible pricing, powerful features, and reliable infrastructure for business communications worldwide.'
    ),
  },
];

// Custom Fields Constants
export const _fieldTypeEnum = {
  TEXT: 'text',
  NUMBER: 'number',
  SELECT: 'select',
  MULTI_SELECT: 'multiSelect',
  CHECKBOX: 'boolean',
  DATE: 'date',
  TIME: 'time',
  DATETIME: 'dateTime',
  CUSTOM: 'custom',
  DYNAMIC_SELECT: 'dynamicSelect',
  MULTI_ASSIGN_SELECT: 'multiAssignSelect',
} as const;

export const _fieldTypes = Object.keys(_fieldTypeEnum).map((key) => ({
  value: _fieldTypeEnum[key as keyof typeof _fieldTypeEnum],
  label: key,
}));

export type FieldType = (typeof _fieldTypeEnum)[keyof typeof _fieldTypeEnum];

export const modifiedTypes = {
  text: 'text',
  number: 'text',
  select: 'select',
  multiSelect: 'multiSelect',
  boolean: 'boolean',
  date: 'date',
  time: 'time',
  dateTime: 'dateTime',
  custom: 'custom',
  action: 'action',
};

export const _dateFormats = [
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
  { value: 'YYYY/MM/DD', label: 'YYYY/MM/DD' },
];

export const _timeFormats = [
  { value: 'HH:mm', label: '24_HOUR_FORMAT' },
  { value: 'hh:mm A', label: '12_HOUR_FORMAT' },
];

export const _dateTimeFormats = [
  { value: 'MM/DD/YYYY HH:mm', label: 'MM/DD/YYYY_24_HOUR' },
  { value: 'MM/DD/YYYY hh:mm A', label: 'MM/DD/YYYY_12_HOUR' },
  { value: 'DD/MM/YYYY HH:mm', label: 'DD/MM/YYYY_24_HOUR' },
  { value: 'DD/MM/YYYY hh:mm A', label: 'DD/MM/YYYY_12_HOUR' },
  { value: 'YYYY/MM/DD HH:mm', label: 'YYYY/MM/DD_24_HOUR' },
  { value: 'YYYY/MM/DD hh:mm A', label: 'YYYY/MM/DD_12_HOUR' },
];

// Dropdown options with translation support
export const getDropdownOptions = (t: (key: string) => string) => ({
  TICKET: {
    status: [
      { label: t('OPEN'), value: 'open' },
      { label: t('IN_PROGRESS'), value: 'in progress' },
      { label: t('ON_HOLD'), value: 'on hold' },
      { label: t('COMPLETED'), value: 'completed' },
    ],
    priority: [
      { label: t('LOW'), value: 'low' },
      { label: t('NORMAL'), value: 'normal' },
      { label: t('HIGH'), value: 'high' },
    ],
  },
  CAMPAIGN: {
    status: [
      { label: t('CREATED'), value: 'created' },
      { label: t('RUNNING'), value: 'running' },
      { label: t('COMPLETED'), value: 'completed' },
    ],
  },
  TENANTS: {
    status: [],
  },
  call: {
    status: [
      { label: t('FAILED'), value: 'FAILED' },
      { label: t('ANSWERED'), value: 'ANSWERED' },
      { label: t('NO_ANSWER'), value: 'NO ANSWER' },
      { label: t('BUSY'), value: 'BUSY' },
      { label: t('CONGESTION'), value: 'CONGESTION' },
    ],
    direction: [
      { label: t('INTERNAL'), value: 'Internal' },
      { label: t('INCOMING'), value: 'Incoming' },
      { label: t('OUTGOING'), value: 'Outgoing' },
      { label: t('TRANSIT'), value: 'Transit' },
    ],
  },
  user: {
    status: [
      { label: t('ACTIVE'), value: 'ACTIVE' },
      { label: t('INACTIVE'), value: 'INACTIVE' },
    ],
  },
  team: {
    status: [
      { label: t('ACTIVE'), value: 'ACTIVE' },
      { label: t('INACTIVE'), value: 'INACTIVE' },
    ],
  },
  template: {
    status: [
      { label: t('APPROVED'), value: 'APPROVED' },
      { label: t('REJECTED'), value: 'REJECTED' },
    ],
  },
  conversation: {
    status: [
      { label: t('OPEN'), value: 'OPEN' },
      { label: t('CLOSE'), value: 'CLOSED' },
    ],
    channelType: [
      { label: t('WHATSAPP'), value: 'WHATSAPP' },
      { label: t('EMAIL'), value: 'EMAIL' },
      { label: t('LIVE_CHAT'), value: 'LIVE_CHAT' },
      { label: t('SMS'), value: 'SMS' },
      { label: t('LINE'), value: 'LINE' },
      { label: t('TELEGRAM'), value: 'TELEGRAM' },
      { label: t('TEAMS'), value: 'MICROSOFTTEAMS' },
    ],
  },
  inbox: {
    status: [
      { label: t('OPEN'), value: 'OPEN' },
      { label: t('CLOSE'), value: 'CLOSED' },
    ],
  },
});

// Helper for type inference if needed (optional)
// export type DropdownOptionsType = ReturnType<typeof getDropdownOptions>;
