import React from 'react';

import { Box, InputAdornment } from '@mui/material';

import { Form, Field } from 'src/components/hook-form';

import { useEditableField } from './hooks/use-editable-field';
import { getCommonInputStyles } from './field-style-constants';
import { RenderEndAdornment } from './components/render-end-adornment';

// ============================================================================
// Types & Interfaces
// ============================================================================

interface FormInputNumberFieldProps {
  name: string;
  label?: string;
  defaultValue?: number;
  isDisabled?: boolean; // backend-driven lock
  isMandatory?: boolean;
  isEditable?: boolean; // permission/feature flag
  handleOnSubmit: (data: any) => Promise<boolean> | boolean;
  resolver?: any;
}

export const FormInputNumberField: React.FC<FormInputNumberFieldProps> = ({
  name,
  label = '',
  defaultValue = 0,
  isDisabled = false,
  isMandatory = false,
  isEditable = true,
  handleOnSubmit = () => true,
  resolver,
}) => {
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
      validateEmpty: (value) => value === null || value === undefined || value === 0,
    });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-end', sm: 'center' },
          justifyContent: 'space-between',
          gap: { xs: 1, sm: 0 },
          '&:hover .edit-icon-button': { display: 'inline-flex' },
        }}
        onDoubleClick={handleClickEdit}
      >
        <Field.Number
          name={name}
          placeholder={label}
          type="number"
          slotProps={{
            inputLabel: { shrink: true },
            // input: { disabled: isDisabled || !isEditing },
            htmlInput: {
              onDoubleClick: handleClickEdit,
              readOnly: !isEditing && !isDisabled,
              onMouseDown: (e: any) => {
                if (!isEditing && !isDisabled) e.preventDefault();
              },
            },
          }}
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
