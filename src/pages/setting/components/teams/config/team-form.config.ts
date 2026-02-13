import type { FormSection } from 'src/types/form-config.types';

import { _teamStatus } from 'src/utils/constants';

import { MultiSelectAutocomplete } from 'src/pages/tickets/components/custom-multiSelect';

export const teamFormConfig: FormSection[] = [
  {
    fields: [
      {
        name: 'teamName',
        label: 'TEAM_NAME',
        type: 'text',
        required: true,
        placeholder: 'ENTER_TEAM_NAME',
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'status',
        label: 'STATUS',
        type: 'select',
        required: true,
        options: _teamStatus,
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'assignUsers',
        label: 'ASSIGNED_TO',
        type: 'multiAssign',
        required: true,
        component: MultiSelectAutocomplete,
        componentProps: {
          placeholder: 'RECIPIENTS',
          isOptionEqualToValue: (a: any, b: any) => a.id === b.id,
        },
        gridSize: { xs: 12, md: 12 },
      },
    ],
  },
];
