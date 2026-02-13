import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';

import { getAssigneName } from 'src/utils/commonUtils';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useCustomField } from 'src/pages/setting/hooks/use-custom-field';

import { DetailsPageCommon } from 'src/components/details/details';

import { ContactDetails } from './components/contact-details';
import { useGetContactDtlMutation } from './slice/contactsApi';

import type { IContact } from './contacts.types';

// ----------------------------------------------------------------------

const metadata = { title: `Contact Details | Contact - ${CONFIG.appName}` };

export default function ContactDetailsPage() {
  const { t } = useTranslate('navbar');
  const { id = '' } = useParams();

  const { _fieldList: customFieldDefs } = useCustomField({ moduleName: 'contact' });
  const [getContactDtl, { isLoading }] = useGetContactDtlMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const [currentUser, setCurrentUser] = useState<IContact | null>(null);

  useEffect(() => {
    if (!id) return;

    getContactDtl(id)
      .unwrap()
      .then(async (res) => {
        const contactDtl = res?.data?.contact ?? null;

        if (!contactDtl) {
          setCurrentUser(null);
          return;
        }

        // Fetch profile image URL (if exists)
        const profileUrl = contactDtl.ProfileURL
          ? (await getMediaUrl({ fileName: contactDtl.ProfileURL }))?.data || null
          : null;

        // Format contact details similar to account details
        const updatedContactDtl = {
          ...contactDtl,
          ProfileURL: profileUrl,

          phone:
            contactDtl.phone && !contactDtl.phone.includes('+')
              ? `+${contactDtl.phone}`
              : (contactDtl.phone ?? ''),

          assignUserListName:
            contactDtl.ContactAssign?.map((assign: any) =>
              getAssigneName(
                assign.assignedType === 'USER' ? assign.assignedUser : assign.assignedTeam,
                assign.assignedType
              )
            ) ?? [],

          // Merge assigned user/team details
          ContactAssign:
            contactDtl.ContactAssign?.map((assign: any) => ({
              ...(assign.assignedUser || {}),
              ...(assign.assignedTeam || {}),
              assignedType: assign.assignedType,
            })) ?? [],

          customFields: customFieldDefs.map((def: any) => ({
            ...def,
            values: contactDtl.customData?.[def.name || def.id] || '',
          })),
        };

        setCurrentUser(updatedContactDtl);
      })
      .catch(() => {
        toast.error('Contact Detail Not Found.');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, customFieldDefs]); // Add customFieldDefs dependency to re-run when defs load

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={
          currentUser?.firstName || currentUser?.lastName
            ? `${currentUser?.firstName ?? ''} ${currentUser?.lastName ?? ''}`.trim()
            : 'Unknown'
        }
        backHref={paths.contact.root}
        breadcrumbsLink={[
          { name: `${t('CONTACTS')}`, href: paths.contact.root },
          {
            name:
              currentUser?.firstName || currentUser?.lastName
                ? `${currentUser?.firstName ?? ''} ${currentUser?.lastName ?? ''}`.trim()
                : 'Unknown',
          },
        ]}
        components={
          <ContactDetails
            currentUser={currentUser}
            isLoading={isLoading}
            setCurrentUser={setCurrentUser}
          />
        }
      />
    </>
  );
}
