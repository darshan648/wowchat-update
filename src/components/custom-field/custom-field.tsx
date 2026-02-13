import { MenuItem } from '@mui/material';

import { Field } from '../hook-form';

import type { IFieldItem } from './types';

interface IRenderFormFieldProps {
  field: IFieldItem;
}

export function CustomField({ field }: IRenderFormFieldProps) {
  const { name, label, type, options, isVisible, isDisabled, ...rest } = field;

  const isFieldVisible = isVisible === true || (isVisible as any) === 'Yes';

  if (!isFieldVisible) return null;

  switch (type) {
    case 'text':
      return <Field.Text name={name || ''} label={label || ''} disabled={isDisabled} fullWidth />;

    case 'number':
      return <Field.Number name={name || ''} label={label || ''} disabled={isDisabled} fullWidth />;

    case 'boolean': // CHECKBOX
      return <Field.Checkbox name={name || ''} label={label || ''} disabled={isDisabled} />;

    case 'select':
      return (
        <Field.Select name={name || ''} label={label || ''} disabled={isDisabled} fullWidth>
          {options.length > 0 ? (
            options.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled> No Option </MenuItem>
          )}
        </Field.Select>
      );

    case 'multiSelect':
      return (
        <Field.MultiSelect
          name={name || ''}
          label={label || ''}
          disabled={isDisabled}
          fullWidth
          chip // show selected values as chips
          options={options.map((option) => ({ label: option, value: option }))}
        />
      );

    default:
      return <Field.Text name={name || ''} label={label || ''} disabled={isDisabled} fullWidth />;
  }
}
