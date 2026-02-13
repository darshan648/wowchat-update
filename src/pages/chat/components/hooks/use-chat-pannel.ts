import { mergeClasses } from 'minimal-shared/utils';

import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import { layoutClasses } from 'src/layouts/core';

// ----------------------------------------------------------------------

type UseChatPannelProps = {
  onToggleNav: () => void;
  handlePannelClick?: (event: any) => void;
  handleScrollPannel?: (event: React.UIEvent<HTMLDivElement>) => void;
  className?: string;
};

export function useChatPannel({
  onToggleNav,
  handlePannelClick,
  handleScrollPannel,
  className,
}: UseChatPannelProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Computed values
  const navRootClassName = mergeClasses([
    layoutClasses.nav.root,
    layoutClasses.nav.vertical,
    className,
  ]);

  const containerSx = {
    height: { xs: '100%', md: '90%' },
    display: 'flex',
    flexDirection: { xs: 'row', md: 'column' },
    overflowX: { xs: 'auto', md: 'hidden' },
    overflowY: { xs: 'hidden', md: 'auto' },
  };

  const toggleButtonSx = [
    (themeParam: any) => ({
      display: { xs: 'none', md: 'inline-flex' },
      [themeParam.breakpoints.up('md')]: { display: 'inline-flex' },
    }),
  ];

  return {
    // Computed values
    theme,
    isMobile,
    navRootClassName,
    containerSx,
    toggleButtonSx,

    // Event handlers (pass-through)
    onToggleNav,
    handlePannelClick,
    handleScrollPannel,
  };
}
