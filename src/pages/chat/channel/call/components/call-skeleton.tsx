import React from 'react';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';

const CallSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  const skeletonItems = Array.from({ length: count });

  return (
    <Box
      sx={{
        px: 3,
        pt: 5,
        pb: 3,
        flex: '1 1 auto',
        height: '100%',
        overflowY: 'auto',
        scrollBehavior: 'smooth',
      }}
    >
      {skeletonItems.map((_, index) => (
        <Box
          key={index}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding:
              'var(--spacing-15, 12px) var(--spacing-2, 16px) var(--spacing-15, 12px) var(--spacing-15, 12px);',
            borderBottom: 'dashed 1px rgba(var(--palette-grey-500Channel) / 0.32)',
          }}
        >
          <Box sx={{ display: 'flex' }}>
            {/* Avatar Skeleton */}
            <Skeleton variant="circular" width={50} height={50} />

            <Box sx={{ ml: 2, flex: 1 }}>
              {/* Name Skeleton */}
              <Skeleton variant="text" width={180} height={28} />
              {/* Phone + Date Skeleton */}
              <Skeleton variant="text" width={240} height={20} />
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Skeleton variant="circular" width={30} height={30} sx={{ mx: 0.5 }} />
            <Skeleton variant="circular" width={30} height={30} sx={{ mx: 0.5 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export default CallSkeleton;
