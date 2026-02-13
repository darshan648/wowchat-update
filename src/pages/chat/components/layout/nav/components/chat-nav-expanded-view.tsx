import Box from '@mui/material/Box';
import { Tooltip } from '@mui/material';
import Typography from '@mui/material/Typography';

import { fToNow } from 'src/utils/format-time';

import { truncateText } from 'src/pages/chat/utils/text-formatting';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

type Props = {
  displayName: string;
  displayText: string;
  lastActivity: string;
  selectedProfileType: any;
  hasUnreadMessages: boolean;
  conversation: any;
  t: (key: string) => string;
};

export function ChatNavExpandedView({
  displayName,
  displayText,
  lastActivity,
  selectedProfileType,
  hasUnreadMessages,
  conversation,
  t,
}: Props) {
  return (
    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
      <Box
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flex: 1 }}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: hasUnreadMessages ? 700 : 600,
              color: 'text.primary',
              fontSize: 14,
            }}
          >
            {truncateText(displayName, 20)}
          </Typography>

          {selectedProfileType?.icon && (
            <Tooltip title={selectedProfileType?.name}>
              <Iconify
                icon={selectedProfileType.icon}
                sx={{ width: 14, height: 14, color: 'text.secondary' }}
              />
            </Tooltip>
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            variant="caption"
            sx={{
              color: 'text.disabled',
              fontSize: 11,
              fontWeight: 500,
            }}
          >
            {fToNow(lastActivity)}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flex: 1 }}>
          <Typography
            variant="body2"
            sx={{
              color: hasUnreadMessages ? 'text.primary' : 'text.secondary',
              fontWeight: hasUnreadMessages ? 500 : 400,
              fontSize: 13,
              lineHeight: 1.3,
            }}
          >
            {truncateText(displayText, 35)}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Label
            variant="filled"
            color={conversation?.status === 'OPEN' ? 'success' : 'error'}
            sx={{
              height: 18,
              fontSize: 10,
              fontWeight: 600,
              px: 0.75,
              minWidth: 45,
            }}
          >
            {conversation?.status === 'OPEN' ? t('OPEN') : t('CLOSE')}
          </Label>

          {hasUnreadMessages && (
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: 'primary.main',
                flexShrink: 0,
              }}
            />
          )}
        </Box>
      </Box>
    </Box>
  );
}
