import { useForm } from 'react-hook-form';
import { useRef, useCallback } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Stack, Dialog, Button, Typography, DialogTitle, DialogContent } from '@mui/material';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';
import { useSettingsContext } from 'src/components/settings';

import { useAttechment } from '../../tickets/hooks/useAttechment';
import DownloadGCFile from '../../tickets/components/comment-panel';

type Attachment = {
  file: File;
  preview: string; // base64 for images, icon URL for others
};

function RequestMailDialog({ title, open, onClose, selectedVoiceChannel, handleSubmitData }: any) {
  const { t } = useTranslate('translation');
  const settings = useSettingsContext();
  const fileSelectRef = useRef<HTMLInputElement>(null);
  const fldList = [
    { name: 'phone', required: true },
    { name: 'description', required: true },
  ];

  const defaultValues = {
    phone: '',
    description: '',
  };

  const {
    attachments,
    handleAddAttechment,
    attachmentsGCSPath,
    fileSizeError,
    isCreated,
    handleFilesChange,
    loading,
    handleFileRemove,
    isSendMessageLoading,
    handleAddGcAttechment,
    handleReset,
    handleCreatedState,
  } = useAttechment({});

  const sendMailSchema = validationSchema(fldList, t);

  const methods = useForm<any>({
    mode: 'all',
    resolver: zodResolver(sendMailSchema),
    defaultValues,
  });

  const { handleSubmit, reset } = methods;

  const onSubmit = handleSubmit(async (data: any) => {
    handleSubmitData({
      id: selectedVoiceChannel.id,
      requestType: selectedVoiceChannel.requestType,
      fileName: attachmentsGCSPath[0]?.filePath,
      ...data,
    });
    reset();
    handleReset();
  });

  // Attenchment
  const handleAttach = useCallback(() => {
    fileSelectRef.current?.click();
  }, []);

  const handleCloseFn = () => {
    onClose();
    reset();
    handleReset();
  };
  return (
    <>
      {' '}
      <Dialog
        fullWidth
        maxWidth="sm"
        open={open}
        onClose={() => {
          reset();
          onClose();
          handleReset();
        }}
        sx={{
          '& .MuiPaper-rounded': {
            p: 0.5,
            boxShadow: '0px 0px 30px rgba(255, 255, 255, 0.1)',
          },
        }}
      >
        <Box>
          <DialogTitle>{title}</DialogTitle>
          <DialogContent>
            <Form methods={methods} onSubmit={onSubmit}>
              <Box sx={{ my: 2 }}>
                <Field.Phone name="phone" label={t('PHONE')} placeholder={t('ENTER_YOUR_NUMBER')} />
              </Box>

              <Stack spacing={1}>
                <Typography variant="subtitle2" sx={{ color: '#637381' }}>
                  {t('DESCRIPTION')}
                </Typography>
                <Field.Editor
                  name="description"
                  sx={{ maxHeight: 480 }}
                  direction={settings.state.direction === 'ltr' ? 'left' : 'right'}
                  placeholder={
                    selectedVoiceChannel?.requestType === 'IVR'
                      ? t('PROVIDE_IVR_DETAIL')
                      : t('PROVIDE_DID_DETAIL')
                  }
                />

                <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center' }}>
                  <Button
                    variant="text"
                    onClick={handleAttach}
                    startIcon={<Iconify icon="eva:attach-2-fill" />}
                    sx={{ textTransform: 'none', color: 'text.primary' }}
                  >
                    {t('ATTACH_FILE')}
                  </Button>
                </Box>
                <DownloadGCFile
                  fileDetail={attachments}
                  isCreate
                  handleFileRemove={handleFileRemove}
                  fileSizeError={fileSizeError}
                  loading={loading}
                />
              </Stack>

              <Box sx={{ display: 'flex', justifyContent: 'end', my: 2 }}>
                <Button variant="outlined" color="inherit" onClick={handleCloseFn}>
                  {t('CANCEL')}
                </Button>

                <Button type="submit" variant="contained" sx={{ ml: 2 }}>
                  {t('SEND_MAIL')}
                </Button>
              </Box>
            </Form>
          </DialogContent>
        </Box>
      </Dialog>{' '}
      <input
        type="file"
        ref={fileSelectRef}
        style={{ display: 'none' }}
        onChange={handleFilesChange}
      />
    </>
  );
}

export default RequestMailDialog;
