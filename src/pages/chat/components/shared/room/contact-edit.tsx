import type { IContact } from 'src/pages/contacts/contacts.types';

import { toast } from 'sonner';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Tooltip, Skeleton, Collapse } from '@mui/material';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useCustomField } from 'src/pages/setting/hooks/use-custom-field';

import { Iconify } from 'src/components/iconify';
import { EditCustomField } from 'src/components/custom-field/edit-custom-field';
import { FormInputField } from 'src/components/singlefieldedit/form-input-text-field';
import { CollapsibleSectionHeader } from 'src/components/singlefieldedit/collapsibleSectionHeader';

// ----------------------------------------------------------------------

export type ContactEditProps = {
  contact: IContact | null;
  isLoading?: boolean;
  onUpdate?: (data: any) => Promise<boolean> | boolean;
  isEdit: boolean;
};

export function ContactEdit({ contact, isLoading, onUpdate, isEdit }: ContactEditProps) {
  const { t } = useTranslate('translation');
  const [updatingField, setUpdatingField] = useState<string | null>(null);
  const [contactInfoExpanded, setContactInfoExpanded] = useState(true);
  const [addressInfoExpanded, setAddressInfoExpanded] = useState(false);
  const [customFieldsExpanded, setCustomFieldsExpanded] = useState(false);

  const fieldSchema = {
    firstName: [{ name: 'firstName', required: true }],
    lastName: [{ name: 'lastName', required: true }],
    email: [{ name: 'email', required: true }],
    phone: [{ name: 'phone', required: true }],
    address: [{ name: 'address', required: false }],
    city: [{ name: 'city', required: false }],
    country: [{ name: 'country', required: false }],
  };

  const { _fieldList: customFieldDefs } = useCustomField({ moduleName: 'contact' });

  // Transform ContactFieldValue array to customFields format
  const customFields = customFieldDefs.map((def: any) => {
    const contactValue = (contact as any)?.ContactFieldValue?.find(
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
      values: contactValue?.value || '',
    };
  });

  const handleSubmit = async (data: any) => {
    const field = Object.keys(data)[0];
    setUpdatingField(field);

    const ok: boolean = onUpdate ? await onUpdate(data) : false;
    if (ok) toast.success(t('CONTACT_UPDATED_SUCCESSFULLY'));
    else toast.error(t('SOMETHING_WENT_WRONG'));

    setUpdatingField(null);
    return ok;
  };

  const renderEditableField = (
    field: string,
    label: string,
    icon: string,
    type: string = 'text'
  ) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
      <Tooltip title={label} arrow>
        <Iconify
          icon={icon}
          width={20}
          sx={{ color: 'text.secondary', cursor: 'pointer', flexShrink: 0 }}
        />
      </Tooltip>
      {isLoading || updatingField === field ? (
        <Skeleton variant="text" sx={{ flex: 1 }} />
      ) : (
        <FormInputField
          isEditable={isEdit}
          label={label}
          name={field}
          type={type}
          defaultValue={contact?.[field as keyof IContact] ?? ''}
          resolver={zodResolver(
            validationSchema(fieldSchema[field as keyof typeof fieldSchema] || [], t)
          )}
          handleOnSubmit={handleSubmit}
        />
      )}
    </Box>
  );

  return (
    <Box>
      <Box sx={{ mb: 1.25 }}>
        <CollapsibleSectionHeader
          title={t('CONTACT_INFORMATION')}
          icon="mdi:contact-mail"
          expanded={contactInfoExpanded}
          onToggle={() => setContactInfoExpanded(!contactInfoExpanded)}
        />
        <Collapse in={contactInfoExpanded}>
          <Box sx={{ mt: 1, p: 0.5 }}>
            {renderEditableField('firstName', t('FIRST_NAME'), 'mdi:account', 'text')}
            {renderEditableField('lastName', t('LAST_NAME'), 'mdi:account', 'text')}
            {renderEditableField('email', t('EMAIL'), 'fluent:mail-24-filled', 'email')}
            {renderEditableField('phone', t('PHONE'), 'solar:phone-bold', 'tel')}
          </Box>
        </Collapse>
      </Box>

      <Box sx={{ mb: 1.25 }}>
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
            {renderEditableField('country', t('COUNTRY'), 'mdi:earth')}
          </Box>
        </Collapse>
      </Box>

      {customFields.length > 0 && (
        <Box sx={{ mb: 1.25 }}>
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
                  <Tooltip title={field.label} arrow>
                    <Iconify
                      icon="mdi:form-select"
                      width={20}
                      sx={{ color: 'text.secondary', cursor: 'pointer', flexShrink: 0 }}
                    />
                  </Tooltip>
                  {isLoading || updatingField === field.name ? (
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
