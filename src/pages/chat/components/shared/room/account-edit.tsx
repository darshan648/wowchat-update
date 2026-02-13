import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Link, Avatar, Tooltip, Skeleton, Collapse, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { truncateText } from 'src/pages/chat/utils/text-formatting';
import { useCustomField } from 'src/pages/setting/hooks/use-custom-field';

import { Iconify } from 'src/components/iconify';
import { EditCustomField } from 'src/components/custom-field/edit-custom-field';
import { FormInputField } from 'src/components/singlefieldedit/form-input-text-field';
import { CollapsibleSectionHeader } from 'src/components/singlefieldedit/collapsibleSectionHeader';

// ----------------------------------------------------------------------

export interface AccountEditProps {
  accountDetails: any;
  isEdit: boolean;
  handleOnSubmit: (payload: Record<string, any>) => Promise<boolean>;
  lgUp: any;
}

export function AccountEdit({ accountDetails, isEdit, handleOnSubmit, lgUp }: AccountEditProps) {
  const { t } = useTranslate('translation');
  const [updatingFieldId, setUpdatingFieldId] = useState<string | null>(null);
  const [contactInfoExpanded, setContactInfoExpanded] = useState(true);
  const [addressInfoExpanded, setAddressInfoExpanded] = useState(false);
  const [customFieldsExpanded, setCustomFieldsExpanded] = useState(false);
  const isLoading = !accountDetails;

  const fldList = {
    email: [{ name: 'email', required: true }],
    phone: [{ name: 'phone', required: true }],
    website: [{ name: 'website', required: false }],
    address: [{ name: 'address', required: false }],
    crNumber: [{ name: 'crNumber', required: false }],
    pincode: [{ name: 'pincode', required: false }],
    city: [{ name: 'city', required: false }],
    country: [{ name: 'country', required: false }],
  };

  // Transform AccountFieldValue array to customFields format
  // Fetch custom field definitions
  const { _fieldList: customFieldDefs } = useCustomField({ moduleName: 'company' });

  // Transform AccountFieldValue array to customFields format
  const customFields = customFieldDefs.map((def: any) => {
    // Find value for this specific field definition
    const accountValue = (accountDetails as any)?.CompanyFieldValue?.find(
      (cfv: any) => cfv?.fieldId === def.id
    );

    return {
      id: def.id,
      name: def.name || def.id,
      label: def.label,
      type: def.type,
      options: def.options || [],
      isRequired: def.isRequired,
      isVisible: def.isVisible,
      isDisabled: def.isDisabled,
      values: accountValue?.values || accountValue?.value || '',
    };
  });

  const handleSubmit = async (payload: any): Promise<boolean> => {
    const fieldName = Object.keys(payload)[0];
    setUpdatingFieldId(fieldName);

    const success = await handleOnSubmit(payload);

    setUpdatingFieldId(null);
    return success;
  };

  const renderEditableField = (
    field: string,
    label: string,
    icon: string,
    type: string = 'text'
  ) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
      <Iconify icon={icon} width={20} sx={{ color: 'text.secondary', flexShrink: 0 }} />
      {isLoading || updatingFieldId === field ? (
        <Skeleton variant="text" sx={{ flex: 1 }} />
      ) : (
        <FormInputField
          isEditable={isEdit}
          label={label}
          name={field}
          type={type}
          defaultValue={accountDetails?.[field] ?? ''}
          resolver={zodResolver(validationSchema(fldList[field as keyof typeof fldList] || [], t))}
          handleOnSubmit={handleSubmit}
        />
      )}
    </Box>
  );

  if (isLoading) {
    return (
      <Box>
        <Skeleton variant="circular" width={64} height={64} sx={{ mx: 'auto', mb: 1.25 }} />
        <Skeleton variant="text" sx={{ width: '60%', mx: 'auto', mb: 0.75 }} />
        <Skeleton variant="text" sx={{ width: '40%', mx: 'auto' }} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Account Header */}
      <Box
        sx={(theme) => ({
          p: 1,
          borderBottom: `1px solid ${theme.palette.divider}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 56,
          mb: 1.25,
        })}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
          <Avatar
            src={accountDetails?.avatarUrl}
            alt={accountDetails?.name}
            sx={{ width: 40, height: 40 }}
          >
            {accountDetails?.name?.charAt(0)}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Link
              variant="subtitle1"
              component={RouterLink}
              sx={{
                display: 'block',
                fontSize: { xs: '12px', sm: '14px' },
                cursor: 'pointer',
                color: 'text.primary',
                fontWeight: { xs: 500, sm: 600 },
                lineHeight: { xs: 1.2, sm: 1.4 },
              }}
              href={accountDetails?.id ? paths.account.details(accountDetails?.id) : '#'}
            >
              <Tooltip
                title={accountDetails?.name?.length > (lgUp ? 80 : 40) && accountDetails?.name}
              >
                <span>{truncateText(accountDetails?.name, lgUp ? 80 : 40)}</span>
              </Tooltip>
            </Link>
            <Typography variant="caption" color="text.secondary" noWrap>
              {accountDetails?.email}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box>
        <CollapsibleSectionHeader
          title={t('CONTACT_INFORMATION')}
          icon="mdi:contact-mail"
          expanded={contactInfoExpanded}
          onToggle={() => setContactInfoExpanded(!contactInfoExpanded)}
        />
        <Collapse in={contactInfoExpanded}>
          <Box sx={{ mt: 1, p: 0.5 }}>
            {renderEditableField('email', t('EMAIL'), 'fluent:mail-24-filled', 'email')}
            {renderEditableField('phone', t('PHONE'), 'solar:phone-bold', 'tel')}
            {renderEditableField('website', t('WEBSITE'), 'tabler:world', 'url')}
          </Box>
        </Collapse>
      </Box>

      <Box>
        <CollapsibleSectionHeader
          title={t('ADDRESS_INFORMATION')}
          icon="mdi:map-marker"
          expanded={addressInfoExpanded}
          onToggle={() => setAddressInfoExpanded(!addressInfoExpanded)}
        />
        <Collapse in={addressInfoExpanded}>
          <Box sx={{ mt: 1, p: 0.5 }}>
            {renderEditableField('address', t('ADDRESS'), 'mdi:map-marker')}
            {renderEditableField('city', t('CITY'), 'mdi:city')}
            {renderEditableField('pincode', t('PINCODE'), 'mdi:postage-stamp')}
            {renderEditableField('country', t('COUNTRY'), 'mdi:earth')}
            {renderEditableField('crNumber', t('CR_NUMBER'), 'mdi:file-document-outline')}
          </Box>
        </Collapse>
      </Box>

      {customFields.length > 0 && (
        <Box>
          <CollapsibleSectionHeader
            title={t('CUSTOM_FIELDS')}
            icon="mdi:form-select"
            expanded={customFieldsExpanded}
            onToggle={() => setCustomFieldsExpanded(!customFieldsExpanded)}
          />

          <Collapse in={customFieldsExpanded}>
            <Box sx={{ mt: 1, p: 0.5 }}>
              {customFields.map((field: any) => (
                <Box key={field.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Iconify
                    icon="mdi:form-select"
                    width={20}
                    sx={{ color: 'text.secondary', flexShrink: 0 }}
                  />
                  {isLoading || updatingFieldId === field.name ? (
                    <Skeleton variant="text" sx={{ flex: 1 }} />
                  ) : (
                    <EditCustomField field={field} t={t} handleOnSubmit={handleSubmit} />
                  )}
                </Box>
              ))}
            </Box>
          </Collapse>
        </Box>
      )}
    </Box>
  );
}
