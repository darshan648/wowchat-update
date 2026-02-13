import type { RootState } from 'src/redux/store';

import React from 'react';

import { Stack } from '@mui/material';
import Grid from '@mui/material/Grid2';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';

import { LoadingScreen } from 'src/components/loading-screen';

import { CommentPanel } from './comment-panel';
import { type ITicket } from '../tickets.types';
import { TicketHeaderCard } from './ticket-header-card';
import { TicketInfoSections } from './ticket-info-sections';
import { useTicketUpdater } from '../hooks/use-ticket-updater';

interface ITicketDetails {
  currentTicket: ITicket | null;
  loadingTicket: boolean;
  ticketUpdateHandler: (updatedData: ITicket) => void;
}

export function TicketDetails({
  currentTicket,
  loadingTicket,
  ticketUpdateHandler,
}: ITicketDetails) {
  const { t } = useTranslate('translation');
  const { isEdit: isEditTicket } = useModulePermissions('ticket');
  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);

  const loginUserId =
    loginApiData && typeof loginApiData === 'object' && 'id' in loginApiData
      ? (loginApiData as any).id
      : null;

  const contactDetailHref = (id: string): string => paths.contact.details(id);
  const accountDetailHref = (id: string): string => paths.account.details(id);

  const { localTicket, updatingFieldKey, handleSubmit } = useTicketUpdater({
    currentTicket,
    ticketUpdateHandler,
    loginUserId,
    t,
  });

  if (loadingTicket) {
    return (
      <Grid container spacing={3} sx={{ my: 1, height: '70vh' }}>
        <LoadingScreen />
      </Grid>
    );
  }

  return (
    <Grid container spacing={3}>
      {/* LEFT SECTION - Ticket Details */}
      <Grid size={{ xs: 12, lg: 3 }}>
        <Stack spacing={3}>
          <TicketHeaderCard ticket={localTicket} isLoading={loadingTicket} t={t} />

          <TicketInfoSections
            t={t}
            isLoading={loadingTicket}
            isEdit={isEditTicket}
            ticket={localTicket}
            updatingFieldKey={updatingFieldKey}
            onSubmit={handleSubmit}
            contactDetailHref={contactDetailHref}
            accountDetailHref={accountDetailHref}
          />
        </Stack>
      </Grid>

      {/* RIGHT SECTION - Activity/Comments */}
      <Grid size={{ xs: 12, lg: 9 }}>
        <CommentPanel currentTicket={currentTicket} />
      </Grid>
    </Grid>
  );
}
