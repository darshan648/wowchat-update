import type { TableHeadCellProps } from 'src/components/table';

import { modifiedTypes, getDropdownOptions } from 'src/utils/constants';

/**
 * Table column definitions organized by module
 *
 * This file centralizes all TABLE_HEAD configurations to eliminate duplication
 * across list hooks. Each function takes a translation function and returns
 * the column configuration for that module.
 */

/**
 * Custom Field table columns
 */
export function getCustomFieldColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'label',
      label: t('LABEL'),
      width: 200,
      isDisable: true,
      filterable: true,
      type: modifiedTypes.text,
    },
    { id: 'description', label: t('DESCRIPTION'), width: 200 },
    { id: 'type', label: t('TYPE'), width: 200 },
    { id: 'isVisible', label: t('VISIBILITY'), width: 200 },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 200,
      filterable: true,
      type: modifiedTypes.dateTime,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 200,
      filterable: true,
      type: modifiedTypes.dateTime,
    },
    { id: 'action', label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * Custom Label table columns
 */
export function getCustomLabelColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'labelName',
      label: t('NAME'),
      width: 200,
      isDisable: true,
      filterable: true,
      type: modifiedTypes.text,
    },
    {
      id: 'labelColor',
      label: t('COLOR'),
      width: 100,
    },
    {
      id: 'labelDescription',
      label: t('DESCRIPTION'),
      width: 200,
    },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.dateTime,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.dateTime,
    },
    { id: 'action', label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * Team table columns
 */
export function getTeamColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'teamName',
      label: t('TEAM_NAME'),
      width: 300,
      isDisable: true,
      type: modifiedTypes.text,
    },
    { id: 'noOfUsers', label: t('NO_OF_USERS'), width: 100 },
    {
      id: 'status',
      label: t('STATUS'),
      width: 100,
      filterable: true,
      type: modifiedTypes.select,
      options: [], // Will be populated by the hook
    },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.date,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.date,
    },
    { id: 'action', label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * Campaign table columns
 */
export function getCampaignColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'title',
      label: t('CAMPAIGN_NAME'),
      width: 250,
      filterable: true,
      isDisable: true,
      type: modifiedTypes.text,
    },
    {
      id: 'status',
      label: t('CAMPAIGN_STATUS'),
      width: 200,
      filterable: true,
      type: modifiedTypes.select,
      options: [], // Will be populated by the hook
    },
    { id: 'assignUserListName', label: t('CREATED_BY'), width: 180 },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.date,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.date,
    },
    { id: 'action', label: t('ACTION'), width: 150 },
  ];
}

/**
 * Channel table columns
 */
export function getChannelColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'channelName',
      label: t('CHANNEL_NAME'),
      width: 300,
      filterable: true,
      isDisable: true,
      type: modifiedTypes.text,
    },
    { id: 'channelConfig', label: t('CHANNEL_CONFIG'), width: 300 },
    { id: 'assignUserListName', label: t('ASSIGNED_TO'), width: 200 },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 240,
      filterable: true,
      type: modifiedTypes.date,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 240,
      filterable: true,
      type: modifiedTypes.date,
    },
    { id: 'action', label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * DID table columns
 */
export function getDidColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'didNo',
      label: t('DID_NUMBER'),
      width: 100,
      isDisable: true,
      type: modifiedTypes.text,
    },
    { id: 'team', label: t('TEAM'), width: 100, type: modifiedTypes.text },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 100,
      type: modifiedTypes.date,
      filterable: true,
    },
    { id: 'status', label: t('STATUS'), width: 100, type: modifiedTypes.text },
    { id: 'action', label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * Discount/Billing table columns
 */
export function getDiscountColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'bill_name',
      label: t('NAME'),
      width: 200,
      filterable: true,
      isDisable: true,
      type: modifiedTypes.text,
    },
    { id: 'bill_status', label: t('STATUS'), width: 120, type: modifiedTypes.text },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.date,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.date,
    },
    { id: 'action', label: t('ACTIONS'), width: 120 },
  ];
}

/**
 * Webhook table columns
 */
export function getWebhookColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'name',
      label: t('NAME'),
      width: 200,
      filterable: true,
      isDisable: true,
      type: modifiedTypes.text,
    },
    { id: 'url', label: t('WEBHOOK_ENDPOINT'), width: 400 },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.dateTime,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.dateTime,
    },
    { id: 'action', label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * Account table columns
 */
export function getAccountColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'name',
      type: modifiedTypes.text,
      label: t('ACCOUNT_NAME'),
      width: 200,
      filterable: true,
      isDisable: true,
    },
    {
      id: 'website',
      type: modifiedTypes.text,
      label: t('WEBSITE'),
      width: 200,
      filterable: true,
    },
    {
      id: 'email',
      type: modifiedTypes.text,
      label: t('EMAIL'),
      width: 200,
      filterable: true,
    },
    {
      id: 'phone',
      type: modifiedTypes.text,
      label: t('PHONE_NUM'),
      width: 200,
      filterable: true,
    },
    { id: 'address', type: modifiedTypes.text, label: t('ADDRESS'), width: 200 },
    {
      id: 'assignUserListName',
      type: modifiedTypes.custom,
      label: t('ASSIGNED_TO'),
      width: 150,
    },
    {
      id: 'createdAt',
      type: modifiedTypes.dateTime,
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
    },
    {
      id: 'updatedAt',
      type: modifiedTypes.dateTime,
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
    },
    {
      id: 'country',
      type: modifiedTypes.text,
      label: t('COUNTRY'),
      width: 100,
      filterable: true,
    },
    { id: 'action', type: modifiedTypes.action, label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * Contact table columns
 */
export function getContactColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'firstName',
      type: modifiedTypes.text,
      label: t('FIRST_NAME'),
      width: 200,
      filterable: true,
      isDisable: true,
    },
    {
      id: 'lastName',
      type: modifiedTypes.text,
      label: t('LAST_NAME'),
      width: 200,
      filterable: true,
    },
    {
      id: 'phone',
      type: modifiedTypes.text,
      label: t('CONTACT_NUM'),
      width: 200,
      filterable: true,
    },
    { id: 'email', type: modifiedTypes.text, label: t('EMAIL'), width: 200 },
    {
      id: 'accountName',
      type: modifiedTypes.custom,
      label: t('ACCOUNT_NAME'),
      width: 180,
    },
    {
      id: 'assignUserListName',
      type: modifiedTypes.custom,
      label: t('ASSIGNED_TO'),
      width: 100,
    },
    {
      id: 'lifecycleStage',
      type: modifiedTypes.custom,
      label: t('LIFECYCLE'),
      filterable: true,
      options: [],
    },
    {
      id: 'createdAt',
      type: modifiedTypes.dateTime,
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
    },
    {
      id: 'updatedAt',
      type: modifiedTypes.dateTime,
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
    },
    {
      id: 'labels',
      type: modifiedTypes.custom,
      label: t('LABELS'),
      width: 200,
      filterable: true,
    },
    { id: 'action', type: modifiedTypes.action, label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * Ticket table columns
 */
export function getTicketColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'ticketNo',
      type: modifiedTypes.text,
      label: t('TICKET_NO'),
      width: 100,
      filterable: true,
      isDisable: true,
    },
    {
      id: 'title',
      type: modifiedTypes.text,
      label: t('TITLE'),
      width: 200,
      filterable: true,
    },
    {
      id: 'status',
      type: modifiedTypes.select,
      options: getDropdownOptions(t).TICKET.status,
      label: t('STATUS'),
      width: 100,
      filterable: true,
    },
    {
      id: 'priority',
      type: modifiedTypes.select,
      options: getDropdownOptions(t).TICKET.priority,
      label: t('PRIORITY'),
      width: 100,
      filterable: true,
    },
    {
      id: 'contactId',
      type: modifiedTypes.text,
      label: t('CONTACT_NAME'),
      width: 100,
      filterable: true,
    },
    {
      id: 'accountName',
      type: modifiedTypes.text,
      label: t('ACCOUNT_NAME'),
      width: 100,
      filterable: true,
    },
    {
      id: 'assignUserListName',
      type: modifiedTypes.text,
      label: t('ASSIGNED_TO'),
      width: 100,
    },
    {
      id: 'createdAt',
      type: modifiedTypes.dateTime,
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
    },
    {
      id: 'updatedAt',
      type: modifiedTypes.dateTime,
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
    },
    { id: 'action', type: modifiedTypes.action, label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * User table columns
 */
export function getUserColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'userName',
      label: t('NAME'),
      width: 500,
      filterable: true,
      isDisable: true,
      type: modifiedTypes.text,
    },
    { id: 'role', label: t('ROLE'), width: 150 },
    { id: 'reportToUser', label: t('REPORTING_TO'), width: 150 },
    {
      id: 'status',
      label: t('STATUS'),
      width: 150,
      filterable: true,
      type: modifiedTypes.select,
      options: getDropdownOptions(t).user.status,
    },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.dateTime,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.dateTime,
    },
    { id: 'resendMail', label: t('ACTIONS'), width: 100, type: modifiedTypes.action },
  ];
}

/**
 * Tenant table columns
 */
export function getTenantColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'name',
      label: t('ORG_NAME'),
      width: 200,
      filterable: true,
      isDisable: true,
      type: modifiedTypes.text,
    },
    { id: 'regNumber', label: t('CR_NUMBER'), width: 150 },
    { id: 'supportEmail', label: t('SUPPORT_EMAIL'), width: 200 },
    {
      id: 'status',
      label: t('STATUS'),
      width: 100,
      type: modifiedTypes.select,
      filterable: true,
      options: getDropdownOptions(t).user.status,
    },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.dateTime,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.dateTime,
    },
    { id: 'action', label: t('ACTIONS'), width: 100, type: modifiedTypes.action },
  ];
}

/**
 * Line Template table columns
 */
export function getLineTemplateColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'templateName',
      label: t('TEMPLATE_NAME'),
      width: 200,
      filterable: true,
      isDisable: true,
      type: modifiedTypes.text,
    },
    { id: 'templateType', label: t('TEMPLATE_TYPE'), width: 150, type: modifiedTypes.text },
    {
      id: 'status',
      label: t('STATUS'),
      width: 100,
      filterable: true,
      type: modifiedTypes.select,
      options: getDropdownOptions(t).team.status,
    },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.date,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.date,
    },
    { id: 'previewAction', label: t('ACTIONS'), width: 100, type: modifiedTypes.action },
  ];
}

/**
 * WhatsApp Template table columns
 */
export function getWhatsAppTemplateColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'templateName',
      label: t('TEMPLATE_NAME'),
      width: 150,
      filterable: true,
      isDisable: true,
      type: modifiedTypes.text,
    },
    {
      id: 'channelname',
      label: t('CHANNEL_NAME'),
      width: 150,
      filterable: true,
      type: modifiedTypes.text,
    },
    { id: 'status', label: t('STATUS'), width: 100, filterable: true, type: modifiedTypes.text },
    {
      id: 'createdAt',
      label: t('CREATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.date,
    },
    {
      id: 'updatedAt',
      label: t('UPDATED_DATE'),
      width: 100,
      filterable: true,
      type: modifiedTypes.date,
    },
    { id: 'previewAction', label: t('ACTIONS'), width: 100, type: modifiedTypes.action },
  ];
}

/**
 * Invoice table columns
 */
export function getInvoiceColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    { id: 'id', label: t('INVOICE_ID'), width: 220, isDisable: true, type: modifiedTypes.text },
    { id: 'total', label: t('AMOUNT'), width: 160, type: modifiedTypes.text },
    { id: 'amount_due', label: t('AMOUNT_DUE'), width: 160, type: modifiedTypes.text },
    { id: 'date', label: t('ISSUED_DATE'), width: 180, type: modifiedTypes.date },
    { id: 'due_date', label: t('DUE_DATE'), width: 180, type: modifiedTypes.date },
    { id: 'status', label: t('STATUS'), width: 140, type: modifiedTypes.text },
    { id: 'currency_code', label: t('CURRENCY'), width: 120, type: modifiedTypes.text },
    { id: 'invoiceUtils', label: '', width: 50, type: modifiedTypes.action },
  ];
}

/**
 * Call Log table columns
 */
export function getCallLogColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    {
      id: 'callDateTs',
      label: t('CALL_DATE'),
      width: 150,
      filterable: true,
      isDisable: true,
      type: modifiedTypes.dateTime,
    },
    {
      id: 'source',
      label: t('FROM'),
      width: 100,
      filterable: true,
      isDisable: true,
      type: modifiedTypes.text,
    },
    { id: 'destination', label: t('TO'), width: 100, filterable: true, type: modifiedTypes.text },
    {
      id: 'direction',
      label: t('DIRECTION'),
      width: 100,
      filterable: true,
      type: modifiedTypes.select,
      options: getDropdownOptions(t).call.direction,
    },
    {
      id: 'status',
      label: t('STATUS'),
      width: 100,
      filterable: true,
      type: modifiedTypes.select,
      options: getDropdownOptions(t).call.status,
    },
    { id: 'duration', label: t('DURATION'), width: 100 },
    { id: 'billSec', label: t('TALK_TIME'), width: 100 },
    { id: 'playRecording', label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * Conversation Report table columns
 */
export function getConversationReportColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    { id: 'createdTime', label: t('CREATED_TIME'), width: 150, filterable: true, type: modifiedTypes.dateTime },
    { id: 'lastModified', label: t('LAST_MODIFIED'), width: 150, filterable: true, type: modifiedTypes.dateTime },
    { id: 'conversationId', label: t('CONVERSATION_ID'), width: 180, filterable: false },
    { id: 'contactName', label: t('CONTACT_NAME'), width: 160, filterable: true, type: modifiedTypes.text },
    { id: 'accountName', label: t('ACCOUNT_NAME'), width: 160, filterable: true, type: modifiedTypes.text },
    { id: 'channel', label: t('CHANNEL_NAME'), width: 120, filterable: true, isDisable: true, type: modifiedTypes.text },
    { id: 'channelType', label: t('CHANNEL_TYPE'), width: 160, filterable: true, type: modifiedTypes.select, options: getDropdownOptions(t).conversation.channelType },
    { id: 'status', label: t('STATUS'), width: 120, filterable: true, type: modifiedTypes.select, options: getDropdownOptions(t).conversation.status },
    { id: 'totalMessages', label: t('TOTAL_MESSAGES'), width: 160, filterable: true, type: modifiedTypes.text },
    { id: 'receivedMessages', label: t('RECEIVED_MESSAGES'), width: 180, filterable: true, type: modifiedTypes.text },
    { id: 'sentMessages', label: t('SENT_MESSAGES'), width: 160, filterable: true, type: modifiedTypes.text },
    { id: 'assignTo', label: t('ASSIGN_TO'), width: 140, filterable: true, type: modifiedTypes.text },
  ];
}

/**
 * Template (SMS/Generic) table columns
 */
export function getTemplateColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    { id: 'templateName', label: t('NAME'), width: 100, isDisable: true },
    { id: 'templateMsg', label: t('MESSAGE'), width: 300 },
    { id: 'action', label: t('ACTIONS'), width: 100 },
  ];
}

/**
 * Subscription Addon table columns
 */
export function getSubscriptionAddonColumns(t: (key: string) => string): TableHeadCellProps[] {
  return [
    { id: 'addonName', label: t('NAME'), width: 800, isDisable: true },
    { id: 'unit_price', label: t('UNIT_PRICE'), width: 100 },
    { id: 'quantity', label: t('QUANTITY'), width: 100 },
    { id: 'amount', label: t('AMOUNT'), width: 100 },
  ];
}
