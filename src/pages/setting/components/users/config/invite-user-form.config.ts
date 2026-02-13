import type { FormSection } from 'src/types/form-config.types';

export const inviteUserFormConfig: FormSection[] = [
  {
    fields: [
      {
        name: 'newUsers',
        label: '',
        type: 'custom',
        gridSize: { xs: 12, md: 12 },
      },
    ],
  },
];
