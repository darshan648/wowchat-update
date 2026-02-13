import type { TFunction } from 'i18next';
import type { ITicket } from 'src/pages/tickets/tickets.types';

import { toast } from 'sonner';
import React, { useState, useEffect } from 'react';

import { Box, Card, Stack, Divider, Collapse } from '@mui/material';

import { useGetContactDtlMutation } from 'src/pages/contacts/slice/contactsApi';

import { FieldRenderer } from 'src/components/details-page';
import { CollapsibleSectionHeader } from 'src/components/singlefieldedit/collapsibleSectionHeader';

import DownloadGCFile from './comment-panel';
import { TICKET_SECTIONS } from '../config/fields';

type Props = {
  t: TFunction;
  isLoading: boolean;
  isEdit: boolean;
  ticket: ITicket | null;
  updatingFieldKey: string | null;
  onSubmit: (data: Record<string, unknown>) => Promise<boolean>;
  contactDetailHref: (id: string) => string;
  accountDetailHref: (id: string) => string;
};

export function TicketInfoSections({
  t,
  isLoading,
  isEdit,
  ticket,
  updatingFieldKey,
  onSubmit,
  contactDetailHref,
  accountDetailHref,
}: Props) {
  const [sections, setSections] = useState(TICKET_SECTIONS);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [accountId, setAccountId] = useState<string | null>(null);

  const [contactDetail] = useGetContactDtlMutation();

  const toggle = (key: string) => setExpanded((p) => ({ ...p, [key]: !p[key] }));

  // Fetch contact details to get account ID
  useEffect(() => {
    const fetchContactDetails = async (contactId: string) => {
      try {
        const response = await contactDetail(contactId).unwrap();
        if (response && response.data) {
          const contactDetails = response.data.contact;
          setAccountId(contactDetails?.companyId);
        }
      } catch {
        toast.error('Failed to fetch contact details');
      }
    };

    if (ticket?.contactId) {
      fetchContactDetails(ticket.contactId);
    }
  }, [ticket?.contactId, contactDetail]);

  // Update field values when ticket changes
  useEffect(() => {
    if (!ticket) return;

    const setValueFunc = (section: any) => {
      if (section.key === 'custom') return ticket.customFields || [];

      return section.fields.map((field: any) => {
        let fieldValue = ticket[field.id as keyof ITicket];

        // Handle special cases
        if (field.id === 'assignUsers') {
          fieldValue = ticket.TicketAssign;
        } else if (field.id === 'contactId_singleField') {
          fieldValue = ticket.contactId;
        } else if (field.id === 'companyId_singleField') {
          fieldValue = accountId || '';
        }

        return { ...field, values: fieldValue };
      });
    };

    setSections((prev) => {
      const updated = prev.map((section) => ({ ...section, fields: setValueFunc(section) }));
      // Expand the first section if it's not already expanded
      if (updated.length > 0 && !Object.keys(expanded).length) {
        setExpanded({ [updated[0].key]: true });
      }
      return updated;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticket, accountId]);

  const isContactField = (fieldId: string) => fieldId === 'contactId_singleField';

  if (!ticket) return null;

  return (
    <Card sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={1}>
        {sections.map((section, index) => (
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
                  {section.key === 'attachments' &&
                  ticket.attachments &&
                  ticket.attachments.length > 0 ? (
                    <DownloadGCFile fileDetail={ticket.attachments} isCreate={false} />
                  ) : (
                    section.fields.map((field) => (
                      <React.Fragment key={field.id}>
                        <FieldRenderer
                          field={field}
                          t={t}
                          isEdit={isEdit}
                          isLoading={isLoading}
                          updatingFieldKey={updatingFieldKey}
                          onSubmit={onSubmit}
                          isLink={isContactField(field.id) ? contactDetailHref : accountDetailHref}
                          rcdType={isContactField(field.id) ? 'CONTACT' : 'ACCOUNT'}
                        />
                      </React.Fragment>
                    ))
                  )}
                </Stack>
              </Collapse>
            </Box>

            {index < sections.length - 1 && <Divider />}
          </React.Fragment>
        ))}
      </Stack>
    </Card>
  );
}
