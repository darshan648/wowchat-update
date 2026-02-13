import type { FormSection } from 'src/types/form-config.types';

export const didManageFormConfig: FormSection[] = [
  {
    fields: [
      {
        name: 'DidType',
        label: 'DID_TYPE',
        type: 'select',
        required: true,
        options: [
          { label: 'Toll-Free', value: '011' },
          { label: 'Local', value: '9200' },
          { label: 'Unified Communications', value: '800' },
        ],
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'assignedId',
        label: 'ASSIGNED_TO',
        type: 'custom',
        required: true,
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'didNo',
        label: 'DID_NUMBER',
        type: 'text',
        disabled: true,
        gridSize: { xs: 12, md: 12 },
      },
    ],
  },
];
