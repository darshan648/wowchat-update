import { z as zod } from 'zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Button, Typography, DialogContent } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Form, schemaHelper } from 'src/components/hook-form';
import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

import SearchSelectRecordField from '../../../shared/dialogs/select-record-dialog';

type Props = {
  open: boolean;
  onClose: () => void;
  handleSubmitData: (data: any) => void;
};

export function NewConversation({ open, onClose, handleSubmitData }: Props) {
  const { t } = useTranslate('translation');

  // local states for selected entities
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [selectedChannel, setSelectedChannel] = useState<any>(null);

  // ------------------------------
  // SCHEMA + FORM SETUP
  // ------------------------------
  const ContactSchema = zod.object({
    contactId: schemaHelper.nullableInput(
      zod.string().min(1, { message: `${t('CONTACT_NAME')} ${t('IS_REQUIRED')}` })
    ),
    channelId: schemaHelper.nullableInput(
      zod.string().min(1, { message: `${t('CHANNEL_NAME')} ${t('IS_REQUIRED')}` })
    ),
  });

  type FormValues = zod.infer<typeof ContactSchema>;

  const methods = useForm<FormValues>({
    mode: 'all',
    resolver: zodResolver(ContactSchema),
    defaultValues: {
      contactId: '',
      channelId: '',
    },
  });

  const { handleSubmit, setValue, reset } = methods;

  // ------------------------------
  // CLEANUP HANDLER
  // ------------------------------
  const onCloseHandler = () => {
    onClose();
    reset();
    setSelectedContact(null);
    setSelectedChannel(null);
  };

  // ------------------------------
  // VALIDATION WARNINGS
  // ------------------------------
  const isWhatsappPhoneInvalid =
    selectedChannel?.channelType === 'WHATSAPP' &&
    (!selectedContact?.phone || selectedContact?.phone.trim() === '');

  const isEmailChannelInvalid =
    selectedChannel?.channelType === 'EMAIL' &&
    (!selectedContact?.email || selectedContact?.email.trim() === '');

  const isEmailDuplicate =
    selectedChannel?.EmailConfig?.[0]?.email &&
    selectedContact?.email &&
    selectedChannel.EmailConfig[0].email === selectedContact.email;

  // ------------------------------
  // SUBMIT HANDLER
  // ------------------------------
  const onSubmit = handleSubmit(async (data) => {
    const payload = {
      contactId: selectedContact?.value,
      channelId: selectedChannel?.value,
    };
    await handleSubmitData(payload);
    onCloseHandler();
  });

  // ------------------------------
  // MAIN RENDER
  // ------------------------------
  return (
    <RightDrawer open={open} onClose={onCloseHandler} title={t('CREATE_NEW_CONVERSATION')}>
      <DialogContent dividers sx={{ pt: 1, pb: 0, border: 'none' }}>
        <Form methods={methods} onSubmit={onSubmit}>
          {/* Contact Selector */}
          <SearchSelectRecordField
            name="contactId"
            label={t('CONTACT_NAME')}
            type="Contact"
            setSelectedUserAccDtl={(data) => {
              setSelectedContact(data);
              setValue('contactId', data?.value);
            }}
            placeholder={t('SEARCH_CONTACT')}
          />

          {/* Channel Selector */}
          <SearchSelectRecordField
            name="channelId"
            label={t('CHANNEL_NAME')}
            type="Channel"
            setSelectedUserAccDtl={(data) => {
              setSelectedChannel(data);
              setValue('channelId', data?.value);
            }}
            placeholder={t('SEARCH_CHANNEL')}
          />

          {/* Warnings */}
          {isWhatsappPhoneInvalid && (
            <Typography variant="body2" color="error">
              {t('CREATE_NEW_CONVERSATION_WHATSAPP_ERROR')}
            </Typography>
          )}
          {isEmailChannelInvalid && (
            <Typography variant="body2" color="error">
              {t('CREATE_NEW_CONVERSATION_EMAIL_ERROR')}
            </Typography>
          )}
          {isEmailDuplicate && (
            <Typography variant="body2" color="error">
              Contact email must not match the configured channel email.
            </Typography>
          )}

          {/* Footer Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
            <Button variant="outlined" color="inherit" onClick={onCloseHandler}>
              {t('CANCEL')}
            </Button>

            <Button
              type="submit"
              variant="contained"
              sx={{ ml: 2 }}
              disabled={isWhatsappPhoneInvalid || isEmailChannelInvalid || isEmailDuplicate}
            >
              {t('SAVE')}
            </Button>
          </Box>
        </Form>
      </DialogContent>
    </RightDrawer>
  );
}
