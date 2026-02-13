import React from 'react';

import { Box, InputAdornment } from '@mui/material';

import { Form, Field } from 'src/components/hook-form';

import { useEditableField } from './hooks/use-editable-field';
import { RenderEndAdornment } from './components/render-end-adornment';

// ============================================================================
// Types & Interfaces
// ============================================================================

interface FormCheckBoxFieldProps {
  label?: string;
  name: string;
  defaultValue?: boolean;
  isDisabled?: boolean;
  isMandatory?: boolean;
  isEditable?: boolean;
  resolver?: any;
  handleOnSubmit: (data: any) => Promise<boolean>;
}

export const FormCheckBoxField: React.FC<FormCheckBoxFieldProps> = ({
  label = '',
  name,
  defaultValue = false,
  isDisabled = false,
  isMandatory = false,
  isEditable = true,
  resolver,
  handleOnSubmit,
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
      validateEmpty: (value) => !value,
    });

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
          ...(isDisabled && { cursor: 'not-allowed' }),
        }}
        onDoubleClick={handleClickEdit}
      >
        <Field.Checkbox
          name={name}
          label={label}
          disabled={isDisabled || !isEditing}
          sx={{
            width: '100%',
            '& .MuiFormControlLabel-label': {
              fontSize: '0.925rem',
              fontWeight: (theme) => theme.typography.fontWeightMedium,
              color: (theme) => (isEditing ? 'text.primary' : 'text.secondary'),
              ...(isDisabled && { cursor: 'not-allowed' }),
            },
            '& .MuiCheckbox-root': {
              color: (theme) =>
                isEditing ? theme.palette.primary.main : theme.palette.action.disabled,
            },
          }}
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
