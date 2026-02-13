import MenuItem from '@mui/material/MenuItem';

import { TimerSince } from 'src/pages/chat/channel/whatsapp/components/timer-since';

// ----------------------------------------------------------------------

type WhatsAppTimerProps = {
  participants: any;
  variant?: 'desktop' | 'mobile' | 'inline';
};

export function WhatsAppTimer({
  participants,
  variant = 'desktop',
}: WhatsAppTimerProps) {
  // Only show for WhatsApp channels with messages
  if (
    !participants ||
    !participants?.lastMessage ||
    participants.channel?.channelType !== 'WHATSAPP'
  ) {
    return null;
  }

  // Mobile variant wraps in MenuItem
  if (variant === 'mobile') {
    return (
      <MenuItem>
        <TimerSince recipients={participants} />
      </MenuItem>
    );
  } 

  // Desktop and inline variants render directly
  return <TimerSince recipients={participants} />;
}