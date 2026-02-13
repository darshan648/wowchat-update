import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';

import { Iconify } from 'src/components/iconify';

import { WhatsAppTimer, AssigneeAvatars } from '../../../common';

// ----------------------------------------------------------------------

type ChatHeaderDesktopActionsProps = {
  participants: any;
  isUserDetailsLoader: boolean;
  isTeamDetailsLoader: boolean;
  selectedAssignee: any;
  assigneePopOver: any;
  labelText: (assignee: any) => string;
  handleUpdateStatusConversation: (participants: any) => void;
  registered: boolean;
  userPhoneNumber: any;
  handleMakeCall: (contact: any, phone: any) => void;
  t: (key: string, params?: any) => string;
};

export function ChatHeaderDesktopActions({
  participants,
  isUserDetailsLoader,
  isTeamDetailsLoader,
  selectedAssignee,
  assigneePopOver,
  labelText,
  handleUpdateStatusConversation,
  registered,
  userPhoneNumber,
  handleMakeCall,
  t,
}: ChatHeaderDesktopActionsProps) {
  return (
    <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 1 }}>
      {/* WhatsApp Timer */}
      <WhatsAppTimer participants={participants} variant="desktop" />

      {/* Assignee Button */}
      {isUserDetailsLoader || isTeamDetailsLoader ? (
        <Box sx={{ py: 1, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress size={20} />
        </Box>
      ) : (
        <IconButton onClick={(event) => assigneePopOver.onOpen(event)}>
          <Tooltip
            title={
              selectedAssignee.length > 0
                ? (() => {
                    const names = selectedAssignee.map((a: any) => a.name || labelText(a));
                    const displayNames = names.slice(0, 3).join(', ');
                    const extraCount = names.length - 3;
                    return extraCount > 0 ? `${displayNames} +${extraCount}` : displayNames;
                  })()
                : t('ASSIGN_USER_TEAM')
            }
            placement="bottom"
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <AssigneeAvatars selectedAssignee={selectedAssignee} size="medium" max={2} />
            </Box>
          </Tooltip>
        </IconButton>
      )}

      {/* Status Toggle Button */}
      <Tooltip
        title={participants?.status === 'OPEN' ? t('CLOSE_CONVERSATION') : t('OPEN_CONVERSATION')}
        placement="bottom"
      >
        <IconButton
          onClick={() => handleUpdateStatusConversation(participants)}
          size="small"
          sx={{
            color: participants?.status === 'OPEN' ? 'error.main' : 'success.main',
          }}
        >
          <Iconify icon={participants?.status === 'OPEN' ? 'mdi:chat-remove' : 'mdi:chat-plus'} />
        </IconButton>
      </Tooltip>

      {/* Call Button */}
      {registered && userPhoneNumber && (
        <IconButton onClick={() => handleMakeCall(participants?.contact, userPhoneNumber)}>
          <Tooltip title={t('CALL')} placement="bottom">
            <Iconify icon="solar:phone-bold" />
          </Tooltip>
        </IconButton>
      )}
    </Box>
  );
}
