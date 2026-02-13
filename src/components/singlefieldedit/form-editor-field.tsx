import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';

import { Box, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from '../iconify';
import { Form, Field } from '../hook-form';
import { useSettingsContext } from '../settings';

interface IFormEditorField {
  name: string;
  label: string;
  defaultValue?: string;
  isDisabled?: boolean;
  resolver?: any;
  handleOnSubmit: any;
  isMandatory?: boolean;
  isEditable?: boolean;
  icon?: string;
  isEdit?: boolean;
}

export const FormEditorField = ({
  name,
  label,
  defaultValue,
  isDisabled,
  resolver,
  handleOnSubmit,
  isMandatory = false,
  isEditable,
  icon,
  isEdit = true,
}: IFormEditorField) => {
  const { t } = useTranslate('translation');

  const methods = useForm({
    mode: 'all',
    defaultValues: { [name]: defaultValue },
    resolver,
  });

  const { handleSubmit, setError, reset, setValue, watch } = methods;
  const settings = useSettingsContext();
  const [showUtils, setShowUtils] = useState({
    isEdit: true,
    isSubmit: false,
    isDisabled: true,
  });

  const onSubmit = handleSubmit(async (data) => {
    if (isMandatory && !data[name]) {
      setError(name, { type: 'required', message: `${label} is required.` });
      setShowUtils({ isEdit: false, isSubmit: true, isDisabled: false });
    } else {
      setShowUtils({ isEdit: true, isSubmit: false, isDisabled: true });

      const isSuccess = await handleOnSubmit(data);

      if (!isSuccess) {
        setValue(name, defaultValue);
        setShowUtils({ isEdit: true, isSubmit: false, isDisabled: true });
      }
    }
  });

  const handleClickEdit = (actionType: 'edit' | 'close') => {
    if (actionType === 'edit') {
      setShowUtils({ isEdit: false, isSubmit: true, isDisabled: false });
    } else {
      setShowUtils({ isEdit: true, isSubmit: false, isDisabled: true });
      reset({ [name]: defaultValue });
    }
  };

  useEffect(() => {
    setShowUtils((prev) => ({ ...prev, isDisabled: isDisabled ?? false }));
  }, [isDisabled]);

  const renderEndAdornment = () =>
    isEditable && (
      <Box sx={{ width: '100%' }}>
        {showUtils.isEdit ? (
          <IconButton
            disableRipple
            disableFocusRipple
            size="small"
            sx={{
              padding: 0,
              '&:hover': { backgroundColor: 'transparent' },
              '&:active': { backgroundColor: 'transparent' },
            }}
            onClick={() => handleClickEdit('edit')}
          >
            <Iconify width={20} icon="mdi:edit" sx={{ padding: '0' }} />
          </IconButton>
        ) : (
          <IconButton
            disableRipple
            disableFocusRipple
            size="small"
            sx={{
              '&:hover': { backgroundColor: 'transparent' },
              '&:active': { backgroundColor: 'transparent' },
            }}
            onClick={() => handleClickEdit('close')}
          >
            <Iconify width={20} icon="mdi:close-circle" />
          </IconButton>
        )}
        {showUtils.isSubmit && (
          <IconButton
            disableRipple
            disableFocusRipple
            size="small"
            type="submit"
            sx={{
              '&:hover': { backgroundColor: 'transparent' },
              '&:active': { backgroundColor: 'transparent' },
            }}
          >
            <Iconify width={20} icon="mdi:check-circle" />
          </IconButton>
        )}
      </Box>
    );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Box
        sx={{
          mb: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative',
          '&:hover .edit-actions': {
            opacity: 1,
            pointerEvents: 'auto',
            display: !isEdit ? 'none' : 'block !important',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Iconify width="var(--icon-size-base)" icon={icon ?? ''} sx={{ mr: 1 }} />
          <Typography variant="subtitle2">{t(label)}</Typography>
        </Box>
        <Box
          className="edit-actions"
          sx={{
            opacity: showUtils.isEdit ? 0 : 1,
            transition: 'opacity 0.2s',
            display: 'flex',
            alignItems: 'center',
            pointerEvents: showUtils.isEdit ? 'none' : 'auto',
          }}
        >
          {renderEndAdornment()}
        </Box>
      </Box>

      {!showUtils.isEdit ? (
        <Field.Editor
          name="description"
          sx={{ maxHeight: 480 }}
          direction={settings.state.direction === 'ltr' ? 'left' : 'right'}
        />
      ) : (
        <Typography variant="body2" color="textSecondary" sx={{ wordBreak: 'break-word' }}>
          {defaultValue as string}
        </Typography>
      )}
    </Form>
  );
};
