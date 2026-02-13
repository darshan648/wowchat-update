import Box from '@mui/material/Box';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import ListItemText from '@mui/material/ListItemText';

import { ChatHeaderPrimary } from './chat-header-primary';
import { ChatHeaderSecondary } from './chat-header-secondary';

// ----------------------------------------------------------------------

type ChatHeaderSingleProps = {
  participants: any;
  displayName: string;
  selectedProfileType: any;
  lgUp: boolean;
  t: (key: string, params?: any) => string;
};

export function ChatHeaderSingle({
  participants,
  displayName,
  selectedProfileType,
  lgUp,
  t,
}: ChatHeaderSingleProps) {
  return (
    <Box
      sx={{
        gap: { xs: 1, sm: 2 },
        display: 'flex',
        alignItems: 'center',
        flex: 1,
        minWidth: 0,
      }}
    >
      <Badge sx={{ position: 'relative' }} badgeContent="">
        <Avatar
          alt={participants?.contact?.firstName || participants?.contact?.lastName}
          src={
            participants?.contact?.ProfileURL ||
            participants?.contact?.firstName ||
            participants?.contact?.lastName ||
            'Unknow'
          }
          sx={{
            width: { xs: 36, sm: 48 },
            height: { xs: 36, sm: 48 },
          }}
        />
      </Badge>

      <ListItemText
        primary={
          <ChatHeaderPrimary displayName={displayName} participants={participants} lgUp={lgUp} />
        }
        secondary={
          <ChatHeaderSecondary
            participants={participants}
            selectedProfileType={selectedProfileType}
            t={t}
          />
        }
        sx={{
          minWidth: 0,
          '& .MuiListItemText-primary': {
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          },
        }}
      />
    </Box>
  );
}
