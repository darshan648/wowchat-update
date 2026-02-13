import { Box, Button, Typography } from '@mui/material';

import { Iconify } from 'src/components/iconify';

interface LoadMoreButtonProps {
  onLoadMore: () => void;
  hasMore: boolean;
  loading?: boolean;
  currentPage: number;
  totalPages: number;
}

/**
 * LoadMoreButton Component
 *
 * Displays a button to load more messages.
 * Shows current page and total pages.
 * Hides when all messages are loaded.
 */
export function LoadMoreButton({
  onLoadMore,
  hasMore,
  loading = false,
  currentPage,
  totalPages,
}: LoadMoreButtonProps) {
  if (!hasMore) return null;

  const remainingMessages = (totalPages - currentPage) * 50;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        py: 2,
        px: 3,
        gap: 1,
      }}
    >
      {loading ? (
        <Typography variant="body2" color="text.secondary">
          Loading more messages...
        </Typography>
      ) : (
        <>
          <Button
            variant="outlined"
            onClick={onLoadMore}
            disabled={loading}
            startIcon={<Iconify icon="eva:arrow-up-fill" />}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              minWidth: 200,
            }}
          >
            Load More Messages
          </Button>
          <Typography variant="caption" color="text.secondary">
            Showing {currentPage * 50} of {totalPages * 50} messages
            {remainingMessages > 0 && ` • ${remainingMessages} more`}
          </Typography>
        </>
      )}
    </Box>
  );
}
