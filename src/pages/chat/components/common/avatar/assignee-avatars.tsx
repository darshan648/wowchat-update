import Avatar from '@mui/material/Avatar';
import { AvatarGroup, avatarGroupClasses } from '@mui/material';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type AssigneeAvatarsProps = {
  selectedAssignee: any[];
  size?: 'small' | 'medium' | 'large';
  max?: number;
};

export function AssigneeAvatars({
  selectedAssignee,
  size = 'medium',
  max = 2,
}: AssigneeAvatarsProps) {
  const avatarSize = size === 'small' ? 20 : size === 'large' ? 40 : 30;
  const fontSize = size === 'small' ? 12 : size === 'large' ? 16 : 12;

  if (selectedAssignee.length === 0) {
    return <Iconify icon="mingcute:user-add-2-fill" />;
  }

  return (
    <AvatarGroup
      max={max}
      sx={{
        display: 'inline-flex',
        pointerEvents: size === 'medium' ? 'none' : 'inherit',
        [`& .${avatarGroupClasses.avatar}`]: {
          width: avatarSize,
          height: avatarSize,
          fontSize,
          ...(size === 'medium' && {
            cursor: 'default',
            transition: 'none',
            '&:hover': {
              transform: 'none',
              opacity: 1,
            },
          }),
        },
      }}
    >
      {selectedAssignee.map((assignee: any, index: number) => (
        <Avatar
          key={index}
          alt={assignee?.firstName || assignee?.lastName || assignee?.name || 'Unknown'}
          src={assignee?.ProfileURL}
        >
          {!assignee?.ProfileURL &&
            `${assignee?.firstName?.[0] || assignee?.lastName?.[0] || assignee?.name?.[0] || ''}`}
        </Avatar>
      ))}
    </AvatarGroup>
  );
}