import type { SelectProps } from '@mui/material';

import React, { useMemo } from 'react';

import { Box, MenuItem, InputAdornment } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Form, Field } from 'src/components/hook-form';
import { normalizeOptions } from 'src/components/custom-field/utils/normalize-options';

import { useEditableField } from './hooks/use-editable-field';
import { getCommonInputStyles } from './field-style-constants';
import { RenderEndAdornment } from './components/render-end-adornment';

interface FormInputFieldProps {
  name: string;
  label?: string;
  defaultValue?: string;
  isDisabled?: boolean; // backend-driven lock
  isMandatory?: boolean;
  isEditable?: boolean; // permission/feature flag
  handleOnSubmit: (data: any) => Promise<boolean> | boolean;
  resolver?: any;
  options: { label: string; value: string | number }[] | (string | number)[];
  placeholder?: string;
  size?: 'small' | 'medium';
}

export const FromDropdownField: React.FC<FormInputFieldProps> = ({
  name,
  label = '',
  defaultValue = '',
  isDisabled = false,
  isMandatory = false,
  isEditable = true,
  handleOnSubmit = () => true,
  resolver,
  options = [],
  placeholder = label,
  size = 'small',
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
      validateEmpty: (value) => value === null || value === undefined || value === '',
    });

  const { watch } = methods;
  const currentValue = watch(name);

  // Normalize options to consistent format (memoized to prevent recreation)
  const normalizedOpts = useMemo(() => normalizeOptions(options as any, t), [options, t]);

  // Find the display value for the current selection
  const getDisplayValue = () => {
    if (!currentValue) return '';

    const selectedOption = normalizedOpts.find((opt) => String(opt.value) === String(currentValue));
    return selectedOption ? selectedOption.label : '';
  };

  const displayValue = getDisplayValue();

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          // Mobile: Stack vertically, Desktop: Side-by-side
          flexDirection: { xs: 'column', sm: 'row' },
          // Mobile: Right align buttons, Desktop: Center vertically
          alignItems: { xs: 'flex-end', sm: 'center' },
          justifyContent: 'space-between',
          gap: { xs: 1, sm: 0 },
          '&:hover .edit-icon-button': { display: 'inline-flex' },
        }}
        onDoubleClick={handleClickEdit}
      >
        <Field.Select
          name={name}
          slotProps={{
            inputLabel: { shrink: true },
            input: { disabled: isDisabled || !isEditing },
            select: {
              displayEmpty: true, // This allows empty value to be displayed
              renderValue: (selected) => {
                if (!selected || selected === '') {
                  return (
                    <Box
                      component="span"
                      sx={{ opacity: 0.5, fontStyle: 'italic', color: 'text.secondary' }}
                    >
                      {placeholder}
                    </Box>
                  );
                }
                return displayValue;
              },
              MenuProps: {
                disablePortal: false, // responsive dropdown rendering
                PaperProps: {
                  sx: {
                    maxHeight: 300,
                    maxWidth: '100%',
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                  },
                },
              },
            } as SelectProps,
          }}
          size={size}
          placeholder={placeholder} // Pass placeholder here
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
            '& .MuiChip-root': { maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
          })}
        >
          <MenuItem value="" disabled>
            <Box
              component="span"
              sx={{ opacity: 0.5, fontStyle: 'italic', color: 'text.secondary' }}
            >
              {placeholder}
            </Box>
          </MenuItem>

          {normalizedOpts.map((option, index) => (
            <MenuItem key={`${option.value}-${index}`} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Field.Select>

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
