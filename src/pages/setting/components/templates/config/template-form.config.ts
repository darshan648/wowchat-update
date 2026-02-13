import { type FormSection } from 'src/types/form-config.types';

export const templateFormConfig: FormSection[] = [
  {
    fields: [
      {
        name: 'templateName',
        label: 'NAME',
        type: 'text',
        required: true,
        placeholder: 'ENTER_TEMPLATE_NAME',
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'templateMsg',
        label: 'MESSAGE',
        type: 'editor',
        required: true,
        gridSize: { xs: 12, md: 12 },
      },
    ],
  },
];
