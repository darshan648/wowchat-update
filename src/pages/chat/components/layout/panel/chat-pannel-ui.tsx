import type { NavSectionProps } from 'src/components/nav-section';

import { varAlpha } from 'minimal-shared/utils';

import { Box } from '@mui/material';
import {
  styled,
  type Theme,
  type SxProps,
  type CSSObject,
  type Breakpoint,
} from '@mui/material/styles';

import { dashboardNavColorVars } from 'src/layouts/dashboard/css-vars';
import { NavToggleButton } from 'src/layouts/components/nav-toggle-button';

import { NavMiniSection, NavVerticalSection, MobileChipsSection } from './components';

// ----------------------------------------------------------------------

const NavRoot = styled('div', {
  shouldForwardProp: (prop: string) =>
    !['isNavMini', 'layoutQuery', 'navColor', 'navLayout', 'sx'].includes(prop),
})<{
  isNavMini?: boolean;
  layoutQuery?: Breakpoint;
  navColor?: 'integrate' | 'apparent';
  navLayout?: 'vertical' | 'horizontal';
}>(({ isNavMini, layoutQuery = 'md', navColor = 'integrate', navLayout = 'vertical', theme }) => {
  const { layout, section } = dashboardNavColorVars(theme, navColor, navLayout);

  return {
    ...layout,
    ...section,
    height: '100%',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'var(--layout-nav-bg)',
    color: 'var(--layout-nav-text-primary-color)',
    width: isNavMini ? 'var(--layout-nav-mini-width)' : 'var(--layout-nav-vertical-width)',
    borderRight: `1px solid var(--layout-nav-border-color, ${varAlpha(
      theme.vars.palette.grey['500Channel'],
      0.12
    )})`,
    transition: theme.transitions.create(['width'], {
      easing: 'var(--layout-transition-easing)',
      duration: 'var(--layout-transition-duration)',
    }),
    [theme.breakpoints.down('md')]: { display: 'none' },
    [theme.breakpoints.up(layoutQuery)]: {
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      borderBottom: 'none',
    },
  };
});

// ----------------------------------------------------------------------

type ChatPannelUIProps = React.ComponentProps<'div'> & {
  // Parent props
  isNavMini: boolean;
  sx?: SxProps<Theme>;
  cssVars?: CSSObject;
  layoutQuery?: Breakpoint;
  data: NavSectionProps['data'];
  slots?: {
    topArea?: React.ReactNode;
    bottomArea?: React.ReactNode;
  };
  selectedChannelName?: string;
  scrollChannelRef?: React.RefObject<HTMLDivElement>;
  navColor?: 'integrate' | 'apparent';
  navLayout?: 'vertical' | 'horizontal';

  // Hook props
  theme: any;
  isMobile: boolean;
  navRootClassName: string;
  containerSx: any;
  toggleButtonSx: any;
  onToggleNav: () => void;
  handlePannelClick?: (event: any) => void;
  handleScrollPannel?: (event: React.UIEvent<HTMLDivElement>) => void;
};

export function ChatPannelUI({
  // Parent props
  sx,
  data,
  cssVars,
  isNavMini,
  layoutQuery = 'md',
  selectedChannelName,
  scrollChannelRef,
  navColor = 'integrate',
  navLayout = 'vertical',

  // Hook props
  theme,
  isMobile,
  navRootClassName,
  containerSx,
  toggleButtonSx,
  onToggleNav,
  handlePannelClick,
  handleScrollPannel,

  ...other
}: ChatPannelUIProps) {
  if (isMobile) {
    return (
      <MobileChipsSection
        data={data}
        selectedChannelName={selectedChannelName}
        theme={theme}
        handlePannelClick={handlePannelClick}
      />
    );
  }

  return (
    <NavRoot
      isNavMini={isNavMini}
      layoutQuery={layoutQuery}
      navColor={navColor}
      navLayout={navLayout}
      className={navRootClassName}
      sx={sx}
      {...other}
    >
      <NavToggleButton isNavMini={isNavMini} onClick={onToggleNav} sx={toggleButtonSx} />
      <Box sx={containerSx}>
        {isNavMini ? (
          <NavMiniSection
            data={data}
            cssVars={cssVars}
            selectedChannelName={selectedChannelName}
            scrollChannelRef={scrollChannelRef}
            handlePannelClick={handlePannelClick}
            handleScrollPannel={handleScrollPannel}
          />
        ) : (
          <NavVerticalSection
            data={data}
            cssVars={cssVars}
            selectedChannelName={selectedChannelName}
            scrollChannelRef={scrollChannelRef}
            handlePannelClick={handlePannelClick}
            handleScrollPannel={handleScrollPannel}
          />
        )}
      </Box>
    </NavRoot>
  );
}
