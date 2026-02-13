import Box from '@mui/material/Box';
import { Tooltip } from '@mui/material';
import Typography from '@mui/material/Typography';

import { truncateText } from 'src/pages/chat/utils/text-formatting';

import { ChatNavAvatar } from './chat-nav-avatar';

type Props = {
  displayName: string;
  displayText: string;
  hasUnreadMessages: boolean;
  conversation: any;
  singleParticipant: any;
  collapse: boolean;
};

export function ChatNavCollapsedView({
  displayName,
  displayText,
  hasUnreadMessages,
  conversation,
  singleParticipant,
  collapse,
}: Props) {
  return (
    <Tooltip
      title={
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {displayName}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {displayText}
          </Typography>
        </Box>
      }
      placement="right"
      arrow
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
        <ChatNavAvatar
          conversation={conversation}
          singleParticipant={singleParticipant}
          displayName={displayName}
          hasUnreadMessages={hasUnreadMessages}
          collapse={collapse}
        />
        <Typography
          variant="caption"
          sx={{
            fontSize: 10,
            fontWeight: hasUnreadMessages ? 700 : 500,
            color: hasUnreadMessages ? 'primary.main' : 'text.secondary',
            maxWidth: 40,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {truncateText(displayName, 6)}
        </Typography>
      </Box>
    </Tooltip>
  );
}
