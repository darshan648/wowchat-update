import Link from '@mui/material/Link';
import { Box, Stack, Avatar } from '@mui/material';

import { RouterLink } from 'src/routes/components';

// ----------------------------------------------------------------------

type Props = {
  row: any;
  headCellId: string;
  isSuperAdmin: boolean;
  editHref: (id: string) => string;
  tenantUserDetailsHref?: (tenantId: string, id: string) => string;
};

// ----------------------------------------------------------------------

export function RowCellUserProfile({
  row,
  headCellId,
  isSuperAdmin,
  editHref,
  tenantUserDetailsHref,
}: Props) {
  const firstChar =
    'name' in row
      ? row.name
      : 'firstName' in row
        ? row.firstName || row.lastName
        : 'teamName' in row
          ? row.teamName
          : undefined;

  const rowData = row as any;
  const showAvatar = 'ProfileURL' in row && headCellId !== 'email';
  const profileUrl = 'ProfileURL' in row ? row.ProfileURL : undefined;

  const displayName =
    rowData?.firstName || rowData?.lastName
      ? `${rowData?.firstName || ''} ${rowData?.lastName || ''}`
      : 'email' in row
        ? row.email
        : '';

  const subText = rowData?.firstName || rowData?.lastName ? ('email' in row ? row.email : '') : '';

  const href =
    'id' in row
      ? isSuperAdmin
        ? tenantUserDetailsHref
          ? tenantUserDetailsHref(rowData?.tenantId, row.id)
          : '#'
        : editHref(row.id)
      : '#';

  return (
    <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
      {showAvatar && (
        <Avatar
          alt={firstChar}
          src={profileUrl || undefined}
          sx={{
            transition: 'all 0.3s ease-in-out',
            '&:hover': {
              transform: 'scale(1.1)',
              boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
            },
          }}
        >
          {firstChar?.charAt(0).toUpperCase()}
        </Avatar>
      )}

      <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
        <Link
          component={RouterLink}
          href={href}
          color="inherit"
          sx={{
            cursor: 'pointer',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              color: 'primary.main',
              transform: 'translateX(4px)',
            },
          }}
        >
          {displayName}
        </Link>
        <Box
          component="span"
          sx={{
            color: 'text.disabled',
            transition: 'all 0.2s ease-in-out',
          }}
        >
          {subText}
        </Box>
      </Stack>
    </Box>
  );
}
