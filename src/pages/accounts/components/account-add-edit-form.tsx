import { Box, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';

import { useAccountForm } from '../hooks/use-account-form';
import { accountFormConfig } from '../config/account-form.config';

import type { IAccount } from '../accounts.types';

type Props = {
  open: boolean;
  onClose: () => void;
  selectedUser?: IAccount;
  handleSubmitData: (data: any, assignedPayload: any) => void;
  isLoader?: boolean;
  customFields: any[] | [];
};

export function AccountAddEditForm({
  open,
  onClose,
  selectedUser,
  handleSubmitData,
  isLoader = false,
  customFields,
}: Props) {
  const { t } = useTranslate('translation');

  const { formKey, methods, onSubmit, assigneeListProps } = useAccountForm({
    open,
    selectedUser,
    handleSubmitData,
    customFields,
  });

  return (
    <FormDrawer
      key={formKey}
      open={open}
      onClose={onClose}
      title={`${selectedUser && selectedUser?.name !== '' ? t('EDIT') : t('CREATE')} ${t('ACCOUNT')}`}
      methods={methods}
      onSubmit={onSubmit}
      isLoading={isLoader}
      isEdit={!!selectedUser}
      formId="account-form"
      headerSx={{
        bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'grey.900' : 'grey.100'),
        color: (theme) => (theme.palette.mode === 'dark' ? 'common.white' : 'text.primary'),
        borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
        borderLeft: (theme) => `4px solid ${theme.palette.primary.main}`,
        py: 2,
        '& .MuiTypography-root': {
          color: (theme) => (theme.palette.mode === 'dark' ? 'common.white' : 'text.primary'),
        },
        '& .MuiIconButton-root': {
          color: (theme) => (theme.palette.mode === 'dark' ? 'common.white' : 'text.primary'),
        },
      }}
    >
      {/* Render fields from JSON config */}
      {accountFormConfig.map((section, index) => (
        <Box key={index}>
          {section.title && (
            <Box
              sx={{
                py: 1,
                px: 1.5,
                mb: 2,
                mt: index > 0 ? 3 : 0,
                borderRadius: '4px',
                bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'grey.800' : 'grey.200'),
                borderLeft: (theme) => `4px solid ${theme.palette.primary.main}`,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  color: 'text.primary',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {t(section.title)}
              </Typography>
            </Box>
          )}

          <FieldsRenderer
            fields={section.fields.map((field) => ({
              ...field,
              // Pass additional props for multiAssign field
              componentProps:
                field.name === 'assignUsers'
                  ? {
                      ...field.componentProps,
                      ...assigneeListProps,
                    }
                  : field.componentProps,
            }))}
            control={methods.control}
            useGrid
          />
        </Box>
      ))}

      {/* Custom fields */}
      {customFields && customFields.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Box
            sx={{
              py: 1,
              px: 1.5,
              mb: 2,
              borderRadius: '4px',
              bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'grey.800' : 'grey.200'),
              borderLeft: (theme) => `4px solid ${theme.palette.primary.main}`,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                color: 'text.primary',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {t('CUSTOM_FIELDS')}
            </Typography>
          </Box>
          <FieldsRenderer
            fields={customFields.map((field) => ({
              name: field.name || `cf_${field.id}`,
              label: field.label || field.name || '',
              type: 'customField' as const,
              gridSize: { xs: 12, md: 12 },
              componentProps: {
                fieldData: field,
              },
            }))}
            control={methods.control}
            useGrid
          />
        </Box>
      )}
    </FormDrawer>
  );
}
