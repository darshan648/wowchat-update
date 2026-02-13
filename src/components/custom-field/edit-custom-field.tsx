import { zodResolver } from '@hookform/resolvers/zod';

import { dynamicShape } from 'src/utils/customFieldValidationSchema';

import { FormInputField } from '../singlefieldedit/form-input-text-field';
import { FormCheckBoxField } from '../singlefieldedit/form-checkbox-field';
import { FromDropdownField } from '../singlefieldedit/form-input-dropdown-field';
import { FormInputNumberField } from '../singlefieldedit/form-input-number-field';
import { FormAutoCompleteField } from '../singlefieldedit/form-autocomplete-field';
import { FormAssignField } from '../singlefieldedit/from-input-assign-multiselect-field';
import { FormMultiSelectField } from '../singlefieldedit/form-multi-select-dropdown-field';

import type { IEditCustomField } from './types';

export const EditCustomField: React.FC<IEditCustomField> = ({
  field,
  t,
  handleOnSubmit,
  onCallClick,
  isLink,
  rcdType,
}) => {
  const label = field.name.startsWith('cf_') ? field.label : t(field.label);

  switch (field.type) {
    case 'number': {
      return (
        <FormInputNumberField
          key={field.id}
          name={field.name}
          label={label}
          isEditable
          isDisabled={field.isDisabled}
          resolver={zodResolver(dynamicShape([{ ...field, label }], t))}
          handleOnSubmit={handleOnSubmit}
          defaultValue={(field.values as number) ?? 0}
        />
      );
    }
    case 'text': {
      return (
        <FormInputField
          key={field.id}
          name={field.name}
          label={label}
          isEditable
          isDisabled={field.isDisabled}
          resolver={zodResolver(dynamicShape([{ ...field, label }], t))}
          handleOnSubmit={handleOnSubmit}
          defaultValue={(field.values as string) ?? ''}
          type="text"
          {...(field.id === 'phone' ? { onPhoneFieldClick: onCallClick } : {})}
        />
      );
    }
    case 'select': {
      return (
        <FromDropdownField
          key={field.id}
          name={field.name}
          label={label}
          isEditable
          isDisabled={field.isDisabled}
          resolver={zodResolver(dynamicShape([{ ...field, label }], t))}
          handleOnSubmit={handleOnSubmit}
          defaultValue={(field.values as string | undefined) ?? ''}
          options={field.options}
        />
      );
    }
    case 'multiSelect': {
      return (
        <FormMultiSelectField
          key={field.id}
          name={field.name}
          label={label}
          isEditable
          isDisabled={field.isDisabled}
          resolver={zodResolver(dynamicShape([{ ...field, label }], t))}
          handleOnSubmit={handleOnSubmit}
          defaultValue={(field.values as string[]) ?? []}
          options={field.options}
        />
      );
    }
    case 'boolean': {
      return (
        <FormCheckBoxField
          key={field.id}
          name={field.name}
          label={label}
          isEditable
          isDisabled={field.isDisabled}
          resolver={zodResolver(dynamicShape([{ ...field, label }], t))}
          handleOnSubmit={handleOnSubmit}
          defaultValue={(field.values as boolean) ?? false}
        />
      );
    }
    case 'dynamicSelect': {
      return (
        <FormAutoCompleteField
          key={field.id}
          name={field.name}
          label={label}
          isEditable
          isDisabled={field.isDisabled}
          resolver={zodResolver(dynamicShape([{ ...field, label }], t))}
          handleOnSubmit={handleOnSubmit}
          defaultValue={field.values}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          isLink={isLink}
          rcdType={rcdType}
        />
      );
    }
    case 'multiAssignSelect': {
      return (
        <FormAssignField
          key={field.id}
          name={field.name}
          isEditable
          isDisabled={field.isDisabled}
          resolver={zodResolver(dynamicShape([{ ...field, label }], t))}
          handleOnSubmit={handleOnSubmit}
          defaultValue={field.values}
          isOptionEqualToValue={(a, b) => a.id === b.id}
        />
      );
    }
    default:
      return (
        <FormInputField
          key={field.id}
          name={field.name}
          label={label}
          isEditable
          isDisabled={field.isDisabled}
          resolver={zodResolver(dynamicShape([{ ...field, label }], t))}
          handleOnSubmit={handleOnSubmit}
          defaultValue={(field.values as string) ?? ''}
          type="text"
        />
      );
  }
};
