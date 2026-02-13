import type { TFunction } from 'i18next';
import type { ITicket } from 'src/pages/tickets/tickets.types';

import React from 'react';

import { Box, Card, Stack, Skeleton, Typography } from '@mui/material';

import { htmlToText } from 'src/utils/commonUtils';

import { StatusPriorityChips } from 'src/components/details-page';
import { statusColors, priorityColors } from 'src/components/details-page/config/status-colors';

type Props = {
  ticket: ITicket | null;
  isLoading: boolean;
  t: TFunction;
};

export function TicketHeaderCard({ ticket, isLoading, t }: Props) {
  return (
    <Card sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <Box sx={{ flex: 1 }}>
            {isLoading ? (
              <Skeleton variant="text" sx={{ fontSize: '1.5rem', width: '100%' }} />
            ) : (
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {ticket?.title}
              </Typography>
            )}

            {/* Status and Priority Chips */}
            <StatusPriorityChips
              status={ticket?.status}
              priority={ticket?.priority}
              statusColors={statusColors}
              priorityColors={priorityColors}
              t={t}
            />
          </Box>

          {/* Ticket ID */}
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              {t('TICKET_NO')}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              #{ticket && 'ticketNo' in ticket && String(ticket.ticketNo)}
            </Typography>
          </Box>
        </Box>

        {/* Description */}
        {ticket?.description && (
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              {t('DESCRIPTION')}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
              {htmlToText(ticket.description)}
            </Typography>
          </Box>
        )}
      </Stack>
    </Card>
  );
}
