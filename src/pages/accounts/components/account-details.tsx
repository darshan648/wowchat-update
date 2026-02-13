import type { RootState } from 'src/redux/store';
import type { IAccount } from 'src/pages/accounts/accounts.types';

import React from 'react';

import { Box, Stack, Grid2 as Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';

import { ProfileCard } from 'src/components/details-page';

import { RelatedTabsCard } from './related-tabs-card';
import { useAccountTabs } from '../hooks/use-account-tabs';
import { AccountInfoSections } from './account-info-sections';
import { useAccountUpdater } from '../hooks/use-account-updater';
import { useMakeCallDialog } from '../hooks/use-make-call-dialog';

type Props = {
  currentUser: IAccount | null;
  isLoading: boolean;
  setCurrentUser: React.Dispatch<React.SetStateAction<IAccount | null>>;
};

export function AccountDetails({ currentUser, isLoading, setCurrentUser }: Props) {
  const { t } = useTranslate('translation');

  const { loginApiData } = useAppSelector((state) => (state as RootState).auth);
  const loginUserId =
    loginApiData && typeof loginApiData === 'object' && 'id' in loginApiData
      ? (loginApiData as any).id
      : null;

  const { isEdit } = useModulePermissions('company');
  const { isView: canSeeContacts } = useModulePermissions('contact');
  const { isView: canSeeTickets } = useModulePermissions('ticket');

  const { activeTab, setActiveTab, visibleNavItems } = useAccountTabs({
    canSeeContacts,
    canSeeTickets,
  });
  const { openForUser, dialog } = useMakeCallDialog(t);

  const { localUser, updatingFieldKey, handleSubmit } = useAccountUpdater({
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
              chipLabel="ACCOUNT"
              renderName={(user) => user?.name || '-'}
            />

            <AccountInfoSections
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
