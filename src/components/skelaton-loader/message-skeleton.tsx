import React from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

export const MessageSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const skeletonItems = Array.from({ length: count });

  // Different skeleton line patterns for variety
  const linePatterns = [
    [200, 140, 100], // Long message
    [180, 120], // Medium message
    [150, 90], // Short message
    [220, 160, 120], // Long message with 3 lines
    [160], // Single line message
  ];

  return (
    <Box
      sx={{
        px: { xs: 1, sm: 2, md: 3 },
        pt: { xs: 3, sm: 4, md: 5 },
        pb: { xs: 2, sm: 3 },
        flex: 1,
        height: '100%',
        overflowY: 'auto',
        // Subtle gradient background
        background: `linear-gradient(180deg, ${theme.palette.background.default} 0%, ${theme.palette.background.paper} 100%)`,
      }}
    >
      <Stack spacing={isMobile ? 1.5 : 2}>
        {skeletonItems.map((_, index) => {
          const isOutgoing = index % 2 === 0;
          const pattern = linePatterns[index % linePatterns.length];

          return (
            <Box
              key={index}
              sx={{
                display: 'flex',
                justifyContent: isOutgoing ? 'flex-end' : 'flex-start',
                alignItems: 'flex-start',
                px: { xs: 0.5, sm: 1, md: 2 },
                animation: 'fadeIn 0.3s ease-out',
                '@keyframes fadeIn': {
                  from: { opacity: 0, transform: 'translateY(10px)' },
                  to: { opacity: 1, transform: 'translateY(0)' },
                },
                animationDelay: `${index * 0.1}s`,
                animationFillMode: 'both',
              }}
            >
              {/* Avatar skeleton for incoming messages */}
              {!isOutgoing && !isMobile && (
                <Skeleton
                  variant="circular"
                  width={32}
                  height={32}
                  sx={{
                    mr: 1.5,
                    bgcolor: theme.palette.action.selected,
                  }}
                />
              )}

              <Box
                sx={{
                  minWidth: { xs: 60, sm: 80 },
                  maxWidth: { xs: '85%', sm: 320 },
                  p: { xs: 1, sm: 1.5 },
                  borderRadius: 2,
                  borderTopRightRadius: isOutgoing ? (isMobile ? 2 : 0) : 2,
                  borderTopLeftRadius: !isOutgoing ? (isMobile ? 2 : 0) : 2,
                  width: 'fit-content',
                  bgcolor: isOutgoing
                    ? theme.palette.mode === 'dark'
                      ? theme.palette.primary.dark + '40'
                      : theme.palette.primary.light + '20'
                    : theme.palette.action.hover,
                  boxShadow: theme.shadows[1],
                  position: 'relative',
                  // Speech bubble tail for desktop
                  ...(!isMobile && {
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      [isOutgoing ? 'right' : 'left']: -8,
                      width: 0,
                      height: 0,
                      borderStyle: 'solid',
                      borderWidth: '0 8px 8px 0',
                      borderColor: isOutgoing
                        ? `transparent ${
                            theme.palette.mode === 'dark'
                              ? theme.palette.primary.dark + '40'
                              : theme.palette.primary.light + '20'
                          } transparent transparent`
                        : `transparent transparent ${theme.palette.action.hover} transparent`,
                      transform: isOutgoing ? 'rotate(90deg)' : 'rotate(180deg)',
                    },
                  }),
                }}
              >
                {/* Timestamp skeleton */}
                {!isMobile && (
                  <Skeleton
                    variant="text"
                    animation="wave"
                    sx={{
                      width: 40,
                      height: 12,
                      mb: 0.5,
                      bgcolor: theme.palette.action.selected,
                      borderRadius: 0.5,
                      alignSelf: isOutgoing ? 'flex-end' : 'flex-start',
                    }}
                  />
                )}

                {/* Message content skeleton */}
                <Stack spacing={0.5}>
                  {pattern.map((width, i) => (
                    <Skeleton
                      key={i}
                      variant="rounded"
                      animation="wave"
                      sx={{
                        width: { xs: width * 0.8, sm: width },
                        height: { xs: 14, sm: 18 },
                        maxWidth: '100%',
                        bgcolor: theme.palette.action.selected,
                        borderRadius: 1,
                        // Vary the animation slightly for each line
                        animationDuration: `${0.8 + i * 0.1}s`,
                      }}
                    />
                  ))}
                </Stack>
              </Box>

              {/* Avatar skeleton for outgoing messages */}
              {isOutgoing && !isMobile && (
                <Skeleton
                  variant="circular"
                  width={32}
                  height={32}
                  sx={{
                    ml: 1.5,
                    bgcolor: theme.palette.action.selected,
                  }}
                />
              )}
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
};
