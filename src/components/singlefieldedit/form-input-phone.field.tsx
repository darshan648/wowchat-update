import { useForm } from 'react-hook-form';
import React, { useState, useEffect } from 'react';

import { IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

interface FormInputFieldProps {
  type?: string;
  label?: string;
  name: string;
  defaultValue?: string;
  isDisabled?: boolean;
  isMandatory?: boolean;
  isEditable?: boolean;
  handleOnSubmit?: any;
}

export const FormNumberField: React.FC<FormInputFieldProps> = (props) => {
  const {
    label = '',
    name,
    defaultValue = '',
    isDisabled = true,
    isMandatory = false,
    isEditable,
    handleOnSubmit = () => {},
  } = props;

  const methods = useForm({
    mode: 'all',
    defaultValues: { [name]: defaultValue },
  });

  const { handleSubmit, setError, reset } = methods;
  const [showUtils, setShowUtils] = useState({
    isEdit: true,
    isSubmit: false,
    isDisabled: true,
  });

  useEffect(() => {
    setShowUtils((prev) => ({ ...prev, isDisabled }));
  }, [isDisabled]);

  const onSubmit = handleSubmit((data) => {
    // console.log('🚀 ~ onSubmit ~ data:', data);
    if (isMandatory && !data[name]?.trim()) {
      setError(name, { type: 'required', message: `${label} is required.` });
      setShowUtils({ isEdit: false, isSubmit: true, isDisabled: false });
    } else {
      setShowUtils({ isEdit: true, isSubmit: false, isDisabled: true });
      handleOnSubmit(data);
    }
  });

  const handleClickEdit = (actionType: 'edit' | 'close') => {
    if (actionType === 'edit') {
      setShowUtils({ isEdit: false, isSubmit: true, isDisabled: false });
    } else {
      setShowUtils({ isEdit: true, isSubmit: false, isDisabled: true });
      reset();
    }
  };

  const renderEndAdornment = () =>
    isEditable && (
      <>
        {showUtils.isEdit ? (
          <IconButton onClick={() => handleClickEdit('edit')}>
            <Iconify width="var(--icon-size-base)" icon="mdi:edit" sx={{ mr: 2 }} />
          </IconButton>
        ) : (
          <IconButton onClick={() => handleClickEdit('close')}>
            <Iconify width="var(--icon-size-base)" icon="mdi:close-circle" sx={{ mr: 2 }} />
          </IconButton>
        )}
        {showUtils.isSubmit && (
          <IconButton type="submit">
            <Iconify width="var(--icon-size-base)" icon="mdi:check-circle" sx={{ mr: 2 }} />
          </IconButton>
        )}
      </>
    );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Field.Phone
        name={name}
        defaultValue={defaultValue}
        endAdornment={renderEndAdornment()}
        disabled={showUtils.isDisabled}
      />
    </Form>
  );
};
