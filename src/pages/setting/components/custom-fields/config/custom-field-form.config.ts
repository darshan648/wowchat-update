import type { FormSection } from 'src/types/form-config.types';

import { _fieldTypes } from 'src/utils/constants';

// ----------------------------------------------------------------------

export const customFieldFormConfig: FormSection[] = [
  {
    fields: [
      {
        name: 'label',
        label: 'DISPLAY_NAME',
        type: 'text',
        placeholder: 'ENTER_DISPLAY_NAME',
        required: true,
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'description',
        label: 'DESCRIPTION',
        placeholder: 'ENTER_DESCRIPTION',
        type: 'text',
        required: true,
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'type',
        label: 'TYPE',
        type: 'select',
        required: true,
        options: _fieldTypes,
        gridSize: { xs: 12, md: 12 },
      },
      // Conditional fields (Regex)
      {
        name: 'toggleRegex',
        label: 'ENABLE_REGEX_VALIDATION',
        type: 'checkbox',
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'pattern',
        label: 'REGEX_PATTERN',
        type: 'text',
        gridSize: { xs: 12, md: 12 },
      },
      // Conditional fields (Options)
      {
        name: 'options',
        label: 'OPTIONS',
        placeholder: 'ADD_OPTIONS',
        type: 'autocomplete',
        gridSize: { xs: 12, md: 12 },
        componentProps: {
          multiple: true,
          freeSolo: true,
        },
      },
      // Checkboxes section
      {
        name: 'isRequired',
        label: 'REQUIRED',
        type: 'checkbox',
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'isVisible',
        label: 'SHOW_ON_FORM',
        type: 'checkbox',
        gridSize: { xs: 12, md: 12 },
      },
      {
        name: 'isDisabled',
        label: 'DISABLE_FIELD',
        type: 'checkbox',
        gridSize: { xs: 12, md: 12 },
      },
    ],
  },
];
