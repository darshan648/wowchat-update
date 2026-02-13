import { Box, Stack, Avatar, Skeleton, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

type EmailSkeletonProps = {
  number?: number;
};

export const EmailSkeleton = ({ number = 2 }: EmailSkeletonProps) => (
  <Stack spacing={2} sx={{ px: 2, py: 3, height: '100%' }}>
    {[...Array(number)].map((_, index) => (
      <Box
        key={index}
        sx={{
          borderRadius: 2,
          border: (theme) => `1px solid ${theme.palette.divider}`,
          bgcolor: 'background.paper',
          overflow: 'hidden',
          maxHeight: 300,
        }}
      >
        <Stack spacing={1} sx={{ p: 2 }}>
          {/* Header Skeleton */}
          <Box display="flex" alignItems="center">
            <Avatar sx={{ mr: 2, width: 40, height: 40 }} />
            <Stack flexGrow={1}>
              <Skeleton variant="text" width="40%" height={18} />
              <Skeleton variant="text" width="60%" height={16} />
            </Stack>
            <IconButton size="small" disabled>
              <Iconify icon="eva:chevron-down-fill" />
            </IconButton>
          </Box>

          {/* Collapsed/Expanded Content Skeleton */}
          <Stack spacing={1} sx={{ pl: 6, pt: 1 }}>
            {/* From / To */}
            <Skeleton variant="text" width="60%" height={16} />
            <Skeleton variant="text" width="50%" height={16} />

            {/* Body */}
            <Box
              sx={{
                px: 2,
                py: 2,
                borderRadius: 1,
                border: (theme) => `1px solid ${theme.palette.divider}`,
                bgcolor: 'background.neutral',
              }}
            >
              <Skeleton variant="text" width="90%" height={18} />
              <Skeleton variant="text" width="80%" height={18} sx={{ mt: 1 }} />
              <Skeleton variant="text" width="70%" height={18} sx={{ mt: 1 }} />
            </Box>

            {/* Attachments */}
            <Skeleton
              variant="rectangular"
              width={160}
              height={32}
              sx={{ mt: 2, borderRadius: 1 }}
            />

            {/* Timestamp */}
            <Skeleton
              variant="text"
              width="40%"
              height={14}
              sx={{ alignSelf: 'flex-end', mt: 2 }}
            />
          </Stack>
        </Stack>
      </Box>
    ))}
  </Stack>
);
