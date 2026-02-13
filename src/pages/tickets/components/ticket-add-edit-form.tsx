import { useRef, useCallback } from 'react';

import { Box, Stack, Button, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import SearchSelectRecordField from 'src/pages/chat/components/shared/dialogs/select-record-dialog';

import { Iconify } from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';
import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';

import DownloadGCFile from './comment-panel';
import { useTicketForm } from '../hooks/use-ticket-form';
import { MultiSelectAutocomplete } from './custom-multiSelect';
import { type ITicket, defaultFilter } from '../tickets.types';
import { ticketFormConfig } from '../config/ticket-form.config';

// ----------------------------------------------------------------------

interface Props {
  open: boolean;
  onClose: () => void;
  selectedTicket?: ITicket;
  setLoader: (loading: boolean) => void;
  pageLimit?: number;
  getTicketsListFunc?: (params: any) => void;
  handleAddTicket?: () => void;
  currentContactId?: string | null;
  queryParams?: any;
  isAccountView?: boolean;
  customFields: any[] | [];
}

export function TicketAddEditForm({
  open,
  onClose,
  selectedTicket,
  setLoader,
  pageLimit,
  getTicketsListFunc,
  handleAddTicket,
  currentContactId = '',
  queryParams = defaultFilter,
  isAccountView = false,
  customFields,
}: Props) {
  const { t } = useTranslate('translation');
  const settings = useSettingsContext();
  const fileSelectRef = useRef<HTMLInputElement>(null);

  const {
    formKey,
    methods,
    onSubmit,
    isLoading,
    attachmentProps,
    assigneeListProps,
    contactProps,
  } = useTicketForm({
    open,
    onClose,
    selectedTicket,
    setLoader,
    pageLimit,
    getTicketsListFunc,
    handleAddTicket,
    currentContactId,
    queryParams,
    isAccountView,
    customFields,
  });

  const handleAttach = useCallback(() => {
    fileSelectRef.current?.click();
  }, []);

  const title = `${selectedTicket?.id ? t('EDIT') : t('CREATE')} ${t('TICKET')}`;

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title={title}
      methods={methods}
      onSubmit={onSubmit}
      isLoading={isLoading}
      submitText={t('SAVE')}
      headerSx={{
        bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'grey.900' : 'grey.100'),
        color: (theme) => (theme.palette.mode === 'dark' ? 'common.white' : 'text.primary'),
        borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
        borderLeft: (theme) => `4px solid ${theme.palette.primary.main}`,
        py: 2,
        '& .MuiTypography-root': {
          color: (theme) => (theme.palette.mode === 'dark' ? 'common.white' : 'text.primary'),
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box>
          {ticketFormConfig.map((section, index) => (
            <FieldsRenderer
              key={index}
              fields={section.fields.map((field) => {
                // Custom components mapping
                if (field.name === 'contactId') {
                  return {
                    ...field,
                    component: SearchSelectRecordField,
                    componentProps: {
                      name: field.name,
                      label: t(field.label),
                      type: 'Contact',
                      setSelectedUserAccDtl: contactProps.setSelectedUserAccDtl,
                      defaultValue: contactProps.selectedUserAccDtl?.value,
                      setValue: methods.setValue,
                      isAccountView,
                      disabled: !isAccountView && currentContactId ? true : false,
                      currentContactId,
                      placeholder: t('SEARCH_CONTACT'),
                    },
                  };
                }
                if (field.name === 'assignUsers') {
                  return {
                    ...field,
                    component: MultiSelectAutocomplete,
                    componentProps: {
                      name: field.name,
                      label: t(field.label),
                      ...assigneeListProps,
                      placeholder: `+ ${t('RECIPIENTS')}`,
                      isOptionEqualToValue: (a: any, b: any) => a.id === b.id,
                    },
                  };
                }
                return field;
              })}
              control={methods.control}
              useGrid
            />
          ))}
        </Box>
        {/* Attachment Section */}
        <Stack spacing={1}>
          <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
            {t('ATTACHMENTS')}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Button
              variant="text"
              onClick={handleAttach}
              startIcon={<Iconify icon="eva:attach-2-fill" />}
              sx={{ textTransform: 'none' }}
            >
              {t('ATTACH_FILE')}
            </Button>
          </Box>
          <DownloadGCFile
            fileDetail={attachmentProps.attachments}
            isCreate={attachmentProps.isCreated}
            handleFileRemove={attachmentProps.handleFileRemove}
            fileSizeError={attachmentProps.fileSizeError}
            loading={attachmentProps.attachmentLoading}
          />
        </Stack>

        {/* Dynamic Custom Fields Section */}
        {customFields && customFields.length > 0 && (
          <Box>
            <Typography
              variant="subtitle2"
              sx={{ mb: 1, color: 'text.secondary', fontWeight: 'bold' }}
            >
              {t('CUSTOM_FIELDS')}
            </Typography>
            <FieldsRenderer
              fields={customFields.map((f) => ({
                name: f.name || f.id,
                label: f.label,
                type: 'customField',
                componentProps: { fieldData: f },
                gridSize: { xs: 12, md: 12 },
              }))}
              control={methods.control}
              useGrid
            />
          </Box>
        )}
      </Box>

      <input
        type="file"
        ref={fileSelectRef}
        style={{ display: 'none' }}
        onChange={attachmentProps.handleFilesChange}
      />
    </FormDrawer>
  );
}
