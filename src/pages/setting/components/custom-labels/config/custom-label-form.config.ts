import { type FormSection } from 'src/types/form-config.types';

export const customLabelFormConfig: FormSection[] = [
  {
    fields: [
      {
        name: 'labelName',
        label: 'NAME',
        type: 'text',
        required: true,
        placeholder: 'ENTER_LABEL_NAME',
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'labelDescription',
        label: 'DESCRIPTION',
        type: 'text',
        required: false,
        placeholder: 'ENTER_LABEL_DESCRIPTION',
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'labelColor',
        label: 'LABEL_COLOR',
        type: 'color',
        required: true,
        gridSize: { xs: 12, md: 12 },
      },
    ],
  },
];
