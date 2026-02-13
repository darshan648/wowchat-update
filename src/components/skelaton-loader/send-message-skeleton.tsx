import { Box, Stack, Skeleton, useTheme, useMediaQuery } from '@mui/material';

export const SendMessageSkeleton = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'flex-start',
        px: { xs: 0.5, sm: 1, md: 2 },
        py: { xs: 1, sm: 1.5 },
        animation: 'fadeIn 0.3s ease-out',
        '@keyframes fadeIn': {
          from: { opacity: 0, transform: 'translateY(10px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      {/* Message bubble - should come first when using flex-end */}
      <Box
        sx={{
          minWidth: { xs: 60, sm: 80 },
          maxWidth: { xs: '85%', sm: 320 },
          p: { xs: 1, sm: 1.5 },
          borderRadius: 2,
          borderTopRightRadius: isMobile ? 2 : 0,
          borderTopLeftRadius: 2,
          width: 'fit-content',
          bgcolor:
            theme.palette.mode === 'dark'
              ? theme.palette.primary.dark + '40'
              : theme.palette.primary.light + '20',
          boxShadow: theme.shadows[1],
          position: 'relative',
          // Speech bubble tail for desktop
          ...(!isMobile && {
            '&::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              right: -8,
              width: 0,
              height: 0,
              borderStyle: 'solid',
              borderWidth: '0 8px 8px 0',
              borderColor: `transparent ${
                theme.palette.mode === 'dark'
                  ? theme.palette.primary.dark + '40'
                  : theme.palette.primary.light + '20'
              } transparent transparent`,
              transform: 'rotate(90deg)',
            },
          }),
        }}
      >
        {/* Timestamp skeleton for desktop */}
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
              alignSelf: 'flex-end',
            }}
          />
        )}

        {/* Message content skeleton */}
        <Stack spacing={0.5}>
          {[200, 140, 100].map((width, i) => (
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
                animationDuration: `${0.8 + i * 0.1}s`,
              }}
            />
          ))}
        </Stack>
      </Box>

      {/* Avatar skeleton for outgoing message on desktop - should come AFTER the message */}
      {!isMobile && (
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
};
