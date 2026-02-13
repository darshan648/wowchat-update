import type { IFieldExtend } from 'src/components/details-page';

import { _statusOptions, _priorityOptions } from 'src/utils/constants';

export const SINGLE_FLD_LIST = {
  status: [{ name: 'status', required: true }],
  assignUsers: [{ name: 'assignUsers', required: true }],
  priority: [{ name: 'priority', required: true }],
  contactId_singleField: [{ name: 'contactId_singleField', required: true }],
  createdAt: [{ name: 'createdAt', required: false }],
  description: [{ name: 'description', required: false }],
  companyId_singleField: [{ name: 'companyId_singleField', required: true }],
};

export type TicketSection = {
  key: string;
  titleKey: string;
  icon: string;
  fields: IFieldExtend[];
};

export const TICKET_SECTIONS: TicketSection[] = [
  {
    key: 'ticketInfo',
    titleKey: 'TICKET_DETAILS',
    icon: 'mdi:contact-mail',
    fields: [
      {
        id: 'status',
        name: 'status',
        label: 'STATUS',
        icon: 'fluent:status-12-filled',
        type: 'select',
        isRequired: true,
        options: _statusOptions,
        isVisible: true,
        isDisabled: false,
        values: '',
      },
      {
        id: 'priority',
        name: 'priority',
        label: 'PRIORITY',
        icon: 'ic:baseline-low-priority',
        type: 'select',
        isRequired: true,
        options: _priorityOptions,
        isVisible: true,
        isDisabled: false,
        values: '',
      },
      {
        id: 'createdAt',
        name: 'createdAt',
        label: 'CREATED_ON',
        icon: 'solar:calendar-bold',
        type: 'date',
        isRequired: false,
        options: [],
        isVisible: true,
        isDisabled: true,
        values: '',
      },
    ],
  },
  {
    key: 'assignment',
    titleKey: 'ASSIGNMENT_DETAILS',
    icon: 'mingcute:user-add-2-fill',
    fields: [
      {
        id: 'assignUsers',
        name: 'assignUsers',
        label: 'ASSIGNED_TO',
        icon: 'mingcute:user-add-2-fill',
        type: 'multiAssignSelect',
        isRequired: true,
        options: [],
        isVisible: true,
        isDisabled: false,
        values: [],
      },
      {
        id: 'contactId_singleField',
        name: 'contactId_singleField',
        label: 'CONTACT_NAME',
        icon: 'mdi:contact',
        type: 'dynamicSelect',
        isRequired: true,
        options: [],
        isVisible: true,
        isDisabled: false,
        values: '',
      },
      {
        id: 'companyId_singleField',
        name: 'companyId_singleField',
        label: 'ACCOUNT_NAME',
        icon: 'ic:outline-account-balance',
        type: 'dynamicSelect',
        isRequired: false,
        options: [],
        isVisible: true,
        isDisabled: true,
        values: '',
      },
    ],
  },
  {
    key: 'custom',
    titleKey: 'CUSTOM_FIELDS',
    icon: 'mdi:account-details-outline',
    fields: [],
  },
  {
    key: 'attachments',
    titleKey: 'ATTACHMENTS',
    icon: 'mdi:attachment',
    fields: [],
  },
];
