import type { BoxProps } from '@mui/material/Box';
import type { UseNavCollapseReturn } from 'src/pages/chat/hooks/use-collapse-nav';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';

import { Scrollbar } from 'src/components/scrollbar';

import { ChatRoomSingle } from './chat-room-single';
import { ChatRoomSkeleton } from '../misc/chat-skeleton';

// ----------------------------------------------------------------------

const NAV_WIDTH = 280;
const COLLAPSED_NAV_WIDTH = 88;

const StyledToggleButton = styled(IconButton)(({ theme }) => ({
  position: 'absolute',
  top: 16,
  right: 16,
  zIndex: 10,
  backgroundColor: theme.vars.palette.background.paper,
  border: `solid 1px ${theme.vars.palette.divider}`,
  '&:hover': {
    backgroundColor: theme.vars.palette.action.hover,
  },
}));

type Props = BoxProps & {
  loading: boolean;
  participants: any;
  collapseNav: UseNavCollapseReturn;
  messages: any;
  handleUpdateConversation: (labelList: any, id: string) => void;
  selectedConversationId: string | null;
  isTicketListCall: boolean;
};

export function ChatRoom({
  collapseNav,
  participants,
  messages,
  loading,
  handleUpdateConversation,
  selectedConversationId,
  isTicketListCall,
  sx,
  ...other
}: Props) {
  const renderContent = () =>
    loading ? (
      <ChatRoomSkeleton />
    ) : (
      <Scrollbar>
        <ChatRoomSingle
          participant={participants}
          handleUpdateConversation={handleUpdateConversation}
          selectedConversationId={selectedConversationId}
          isTicketListCall={isTicketListCall}
        />
      </Scrollbar>
    );

  return (
    <Box
      sx={[
        (theme) => ({
          position: 'relative',
          minHeight: 0,
          flex: '1 1 auto',
          width: COLLAPSED_NAV_WIDTH,
          flexDirection: 'column',
          display: { xs: 'none', lg: 'flex' },
          borderLeft: `solid 1px ${theme.vars.palette.divider}`,
          transition: theme.transitions.create(['width'], {
            duration: theme.transitions.duration.shorter,
          }),
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {renderContent()}
    </Box>
  );
}
