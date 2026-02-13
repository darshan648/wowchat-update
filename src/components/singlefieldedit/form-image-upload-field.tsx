import { useForm } from 'react-hook-form';
import { useBoolean } from 'minimal-shared/hooks';
import React, { useState, useEffect } from 'react';

import { Box, Button, Tooltip, IconButton, Typography } from '@mui/material';

import { uploadFileToGCS } from 'src/pages/chat/utils/file-upload-gsc';
import { usePutPresignedMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { ConfirmDialog } from '../custom-dialog';

interface FormInputFieldProps {
  type?: string;
  label?: string;
  name: string;
  defaultValue?: string | null | undefined;
  isDisabled?: boolean;
  isMandatory?: boolean;
  isEditable?: boolean;
  handleOnSubmit: any;
  resolver?: any;
  t?: any;
  inUserProfile?: boolean;
  isEdit?: boolean;
}

export const FormImgUploadField: React.FC<FormInputFieldProps> = (props) => {
  const {
    label = '',
    name,
    defaultValue = '',
    isDisabled = true,
    isMandatory = false,
    isEditable = true,
    handleOnSubmit = () => {},
    resolver,
    t,
    inUserProfile = false,
    isEdit = true,
  } = props;

  const [putPresignedMediaUrl] = usePutPresignedMediaUrlMutation();

  const methods = useForm({
    mode: 'all',
    defaultValues: { [name]: defaultValue },
    resolver,
  });

  useEffect(() => {
    methods.reset({ [name]: defaultValue });
  }, [defaultValue, name, methods]);

  const {
    handleSubmit,
    setError,
    reset,
    setValue,
    clearErrors,
    getValues,
    formState: { errors },
  } = methods;

  const [showUtils, setShowUtils] = useState({
    isEdit: true,
    isSubmit: false,
    isDisabled: true,
  });

  const profileVal = getValues(name);

  const onSubmit = handleSubmit(async (data: { [key: string]: File | null | string }) => {
    if (isMandatory && !data[name]) {
      setError(name, { type: 'required', message: `${label} is required.` });
      setShowUtils({ isEdit: false, isSubmit: true, isDisabled: false });
    } else {
      setShowUtils({ isEdit: true, isSubmit: false, isDisabled: true });

      if (!(data.ProfileURL instanceof File)) {
        console.error('ProfileURL is not a valid File.');
        return;
      }

      try {
        // Step 1: Get pre-signed URL for uploading
        const fileUrlResponse = await putPresignedMediaUrl({
          fileName: data.ProfileURL.name,
        });

        if (!fileUrlResponse?.data?.url || !fileUrlResponse?.data?.mimeType) {
          throw new Error('Failed to fetch pre-signed URL');
        }

        const { url, mimeType, filePath } = fileUrlResponse.data;

        // Step 2: Upload file to GCS
        await uploadFileToGCS(data.ProfileURL, url, mimeType);

        const updatedData = { [name]: filePath ?? '' };

        const success = await handleOnSubmit(updatedData);
        if (!success) {
          reset({ [name]: defaultValue }); // Reset form on failure
          setValue(name, defaultValue);
          clearErrors(name);
        }
      } catch (error) {
        console.error('Error during file upload:', error);
        reset({ [name]: defaultValue }); // Reset form on failure
        setValue(name, defaultValue);
        clearErrors(name);
      }
    }
  });

  const handleClickEdit = (actionType: 'edit' | 'close') => {
    if (actionType === 'edit') {
      setShowUtils({ isEdit: false, isSubmit: true, isDisabled: false });
      reset({ [name]: null });
      setValue(name, null);
    } else {
      setShowUtils({ isEdit: true, isSubmit: false, isDisabled: true });
      reset({ [name]: defaultValue });
      setValue(name, defaultValue);
      clearErrors(name);
    }
  };

  useEffect(() => {
    setShowUtils((prev) => ({ ...prev, isDisabled }));
  }, [isDisabled]);

  useEffect(() => {
    // if (defaultValue) {
    setValue(name, defaultValue);
    // }
  }, [defaultValue]);

  const confirmDialog = useBoolean();

  const handleDeleteImage = () => {
    confirmDialog.onTrue();
  };

  const handleCloseConfirmDialoag = () => {
    confirmDialog.onFalse();
    handleClickEdit('close');
  };

  const renderEndAdornment = () =>
    isEditable && (
      <Box sx={{ width: '100%' }}>
        {showUtils.isEdit && (
          <IconButton
            disableRipple
            sx={(theme) => ({
              padding: 0.5,
              position: 'absolute',
              right: 0,
              bottom: 5,
              backgroundColor: theme.palette.primary.main,
              '&:hover': {
                backgroundColor: theme.palette.primary.dark,
              },
              ...(!isEdit && { display: 'none' }),
            })}
            onClick={() => handleClickEdit('edit')}
          >
            <Iconify width={16} icon="mdi:edit" sx={{ padding: '0' }} color="white" />
          </IconButton>
        )}

        <Box sx={{ position: 'absolute', display: 'flex', justifyContent: 'center', width: '95%' }}>
          {showUtils.isSubmit && (
            <Tooltip title={t('SAVE')}>
              <span>
                <IconButton
                  type="submit"
                  sx={{
                    '&:hover': { backgroundColor: 'transparent' },
                    '&:active': { backgroundColor: 'transparent' },
                  }}
                  disabled={Object.keys(errors).length > 0 || !profileVal}
                >
                  <Iconify width="var(--icon-size-base)" icon="mdi:check-circle" />
                </IconButton>
              </span>
            </Tooltip>
          )}

          {!showUtils.isEdit && (
            <Tooltip title={t('CANCEL')}>
              <span>
                <IconButton
                  sx={{
                    '&:hover': { backgroundColor: 'transparent' },
                    '&:active': { backgroundColor: 'transparent' },
                  }}
                  onClick={() => handleClickEdit('close')}
                >
                  <Iconify width="var(--icon-size-base)" icon="mdi:close-circle" />
                </IconButton>
              </span>
            </Tooltip>
          )}

          {showUtils.isSubmit && (
            <Tooltip title={t('DELETE')}>
              <span>
                <IconButton
                  color="error"
                  onClick={handleDeleteImage}
                  sx={{
                    '&:hover': { backgroundColor: 'transparent' },
                    '&:active': { backgroundColor: 'transparent' },
                  }}
                  disabled={!defaultValue}
                >
                  <Iconify width="var(--icon-size-base)" icon="solar:trash-bin-trash-bold" />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Box>
      </Box>
    );

  const renderConfirmDialog = () => (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={handleCloseConfirmDialoag}
      title={t('DELETE_PROFILE_IMAGE')}
      content={t('ARE_YOU_SURE_DELETE_PROFILE_IMAGE')}
      action={
        <Button
          variant="contained"
          color="error"
          onClick={async () => {
            confirmDialog.onFalse();
            reset({ [name]: null });
            setValue(name, null);
            clearErrors(name);

            const updatedData = { [name]: '' }; // Or `null` if preferred
            handleOnSubmit(updatedData);

            // Show utilities state reset
            setShowUtils({ isEdit: true, isSubmit: false, isDisabled: true });
          }}
        >
          {t('DELETE')}
        </Button>
      }
    />
  );

  return (
    <Box>
      <Box
        sx={[
          (theme) => ({
            p: 1,
            m: 'auto',
            width: '100%',
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: 'pointer',
            // overflow: 'hidden',
            // borderRadius: '50%',
            // border: `1px dashed ${varAlpha(theme.vars.palette.grey['500Channel'], 0.4)}`,
          }),
        ]}
      >
        <Form methods={methods} onSubmit={onSubmit}>
          <Box sx={{ position: 'relative' }}>
            <Field.UploadAvatar
              name="ProfileURL"
              maxSize={3145728}
              uploadPhotoLabel={t('UPLOAD_PHOTO')}
              isSmall={!inUserProfile}
              disabled={showUtils.isDisabled}
              accept={{ 'image/png': ['.png'], 'image/jpeg': ['.jpg', '.jpeg'] }}
            />
            {renderEndAdornment()}
          </Box>
          {/* <Typography
            variant="caption"
            sx={{
              mt: showUtils.isSubmit ? 5 : 1,
              mx: 'auto',
              display: 'block',
              textAlign: 'center',
              color: 'text.disabled',
            }}
          >
            {t('ALLOWED_FILE_TYPES')}
            <br /> {t('MAX_SIZE_OF')}
          </Typography> */}
        </Form>

        {renderConfirmDialog()}
      </Box>
    </Box>
  );
};

// {/* <Field.Text
//   name={name}
//   defaultValue={defaultValue}
//   // endAdornment={renderEndAdornment()}
//   slotProps={{
//     inputLabel: { shrink: true },
//     input: {
//       endAdornment: <InputAdornment position="end">{renderEndAdornment()}</InputAdornment>,
//     },
//   }}
//   disabled={showUtils.isDisabled}
//   sx={(theme) => ({
//     '& .MuiOutlinedInput-root': {
//       '& fieldset': {
//         border: '1px solid',
//       },
//       '& .MuiInputBase-input': {
//         padding: '5px 2px',
//       },
//       '&.Mui-disabled': {
//         WebkitTextFillColor: theme.palette.text.primary,
//         color: theme.palette.text.primary,
//         '& .MuiInputBase-input': {
//           color: 'inherit',
//           WebkitTextFillColor: theme.palette.text.primary,
//           cursor: 'pointer',
//         },
//         '& fieldset': {
//           border: 'none',
//         },
//       },
//       '&:hover .MuiIconButton-root': {
//         display: 'block !important',
//       },
//     },
//   })}
// />; */}

// const renderEndAdornment = () =>
//   isEditable && (
//     <>
//       {showUtils.isEdit ? (
//         <IconButton
//           sx={{
//             padding: 0,
//             display: 'none',
//             '&:hover': { backgroundColor: 'transparent' },
//             '&:active': { backgroundColor: 'transparent' },
//           }}
//         >
//           <Iconify
//             width="var(--icon-size-base)"
//             icon="mdi:edit"
//             sx={{ padding: '0' }}
//             onClick={() => handleClickEdit('edit')}
//           />
//         </IconButton>
//       ) : (
//         <IconButton
//           sx={{
//             '&:hover': { backgroundColor: 'transparent' },
//             '&:active': { backgroundColor: 'transparent' },
//           }}
//         >
//           <Iconify
//             width="var(--icon-size-base)"
//             icon="mdi:close-circle"
//             onClick={() => handleClickEdit('close')}
//           />
//         </IconButton>
//       )}
//       {showUtils.isSubmit && (
//         <IconButton
//           type="submit"
//           sx={{
//             '&:hover': { backgroundColor: 'transparent' },
//             '&:active': { backgroundColor: 'transparent' },
//           }}
//         >
//           <Iconify width="var(--icon-size-base)" icon="mdi:check-circle" />
//         </IconButton>
//       )}
//     </>
//   );
