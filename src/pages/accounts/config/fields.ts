import type { IFieldExtend } from 'src/components/details-page';

export const SINGLE_FLD_LIST = {
  assignUsers: [{ name: 'assignUsers', required: true }],
};

export type AccountSection = {
  key: string;
  titleKey: string;
  icon: string;
  fields: IFieldExtend[];
};

export const ACCOUNT_SECTIONS: AccountSection[] = [
  {
    key: 'contact',
    titleKey: 'CONTACT_INFORMATION',
    icon: 'mdi:contact-mail',
    fields: [
      {
        id: 'name',
        name: 'name',
        label: 'ACCOUNT_NAME',
        icon: 'icon-park-solid:edit-name',
        type: 'text',
        isRequired: true,
        options: [],
        isVisible: true,
        isDisabled: false,
        values: '',
      },
      {
        id: 'email',
        name: 'email',
        label: 'EMAIL',
        icon: 'fluent:mail-24-filled',
        type: 'text',
        isRequired: true,
        options: [],
        isVisible: true,
        isDisabled: false,
        values: '',
      },
      {
        id: 'phone',
        name: 'phone',
        label: 'PHONE_NUM',
        icon: 'solar:phone-bold',
        type: 'text',
        isRequired: true,
        options: [],
        isVisible: true,
        isDisabled: false,
        values: '',
      },
      {
        id: 'website',
        name: 'website',
        label: 'WEBSITE',
        icon: 'tabler:world',
        type: 'text',
        isRequired: false,
        options: [],
        isVisible: true,
        isDisabled: false,
        values: '',
      },
    ],
  },
  {
    key: 'address',
    titleKey: 'ADDRESS_INFORMATION',
    icon: 'mdi:map-marker',
    fields: [
      {
        id: 'address',
        name: 'address',
        label: 'ADDRESS',
        icon: 'mdi:map-marker',
        type: 'text',
        isRequired: false,
        options: [],
        isVisible: true,
        isDisabled: false,
        values: '',
      },
      {
        id: 'city',
        name: 'city',
        label: 'CITY',
        icon: 'mdi:city',
        type: 'text',
        isRequired: false,
        options: [],
        isVisible: true,
        isDisabled: false,
        values: '',
      },
      {
        id: 'pincode',
        name: 'pincode',
        label: 'PINCODE',
        icon: 'mdi:postage-stamp',
        type: 'text',
        isRequired: false,
        options: [],
        isVisible: true,
        isDisabled: false,
        values: '',
      },
      {
        id: 'country',
        name: 'country',
        label: 'COUNTRY',
        icon: 'mdi:earth',
        type: 'text',
        isRequired: false,
        options: [],
        isVisible: true,
        isDisabled: false,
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
    ],
  },
  {
    key: 'custom',
    titleKey: 'CUSTOM_FIELDS',
    icon: 'mdi:account-details-outline',
    fields: [],
  },
];
