import Box from '@mui/material/Box';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import { Divider, Typography, CircularProgress } from '@mui/material';

import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';

import { WhatsAppTimer, AssigneeAvatars } from '../../../common';
import { ChatHeaderLifecycleSelector } from './chat-header-lifecycle-selector';

// ----------------------------------------------------------------------

type ChatHeaderMenuActionsProps = {
  menuActions: any;
  participants: any;
  lgUp: boolean;
  isUserDetailsLoader: boolean;
  isTeamDetailsLoader: boolean;
  selectedAssignee: any;
  assigneePopOver: any;
  registered: boolean;
  userPhoneNumber: any;
  handleMakeCall: (contact: any, phone: any) => void;
  handleUpdateStatusConversation: (participants: any) => void;
  loginApiData: any;
  stages: any[];
  selected: string;
  handleLifecycle: (e: any) => void;
  selectMessageChat?: any;
  showCheckBox?: boolean;
  isCreate: boolean;
  isView: boolean;
  handleTicketCreate: () => void;
  confirmDialog: any;
  t: (key: string, params?: any) => string;
};

export function ChatHeaderMenuActions({
  menuActions,
  participants,
  lgUp,
  isUserDetailsLoader,
  isTeamDetailsLoader,
  selectedAssignee,
  assigneePopOver,
  registered,
  userPhoneNumber,
  handleMakeCall,
  handleUpdateStatusConversation,
  loginApiData,
  stages,
  selected,
  handleLifecycle,
  selectMessageChat,
  showCheckBox,
  isCreate,
  isView,
  handleTicketCreate,
  confirmDialog,
  t,
}: ChatHeaderMenuActionsProps) {
  return (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
    >
      <MenuList>
        {/* Mobile-only actions */}
        {!lgUp && (
          <>
            {/* Lifecycle Selector - Reusable Component */}
            <ChatHeaderLifecycleSelector
              loginApiData={loginApiData}
              stages={stages}
              selected={selected}
              handleLifecycle={handleLifecycle}
              t={t}
            />

            <WhatsAppTimer participants={participants} variant="mobile" />

            {isUserDetailsLoader || isTeamDetailsLoader ? (
              <MenuItem disabled>
                <CircularProgress size={16} sx={{ mr: 1 }} />
                {t('LOADING')}
              </MenuItem>
            ) : (
              <MenuItem
                onClick={(event) => {
                  menuActions.onClose();
                  assigneePopOver.onOpen({ currentTarget: menuActions.anchorEl } as any);
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AssigneeAvatars selectedAssignee={selectedAssignee} size="small" max={2} />
                  <Typography sx={{ ml: 0.5 }}>
                    {selectedAssignee.length === 0
                      ? t('ASSIGN_USER_TEAM')
                      : selectedAssignee.map((a: any) => a.name).join(', ')}
                  </Typography>
                </Box>
              </MenuItem>
            )}

            {/* Mobile-only call option */}
            {registered && userPhoneNumber && (
              <MenuItem
                onClick={() => {
                  menuActions.onClose();
                  handleMakeCall(participants?.contact, userPhoneNumber);
                }}
              >
                <Iconify icon="solar:phone-bold" sx={{ mr: 1 }} />
                {t('CALL')}
              </MenuItem>
            )}

            {/* Mobile-only status toggle */}
            <MenuItem
              onClick={() => {
                menuActions.onClose();
                handleUpdateStatusConversation(participants);
              }}
              sx={{
                color: participants?.status === 'OPEN' ? 'error.main' : 'success.main',
              }}
            >
              <Iconify
                icon={participants?.status === 'OPEN' ? 'mdi:chat-remove' : 'mdi:chat-plus'}
                sx={{ mr: 1 }}
              />
              {participants?.status === 'OPEN' ? t('CLOSE_CONVERSATION') : t('OPEN_CONVERSATION')}
            </MenuItem>

            <Divider sx={{ borderStyle: 'dashed' }} />
          </>
        )}

        {/* Common actions */}
        {!['VOICE', 'EMAIL'].includes(participants?.channel?.channelType) && isCreate && isView && (
          <MenuItem
            onClick={() => {
              menuActions.onClose();
              selectMessageChat.onToggle();
            }}
          >
            <Iconify icon="mynaui:message-check-solid" sx={{ mr: 1 }} />
            {showCheckBox ? t('DESELECT_MESSAGE') : t('SELECT_MESSAGE')}
          </MenuItem>
        )}

        {isCreate && isView && (
          <MenuItem onClick={handleTicketCreate} disabled={!isCreate}>
            <Iconify icon="mdi:ticket-confirmation" sx={{ mr: 1 }} />
            {t('CREATE_TICKET')}
          </MenuItem>
        )}

        <Divider sx={{ borderStyle: 'dashed' }} />

        <MenuItem
          onClick={() => {
            menuActions.onClose();
            confirmDialog.onTrue();
          }}
          sx={{ color: 'error.main' }}
        >
          <Iconify icon="solar:trash-bin-trash-bold" sx={{ mr: 1 }} />
          {t('DELETE')}
        </MenuItem>
      </MenuList>
    </CustomPopover>
  );
}
