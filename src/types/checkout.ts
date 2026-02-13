import type { IAddressItem } from './common';

// ----------------------------------------------------------------------

export type ICheckoutItem = {
  id: string;
  name: string;
  size: string;
  price: number;
  coverUrl: string;
  colors: string[];
  quantity: number;
  available: number;
  subtotal?: number;
};

export type ICheckoutDeliveryOption = {
  label: string;
  value: number;
  description: string;
};

export type ICheckoutPaymentOption = {
  value: string;
  label: string;
  description: string;
};

export type ICheckoutCardOption = {
  value: string;
  label: string;
};

export type ICheckoutState = {
  total: number;
  subtotal: number;
  discount: number;
  shipping: number;
  totalItems: number;
  items: ICheckoutItem[];
  billing: IAddressItem | null;
  campaignform: {
    name: string;
    channel: string;
    campaignType?: string;
  };
  selectedTemplate?: any;
  selectedContacts?: any;
  campaignDate?: any;
  campaignType?: any;
  templateVariables?: any;
  isEdit?: boolean;
  campaignId?: string;
  selectAllFilter?: any;
  currentTableFilter?: any;
};

export type FacebookDetail = {
  main_token: '';
};

export type LineDetail = {
  lineChannelName: string;
  lineChannelId: string;
  lineChannelSecret: string;
  channelCreated: boolean;
};

export type SmtpSettings = {
  smtpEnabled: boolean;
  smtpAddress: string;
  smtpPort: number;
  smtpLogin: string;
  smtpPassword: string;
  smtpDomain: string;
};

export type ImapSettings = {
  imapEnabled: boolean;
  imapAddress: string;
  imapPort: number;
  imapLogin: string;
  imapPassword: string;
  imapEnableSsl: boolean;
};

export type IChannelState = {
  channelType: string;
  channelName: string;
  whatsappPin: string;
  assignUsers: any[];
  assignedType: string;
  facebookDetails: FacebookDetail;
  lineDetails: LineDetail;
  // EMAIL
  emailProviderType: string;
  emailChannelDtls: {
    channelName: string;
    email: string;
  };
  googleEmailDetails: { code: string };
  microsoftEmailDetails: { code: string };
  microsoftTeamsDetails: { code: string };
  LiveChatDeatil: {
    websiteName: string;
    websiteDomin: string;
    widgetColor: string;
    welcomeTitle: string;
    welcomeTagline: string;
  };
  smtpDetails: SmtpSettings;
  imapDetails: ImapSettings;
  voiceCallDetails: {
    assignUsers: any;
    assignedType: string;
    didNum: string;
  };
  channelCreatedResponse: any;
  //SMS
  SMSProviderType: string;
  smsChannelDtls: {
    accountSid: string;
    authToken: string;
    srcNumber: string;
  };
  telegramBotToken: string;
};

export type CheckoutContextValue = {
  loading: boolean;
  completed: boolean;
  canReset: boolean;
  /********/
  state: ICheckoutState;
  setState: (updateValue: Partial<ICheckoutState>) => void;
  setField: (name: keyof ICheckoutState, updateValue: ICheckoutState[keyof ICheckoutState]) => void;
  handleStepHeader?: () => void;
  /********/
  steps: string[];
  activeStep: number | null;
  onChangeStep: (type: 'back' | 'next' | 'go', step?: number) => void;
  /********/
  onChangeItemQuantity: (itemId: string, quantity: number) => void;
  /********/
  onResetCart: () => void;
  onAddToCart: (newItem: ICheckoutItem) => void;
  onDeleteCartItem: (itemId: string) => void;
  onApplyDiscount: (discount: number) => void;
  onApplyShipping: (discount: number) => void;
  onCreateBillingAddress: (address: IAddressItem) => void;
  onTamplateSelect?: (tamplate: any) => void;
  onContactSelect?: (contacts: any) => void;
  onDateSelect?: (date: any) => void;
  isCreating?: boolean;
  isUpdating?: boolean;
};

export type stepHeader = {
  header: string;
  description: string;
};

export type ChannelContextValue = {
  // loading: boolean;
  completed: boolean;
  canReset: boolean;
  /********/
  state: IChannelState;
  setState: (updateValue: Partial<IChannelState>) => void;
  setField: (name: keyof IChannelState, updateValue: IChannelState[keyof IChannelState]) => void;
  /********/
  steps: stepHeader[];
  activeStep: number | null;
  onChangeStep: (type: 'back' | 'next' | 'go', step?: number) => void;
  /********/
  onSelectChannel: (id: string) => void;
  handleAddUser: (value: any) => void;
  handleAddUserType: (value: string) => void;
  handleChannelName: (value: string) => void;
  handleWhatsappPin: (value: string) => void;
  handleFaceBookDeteail: (value: any) => void;
  handleLineDetail: (value: any) => void;
  handleStepHeader: () => void;
  // EMAIL
  onSelectEmailProvider: (id: string) => void;
  handleEmailChannelDtls: (value: { channelName: string; email: string }) => void;
  handleGoogleDetail: (value: string) => void;
  handleMicrosoftDetail: (value: string) => void;
  handleLiveChatChannelDtls: (value: {
    websiteDomin: '';
    websiteName: '';
    widgetColor: '';
    welcomeTitle: '';
    welcomeTagline: '';
  }) => void;
  handleOnChannelCreated: (value: any) => void;
  handleSMTPDetails: (value: SmtpSettings) => void;
  handleIMAPDetails: (value: ImapSettings) => void;
  isLoading: boolean;
  //SMS
  onSMSProvider: (id: string) => void;
  handleSmsDetails: (value: {
    channelName: string;
    accountSid: string;
    authToken: string;
    srcNumber: string;
  }) => void;
  // telegram
  handleTelegramDetail: (value: string) => void;
  // msteams
  handleMicrosoftTeamsDetail: (value: string) => void;
};
