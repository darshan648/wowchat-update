import type { FormSection } from 'src/types/form-config.types';

import { _statusOptions, _priorityOptions } from 'src/utils/constants';

// ----------------------------------------------------------------------

export const ticketFormConfig: FormSection[] = [
  {
    fields: [
      {
        name: 'title',
        label: 'TITLE',
        type: 'text',
        placeholder: 'ENTER_TITLE',
        required: true,
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'contactId',
        label: 'CONTACT_NAME',
        type: 'custom',
        placeholder: 'SEARCH_CONTACT',
        required: true,
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'assignUsers',
        label: 'ASSIGNED_TO',
        type: 'multiAssign',
        placeholder: 'SELECT_RECIPIENTS',
        required: true,
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'priority',
        label: 'PRIORITY',
        type: 'select',
        placeholder: 'SELECT_PRIORITY',
        required: true,
        options: _priorityOptions,
        gridSize: { xs: 12, md: 6 },
      },
      {
        name: 'status',
        label: 'STATUS',
        type: 'select',
        placeholder: 'SELECT_STATUS',
        required: true,
        options: _statusOptions,
        gridSize: { xs: 12, md: 6 },
      },
      {
        name: 'description',
        label: 'DESCRIPTION',
        type: 'editor',
        placeholder: 'ENTER_DESCRIPTION',
        required: true,
        gridSize: { xs: 12, md: 12 },
      },
    ],
  },
];
