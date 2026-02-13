import type { RootState } from 'src/redux/store';
import type { IContact } from 'src/pages/contacts/contacts.types';

import React from 'react';

import { Box, Stack, Grid2 as Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';

import { ProfileCard } from 'src/components/details-page';

import { ContactLabels } from './contact-labels';
import { RelatedTabsCard } from './related-tabs-card';
import { useContactTabs } from '../hooks/use-contact-tabs';
import { ContactInfoSections } from './contact-info-sections';
import { useContactUpdater } from '../hooks/use-contact-updater';
import { useMakeCallDialog } from '../hooks/use-make-call-dialog';

type Props = {
  currentUser: IContact | null;
  isLoading: boolean;
  setCurrentUser: React.Dispatch<React.SetStateAction<IContact | null>>;
};

export function ContactDetails({ currentUser, isLoading, setCurrentUser }: Props) {
  const { t } = useTranslate('translation');

  const { loginApiData } = useAppSelector((state) => (state as RootState).auth);
  const loginUserId =
    loginApiData && typeof loginApiData === 'object' && 'id' in loginApiData
      ? (loginApiData as any).id
      : null;

  const { isEdit } = useModulePermissions('contact');
  const { isView: canSeeTickets } = useModulePermissions('ticket');
  const { isView: canSeeInbox } = useModulePermissions('inbox');

  const { activeTab, setActiveTab, visibleNavItems } = useContactTabs({
    canSeeTickets,
    canSeeInbox,
  });
  const { openForUser, dialog } = useMakeCallDialog(t);

  const { localUser, updatingFieldKey, handleSubmit } = useContactUpdater({
    currentUser,
    setCurrentUser,
    loginUserId,
    t,
  });

  const handlePhoneNumberClick = () => openForUser(localUser);

  return (
    <Box>
      <Grid container spacing={3}>
        {/* LEFT SECTION */}
        <Grid size={{ xs: 12, md: 3 }}>
          <Stack spacing={3}>
            <ProfileCard
              t={t}
              isLoading={isLoading}
              isEdit={isEdit}
              user={localUser}
              onSubmit={handleSubmit}
              onCallClick={handlePhoneNumberClick}
              chipLabel="CONTACT"
              renderName={(u) => `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim() || '-'}
              renderExtraSection={(user) =>
                user.labels?.length ? <ContactLabels labels={user.labels} t={t} /> : null
              }
            />

            <ContactInfoSections
              t={t}
              isLoading={isLoading}
              isEdit={isEdit}
              user={localUser}
              updatingFieldKey={updatingFieldKey}
              onSubmit={handleSubmit}
              onCallClick={handlePhoneNumberClick}
            />
          </Stack>
        </Grid>

        {/* RIGHT SECTION */}
        <Grid size={{ xs: 12, md: 9 }}>
          <RelatedTabsCard
            t={t}
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            navItems={visibleNavItems}
            currentUser={currentUser}
          />
        </Grid>
      </Grid>

      {dialog}
    </Box>
  );
}
