import { useCallback } from 'react';
import { useLocation } from 'react-router';

import { Box, MenuItem, Typography, ListSubheader } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { AuthLoader } from 'src/pages/auth/shared';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';
import { AccountAddEditForm } from 'src/pages/accounts/components/account-add-edit-form';
import { MultiSelectAutocomplete } from 'src/pages/tickets/components/custom-multiSelect';
import SearchSelectRecordField from 'src/pages/chat/components/shared/dialogs/select-record-dialog';

import { Field } from 'src/components/hook-form';
import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';

import { useContactForm } from '../hooks/use-contact-form';
import { contactFormConfig } from '../config/contact-form.config';

import type { IContact } from '../contacts.types';

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  onClose: () => void;
  selectedUser?: IContact;
  handleSubmitData: (data: any, assignedPayload: any) => void;
  isCallPopup?: boolean;
  isLoader?: boolean;
  customFields: any[] | [];
};

export function ContactAddEditForm({
  open,
  onClose,
  selectedUser,
  handleSubmitData,
  isCallPopup = false,
  isLoader = false,
  customFields,
}: Props) {
  const { t } = useTranslate('translation');
  const location = useLocation();

  const { isView: isAccountView, isCreate: isAccountCreate } = useModulePermissions('company');

  const { loginApiData } = useAppSelector((state) => (state as any).auth);

  const noPermission = new Set(['account']);
  const hasAccountPathPermission = location.pathname
    .split('/')
    .some((item) => noPermission.has(item));

  const {
    formKey,
    methods,
    onSubmit,
    handleClose,
    stages,
    accountMenuDialog,
    selectedAccount,
    selectedUserAccDtl,
    setSelectedUserAccDtl,
    handleCreateAccount,
    handleCreateAccSubmit,
    assigneeProps,
  } = useContactForm({
    open,
    onClose,
    selectedUser,
    handleSubmitData,
    customFields,
  });

  const title = `${
    !isCallPopup && selectedUser?.firstName !== '' ? t('EDIT') : t('CREATE')
  } ${t('CONTACT')}`;

  // ----------------------------------------------------------------------
  // ✅ FIXED: Stable lifecycle select component
  // ----------------------------------------------------------------------

  const LifecycleStageSelect = useCallback(
    ({ name, label }: { name: string; label: string }) => (
      <Box sx={{ width: '100%' }}>
        <Field.Select
          name={name}
          label={t(label)}
          slotProps={{
            inputLabel: { shrink: true },
            select: { MenuProps: { disablePortal: true } },
          }}
          fullWidth
        >
          {Object.entries(
            stages.reduce((acc: Record<string, any[]>, option: any) => {
              const type = option.type || 'Other';
              acc[type] = acc[type] || [];
              acc[type].push(option);
              return acc;
            }, {})
          ).flatMap(([type, items]) => [
            <ListSubheader
              key={`header-${type}`}
              disableSticky
              sx={{
                fontWeight: 600,
                fontSize: 13,
                lineHeight: '32px',
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              {t(type)} {t('STAGES')}
            </ListSubheader>,
            ...items.map((option: any) => (
              <MenuItem key={option.id} value={option.id} sx={{ pl: 3 }}>
                {t(option.name)}
              </MenuItem>
            )),
          ])}
        </Field.Select>
      </Box>
    ),
    [stages, t]
  );

  // ----------------------------------------------------------------------

  return (
    <>
      <FormDrawer
        key={formKey}
        open={open}
        onClose={handleClose}
        title={title}
        methods={methods}
        onSubmit={onSubmit}
        isLoading={isLoader}
        isEdit={!!selectedUser && selectedUser?.firstName !== ''}
        submitText={t('SAVE')}
        formId="contact-form"
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {isLoader && <AuthLoader isRadius={false} />}

          {contactFormConfig.map((section, index) => (
            <Box key={index} sx={{ mb: index === contactFormConfig.length - 1 ? 0 : 3 }}>
              {section.title && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    {t(section.title)}
                  </Typography>
                </Box>
              )}

              <FieldsRenderer
                fields={section.fields
                  .filter((field) => {
                    if (field.name === 'lifecycleStage' && !loginApiData?.lifecycleStatus) {
                      return false;
                    }
                    return true;
                  })
                  .map((field) => {
                    if (field.name === 'assignUsers') {
                      return {
                        ...field,
                        component: MultiSelectAutocomplete,
                        componentProps: {
                          ...assigneeProps,
                          isLoader,
                          placeholder: `+ ${t('RECIPIENTS')}`,
                          isOptionEqualToValue: (a: any, b: any) => a.id === b.id,
                        },
                      };
                    }

                    if (field.name === 'companyId') {
                      return {
                        ...field,
                        component: SearchSelectRecordField,
                        componentProps: {
                          type: 'Account',
                          disabled: hasAccountPathPermission || !isAccountView,
                          label: t(field.label),
                          setSelectedUserAccDtl,
                          defaultValue: selectedUserAccDtl?.value,
                          setValue: methods.setValue,
                          onAddBtnClick: handleCreateAccount,
                          isAccountCreate: !isAccountCreate,
                          isAddButton: true,
                          placeholder: t('SEARCH_ACCOUNT'),
                        },
                      };
                    }

                    // ✅ FIXED lifecycle stage
                    if (field.name === 'lifecycleStage') {
                      return {
                        ...field,
                        type: 'custom',
                        component: LifecycleStageSelect,
                        componentProps: {
                          name: field.name,
                          label: field.label,
                        },
                      };
                    }

                    return field;
                  })}
                control={methods.control}
                useGrid
              />
            </Box>
          ))}

          {customFields?.length > 0 && (
            <FieldsRenderer
              fields={customFields.map((f) => ({
                name: f.name || f.id,
                label: f.label,
                type: 'customField',
                componentProps: { fieldData: f },
                gridSize: { xs: 12 },
              }))}
              control={methods.control}
              useGrid
            />
          )}
        </Box>
      </FormDrawer>

      {accountMenuDialog.value && (
        <AccountAddEditForm
          open={accountMenuDialog.value}
          onClose={accountMenuDialog.onFalse}
          handleSubmitData={handleCreateAccSubmit}
          selectedUser={selectedAccount}
          customFields={[]}
        />
      )}
    </>
  );
}
