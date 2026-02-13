import type { ReactNode } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { formatTableDate, renderTruncatedText } from '../../utils/table-utils';

import type { CellRendererProps } from '../../utils/table-types';

// ----------------------------------------------------------------------
// Name Cell with Avatar
// ----------------------------------------------------------------------

interface NameCellProps extends CellRendererProps {
  href?: string;
  avatarUrl?: string;
  isSelectRecordDialog?: boolean;
  isSupportReport?: boolean;
}

export function renderNameCell({
  value,
  row,
  href,
  avatarUrl,
  isSelectRecordDialog,
  isSupportReport,
}: NameCellProps): ReactNode {
  const firstChar = value?.charAt(0).toUpperCase() || '?';

  return (
    <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
      {avatarUrl !== undefined && (
        <Avatar
          alt={value}
          src={avatarUrl || undefined}
          sx={{
            transition: 'all 0.3s ease-in-out',
            '&:hover': {
              transform: 'scale(1.1)',
              boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
            },
          }}
        >
          {firstChar}
        </Avatar>
      )}
      <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
        {isSelectRecordDialog || isSupportReport ? (
          <Box>{renderTruncatedText(value)}</Box>
        ) : (
          <Link
            component={RouterLink}
            href={href || '#'}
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
            {renderTruncatedText(value)}
          </Link>
        )}
      </Stack>
    </Box>
  );
}

// ----------------------------------------------------------------------
// Date Cell
// ----------------------------------------------------------------------

interface DateCellProps extends CellRendererProps {
  isTimestamp?: boolean;
}

export function renderDateCell({ value, isTimestamp = false }: DateCellProps): ReactNode {
  const formattedDate = formatTableDate(value, isTimestamp);

  return (
    <>
      <Typography
        variant="body2"
        sx={{
          color: 'primary.primary',
          textDecoration: 'none',
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            color: 'primary.dark',
            transform: 'translateX(2px)',
          },
        }}
      >
        {formattedDate?.date}
      </Typography>

      <Typography
        variant="body2"
        sx={{
          ml: 2,
          fontSize: '0.75rem',
          color: 'text.secondary',
          transition: 'all 0.2s ease-in-out',
        }}
      >
        {formattedDate.time}
      </Typography>
    </>
  );
}

// ----------------------------------------------------------------------
// Link Cell (for contactId, accountName, etc.)
// ----------------------------------------------------------------------

interface LinkCellProps extends CellRendererProps {
  href?: string;
  isSelectRecordDialog?: boolean;
  isSupportReport?: boolean;
}

export function renderLinkCell({
  value,
  href,
  isSelectRecordDialog,
  isSupportReport,
}: LinkCellProps): ReactNode {
  return (
    <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
      <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
        {isSelectRecordDialog || isSupportReport ? (
          <Box>{renderTruncatedText(value)}</Box>
        ) : (
          <Link
            component={RouterLink}
            href={href || '#'}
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
            {renderTruncatedText(value)}
          </Link>
        )}
      </Stack>
    </Box>
  );
}

// ----------------------------------------------------------------------
// Simple Text Cell
// ----------------------------------------------------------------------

export function renderTextCell({ value }: CellRendererProps): ReactNode {
  return <Typography variant="body2">{renderTruncatedText(value)}</Typography>;
}

// ----------------------------------------------------------------------
// Tooltip Text Cell
// ----------------------------------------------------------------------

interface TooltipTextCellProps extends CellRendererProps {
  maxLength?: number;
}

export function renderTooltipTextCell({ value, maxLength = 20 }: TooltipTextCellProps): ReactNode {
  if (!value || value.length <= maxLength) {
    return <Typography variant="body2">{value}</Typography>;
  }

  return (
    <Tooltip title={value}>
      <Typography variant="body2">{renderTruncatedText(value, maxLength)}</Typography>
    </Tooltip>
  );
}
