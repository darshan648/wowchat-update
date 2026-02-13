import { Link, Tooltip } from '@mui/material';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { truncateText } from 'src/pages/chat/utils/text-formatting';

// ----------------------------------------------------------------------

type ChatHeaderPrimaryProps = {
  displayName: string;
  participants: any;
  lgUp: boolean;
};

export function ChatHeaderPrimary({ displayName, participants, lgUp }: ChatHeaderPrimaryProps) {
  return (
    <Link
      variant="subtitle1"
      component={RouterLink}
      sx={{
        fontSize: { xs: '12px', sm: '14px' },
        cursor: 'pointer',
        color: 'text.primary',
        fontWeight: { xs: 500, sm: 600 },
        lineHeight: { xs: 1.2, sm: 1.4 },
      }}
      href={participants?.contact?.id ? paths.contact.details(participants?.contact?.id) : '#'}
    >
      <Tooltip title={displayName?.length > (lgUp ? 80 : 40) && displayName}>
        <span>{truncateText(displayName, lgUp ? 80 : 40)}</span>
      </Tooltip>
    </Link>
  );
}
