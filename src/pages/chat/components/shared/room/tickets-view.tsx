import { useState } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

import { Box, Card, Stack, Button, Typography, CardContent } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';
import { TicketAddEditForm } from 'src/pages/tickets/components/ticket-add-edit-form';

import { Iconify } from 'src/components/iconify';

import { ChatTickets } from './chat-tickets';

// ----------------------------------------------------------------------

export interface TicketsViewProps {
  tickets: any[];
  onUpdateStatus: (ticketId: string, status: string) => void;
  isEditTicket: boolean;
  noTicketsText: string;
  participant: any;
  loginApiData?: any;
  selectedMessageList?: any;
  handleAddTicket?: () => void;
}

export function TicketsView({
  tickets,
  onUpdateStatus,
  isEditTicket,
  noTicketsText,
  participant,
  loginApiData,
  selectedMessageList,
  handleAddTicket,
}: TicketsViewProps) {
  const { t } = useTranslate('translation');
  const { isCreate, isView } = useModulePermissions('ticket');

  const ticketFormDialog = useBoolean();
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [loader, setLoader] = useState(false);

  const getDescriptionFromMessageList = (messageList: { id: string; message: string }[]) =>
    messageList.map((msg) => msg.message).join('<br />');

  // ----------------------------------------------------------
  // HANDLE CREATE TICKET ACTION
  // ----------------------------------------------------------
  const handleCreateTicketClick = () => {
    ticketFormDialog.onTrue();
    setSelectedTicket({
      contact: participant?.contact,
      assignedId: participant?.assignedId,
      assignedType: participant?.assignedType,
      description: getDescriptionFromMessageList(selectedMessageList),
      status: 'open',
      priority: 'normal',
      Ticketassign: [
        {
          ...loginApiData,
          assignedType: 'USER',
        },
      ],
    });
  };

  // ----------------------------------------------------------
  // EMPTY VIEW
  // ----------------------------------------------------------
  if (!tickets?.length) {
    return (
      <Box>
        {isCreate && isView && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              size="small"
              variant="contained"
              onClick={handleCreateTicketClick}
              disabled={!isCreate}
              startIcon={<Iconify icon="mdi:ticket-confirmation" width={16} height={16} />}
              sx={{ mb: 1, mt: 1, p: 1, fontSize: '1rem' }}
            >
              {t('CREATE_TICKET')}
            </Button>
          </Box>
        )}
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Iconify
            icon="ic:outline-confirmation-number"
            width={48}
            sx={{ color: 'text.disabled', mb: 1 }}
          />

          <Typography variant="body2" color="text.secondary">
            {noTicketsText}
          </Typography>

          {/* Ticket Create Dialog */}
          {ticketFormDialog.value && (
            <TicketAddEditForm
              open={ticketFormDialog.value}
              onClose={ticketFormDialog.onFalse}
              setLoader={setLoader}
              selectedTicket={selectedTicket}
              handleAddTicket={handleAddTicket}
              customFields={[]}
            />
          )}
        </Box>
      </Box>
    );
  }

  // ----------------------------------------------------------
  // TICKETS LIST VIEW
  // ----------------------------------------------------------
  return (
    <Stack spacing={1.25}>
      {/* CREATE TICKET BUTTON (TOP RIGHT OR FULL WIDTH) */}
      {isCreate && isView && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            size="small"
            variant="contained"
            onClick={handleCreateTicketClick}
            startIcon={<Iconify icon="mdi:ticket-confirmation" width={16} height={16} />}
            disabled={!isCreate}
            sx={{ mb: 1, mt: 1, p: 1, fontSize: '1rem' }}
          >
            {t('CREATE_TICKET')}
          </Button>
        </Box>
      )}

      {/* TICKET LIST */}
      {tickets.map((ticket, idx) => (
        <Card key={idx} variant="outlined">
          <CardContent sx={{ p: 1.25, '&:last-child': { pb: 1.25 } }}>
            <ChatTickets
              ticket={ticket}
              handleUpdateTicketStatus={onUpdateStatus}
              isEditTicket={isEditTicket}
            />
          </CardContent>
        </Card>
      ))}

      {/* Ticket Create Dialog */}
      {ticketFormDialog.value && (
        <TicketAddEditForm
          open={ticketFormDialog.value}
          onClose={ticketFormDialog.onFalse}
          setLoader={setLoader}
          selectedTicket={selectedTicket}
          handleAddTicket={handleAddTicket}
          customFields={[]}
        />
      )}
    </Stack>
  );
}
