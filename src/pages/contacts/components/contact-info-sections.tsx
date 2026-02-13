import type { TFunction } from 'i18next';
import type { IContact } from 'src/pages/contacts/contacts.types';

import React, { useState, useEffect } from 'react';

import { Box, Card, Stack, Divider, Collapse } from '@mui/material';

import { paths } from 'src/routes/paths';

import { FieldRenderer } from 'src/components/details-page';
import { CollapsibleSectionHeader } from 'src/components/singlefieldedit/collapsibleSectionHeader';

import { CONTACT_SECTIONS } from '../config/fields';

export function ContactInfoSections(props: {
  t: TFunction;
  isLoading: boolean;
  isEdit: boolean;
  user: IContact | null;
  updatingFieldKey: string | null;
  onSubmit: (data: Record<string, unknown>) => Promise<boolean>;
  onCallClick: () => void;
}) {
  const { t, isLoading, isEdit, user, updatingFieldKey, onSubmit, onCallClick } = props;

  const [sections, setSections] = useState(CONTACT_SECTIONS);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggle = (key: string) => setExpanded((p) => ({ ...p, [key]: !p[key] }));

  // Update field values when user changes
  useEffect(() => {
    if (!user) return;

    const setValueFunc = (section: any) => {
      if (section.key === 'custom') return user.customFields || [];

      return section.fields.map((field: any) => {
        let fieldValue = user[field.id as keyof IContact];

        if (field.id === 'assignUsers') {
          fieldValue = user['ContactAssign'];
        } else if (field.id === 'companyId_singleField') {
          fieldValue = user['companyId'];
        }

        return { ...field, values: fieldValue };
      });
    };

    setSections((prev) => {
      const updated = prev.map((section) => ({ ...section, fields: setValueFunc(section) }));
      if (updated.length > 0 && !Object.keys(expanded).length) {
        setExpanded({ [updated[0].key]: true });
      }
      return updated;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const accountDetailHref = (id: string): string => paths.account.details(id);

  if (!user) return null;

  return (
    <Card sx={{ p: 3, borderRadius: 3, boxShadow: 3 }}>
      <Stack spacing={1}>
        {sections.map((section) => (
          <React.Fragment key={section.key}>
            <Box>
              <CollapsibleSectionHeader
                title={t(section.titleKey)}
                icon={section.icon}
                expanded={!!expanded[section.key]}
                onToggle={() => toggle(section.key)}
              />

              <Collapse in={!!expanded[section.key]}>
                <Stack spacing={2} sx={{ mt: 2 }}>
                  {section.fields.map((field) => (
                    <React.Fragment key={field.id}>
                      <FieldRenderer
                        field={field}
                        t={t}
                        isEdit={isEdit}
                        isLoading={isLoading}
                        updatingFieldKey={updatingFieldKey}
                        onSubmit={onSubmit}
                        onCallClick={onCallClick}
                        isLink={
                          field.id === 'companyId_singleField' ? accountDetailHref : undefined
                        }
                        rcdType={field.id === 'companyId_singleField' ? 'ACCOUNT' : undefined}
                      />
                    </React.Fragment>
                  ))}
                </Stack>
              </Collapse>
            </Box>

            <Divider />
          </React.Fragment>
        ))}
      </Stack>
    </Card>
  );
}
