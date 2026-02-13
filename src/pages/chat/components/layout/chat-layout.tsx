import type { Theme, SxProps } from '@mui/material/styles';

import { Drawer, useMediaQuery } from '@mui/material';
import { styled, useTheme } from '@mui/material/styles';

import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------

type ChatLayoutProps = React.ComponentProps<'div'> & {
  sx?: SxProps<Theme>;
  slots: {
    nav: React.ReactNode;
    pannel: React.ReactNode;
    main: React.ReactNode;
    header: React.ReactNode;
    details: React.ReactNode;
  };
  detailsOpen?: boolean;
  mobileDetailsOpen?: boolean;
  onCloseMobileDetails?: () => void;
};

export function ChatLayout({
  slots,
  sx,
  detailsOpen,
  mobileDetailsOpen,
  onCloseMobileDetails,
  ...other
}: ChatLayoutProps) {
  const settings = useSettingsContext();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  // For screens between md (768px) and lg (1200px), use drawer instead of inline details
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  const shouldUseDrawer = isMobile || isTablet;
  const isNavMini = settings.state.pannelLayout === 'mini';

  return (
    <LayoutRoot
      sx={{
        flexDirection: { xs: 'column', md: 'row' },
        ...(isMobile && {
          borderRadius: 0,
          boxShadow: 'none',
        }),
        ...sx,
      }}
      {...other}
    >
      {/* Only show panel on desktop, mobile uses drawer */}
      {!isMobile && (
        <LayoutPannel isNavMini={isNavMini} isMobile={isMobile}>
          {slots.pannel}
        </LayoutPannel>
      )}

      {/* Panel for mobile is handled within the ChatPannel component itself */}
      {isMobile && !detailsOpen && slots.pannel}

      <LayoutNav
        sx={{ display: { xs: detailsOpen ? 'none' : 'flex', md: 'flex' }, height: '100%' }}
      >
        {slots.nav}
      </LayoutNav>

      <LayoutContainer sx={{ display: { xs: detailsOpen ? 'flex' : 'none', md: 'flex' } }}>
        <LayoutHeader>{slots.header}</LayoutHeader>

        <LayoutContent>
          <LayoutMain>{slots.main}</LayoutMain>
          {/* Only show inline details for large screens (lg and above) */}
          {!shouldUseDrawer && <LayoutDetails>{slots.details}</LayoutDetails>}
        </LayoutContent>
      </LayoutContainer>

      {/* Use drawer for mobile and tablet screens (below lg) */}
      {shouldUseDrawer && (
        <Drawer
          anchor="right"
          open={mobileDetailsOpen}
          onClose={onCloseMobileDetails}
          sx={{ '& .MuiDrawer-paper': { width: 'auto', maxWidth: '100%' } }}
        >
          {slots.details}
        </Drawer>
      )}
    </LayoutRoot>
  );
}

// ----------------------------------------------------------------------

const LayoutRoot = styled('div')(({ theme }) => ({
  minHeight: 0,
  flex: '1 1 0',
  display: 'flex',
  position: 'relative',
  boxShadow: theme.vars.customShadows.card,
  borderRadius: theme.shape.borderRadius * 2,
  backgroundColor: theme.vars.palette.background.paper,
}));

const LayoutHeader = styled('div')(({ theme }) => ({
  height: 72,
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  // padding: theme.spacing(1, 1, 1, 2.5),
  borderBottom: `solid 1px ${theme.vars.palette.divider}`,
  width: '100%',
  position: 'relative',
  zIndex: 1,
}));

const LayoutNav = styled('div')(() => ({
  display: 'flex',
  flexDirection: 'column',
}));

const LayoutPannel = styled('div')<{ isNavMini: boolean; isMobile?: boolean }>(
  ({ isNavMini, isMobile }) => ({
    display: 'flex',
    flexDirection: isMobile ? 'row' : 'column',
    width: isMobile ? '100%' : isNavMini ? 80 : 225,
    height: isMobile ? 'auto' : '100%',
    order: isMobile ? 1 : 0,
    minHeight: isMobile ? '60px' : 'auto',
    maxHeight: isMobile ? '60px' : 'none',
    overflowX: isMobile ? 'auto' : 'hidden',
    overflowY: isMobile ? 'hidden' : 'auto',
    flexShrink: 0, // Prevent panel from shrinking
    position: 'relative', // Ensure proper positioning
    zIndex: 1, // Ensure proper stacking order
  })
);

const LayoutContainer = styled('div')(() => ({
  minWidth: 0,
  display: 'flex',
  flex: '1 1 auto',
  flexDirection: 'column',
  position: 'relative',
  overflow: 'hidden',
  height: '100%', // Ensure full height
}));

const LayoutContent = styled('div')(() => ({
  minHeight: 0,
  display: 'flex',
  flex: '1 1 auto',
}));

const LayoutMain = styled('div')(() => ({
  minWidth: 0,
  display: 'flex',
  flex: '1 1 auto',
  flexDirection: 'column',
  position: 'relative',
  overflow: 'hidden', // Prevent content overflow
  height: '100%', // Ensure full height
}));

const LayoutDetails = styled('div')(() => ({
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
}));
