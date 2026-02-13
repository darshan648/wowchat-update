import React, { useMemo } from 'react';

import { Box, InputAdornment } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Form, Field } from 'src/components/hook-form';
import { normalizeOptions } from 'src/components/custom-field/utils/normalize-options';

import { useEditableField } from './hooks/use-editable-field';
import { getCommonInputStyles } from './field-style-constants';
import { RenderEndAdornment } from './components/render-end-adornment';

interface FormMultiSelectFieldProps {
  name: string;
  label?: string;
  defaultValue?: string[];
  isDisabled?: boolean; // backend-driven lock
  isMandatory?: boolean;
  isEditable?: boolean; // permission/feature flag
  handleOnSubmit: (data: any) => Promise<boolean> | boolean;
  resolver?: any;
  options: ({ label: string; value: string | number } | string | number)[];
  placeholder?: string;
  chip?: boolean;
  checkbox?: boolean;
}

export const FormMultiSelectField: React.FC<FormMultiSelectFieldProps> = ({
  name,
  label = '',
  defaultValue = [],
  isDisabled = true,
  isMandatory = false,
  isEditable = true,
  handleOnSubmit = () => true,
  resolver,
  options,
  placeholder = 'Select options',
  chip = true,
  checkbox = false,
}) => {
  const { t } = useTranslate('translation');

  const { methods, isEditing, canEdit, onSubmit, handleClickEdit, handleClickClose } =
    useEditableField({
      name,
      label,
      defaultValue,
      isDisabled,
      isMandatory,
      isEditable,
      resolver,
      handleOnSubmit,
      validateEmpty: (value) => !value || (Array.isArray(value) && value.length === 0),
    });

  // Normalize options to consistent format (memoized)
  const normalizedOpts = useMemo(() => normalizeOptions(options as any, t), [options, t]);

  // Convert values to strings for Field.MultiSelect (memoized)
  const multiSelectOptions = useMemo(
    () =>
      normalizedOpts.map((opt) => ({
        ...opt,
        value: typeof opt.value === 'number' ? String(opt.value) : opt.value,
      })),
    [normalizedOpts]
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          // Mobile: Stack column, Desktop: Row
          flexDirection: { xs: 'column', sm: 'row' },
          // Mobile: Align buttons to right, Desktop: Center vertically
          alignItems: { xs: 'flex-end', sm: 'center' },
          justifyContent: 'space-between',
          gap: { xs: 1, sm: 0 },
          '&:hover .edit-icon-button': { display: 'inline-flex' },
        }}
        onDoubleClick={handleClickEdit}
      >
        <Field.MultiSelect
          name={name}
          placeholder={label}
          options={multiSelectOptions}
          chip={chip}
          checkbox={checkbox}
          disabled={isDisabled || !isEditing}
          slotProps={{
            inputLabel: { shrink: true },
          }}
          fullWidth
          sx={(theme) => ({
            width: '100%',
            ...(getCommonInputStyles(theme, isEditing) as object),
            '& .MuiOutlinedInput-root': {
              ...(getCommonInputStyles(theme, isEditing) as any)['& .MuiOutlinedInput-root'],
              '& .MuiInputBase-input': {
                ...(getCommonInputStyles(theme, isEditing) as any)['& .MuiOutlinedInput-root'][
                  '& .MuiInputBase-input'
                ],
                '&::placeholder': { opacity: 0.4, fontStyle: 'italic' },
              },
              '&.Mui-disabled': {
                WebkitTextFillColor: theme.palette.text.primary,
                color: theme.palette.text.primary,
                '& .MuiInputBase-input': {
                  WebkitTextFillColor: theme.palette.text.primary,
                  ...(isDisabled && { cursor: 'not-allowed' }),
                },
              },
              '& .MuiSelect-icon': { display: isEditing ? 'block' : 'none' },
            },
            '& .MuiChip-root': {
              maxWidth: '100%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              height: 24,
              fontSize: '0.75rem',
              fontWeight: theme.typography.fontWeightBold,
            },
          })}
        />

        <InputAdornment
          position="end"
          sx={{
            // Reset margin on mobile to ensure it sits flush to the right
            ml: { xs: 0, sm: 1 },
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <RenderEndAdornment
            name={name}
            canEdit={canEdit}
            isEditing={isEditing}
            handleClickEdit={handleClickEdit}
            handleClickClose={handleClickClose}
          />
        </InputAdornment>
      </Box>
    </Form>
  );
};
