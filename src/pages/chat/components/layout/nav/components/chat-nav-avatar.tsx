import Box from '@mui/material/Box';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import { useTheme } from '@mui/material/styles';

type Props = {
  conversation: any;
  singleParticipant: any;
  displayName: string;
  hasUnreadMessages: boolean;
  collapse: boolean;
};

export function ChatNavAvatar({
  conversation,
  singleParticipant,
  displayName,
  hasUnreadMessages,
  collapse,
}: Props) {
  const theme = useTheme();

  return (
    <Box sx={{ position: 'relative' }}>
      <Badge
        color="error"
        overlap="circular"
        badgeContent={!collapse && conversation.unreadCount > 0 ? conversation.unreadCount : 0}
        sx={{
          '& .MuiBadge-badge': {
            right: -2,
            top: -2,
            border: `2px solid ${theme.palette.background.paper}`,
            fontSize: 10,
            fontWeight: 700,
            minWidth: 16,
            height: 16,
          },
        }}
      >
        <Avatar
          alt={
            conversation?.channel?.channelType === 'MICROSOFTTEAMS'
              ? displayName?.trim()?.[0] || ''
              : singleParticipant?.firstName?.[0] || singleParticipant?.lastName?.[0] || ''
          }
          src={singleParticipant?.ProfileURL}
          sx={{
            width: collapse ? 40 : 44,
            height: collapse ? 40 : 44,
            fontSize: 14,
            fontWeight: 600,
            ...(hasUnreadMessages && {
              border: `2px solid ${theme.palette.primary.main}`,
            }),
          }}
        >
          {!singleParticipant?.ProfileURL &&
            `${
              conversation?.channel?.channelType === 'MICROSOFTTEAMS'
                ? displayName?.trim()?.[0] || ''
                : singleParticipant?.firstName?.[0] || singleParticipant?.lastName?.[0] || ''
            }`}
        </Avatar>
      </Badge>

      {conversation.isOnline && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 2,
            right: 2,
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: '#44b700', // Keep online status color or usage theme.palette.success.main if preferred
            border: `1.5px solid ${theme.palette.background.paper}`,
          }}
        />
      )}
    </Box>
  );
}