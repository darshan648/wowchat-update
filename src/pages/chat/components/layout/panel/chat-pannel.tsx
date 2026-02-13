import type { NavSectionProps } from 'src/components/nav-section';
import type { Theme, SxProps, CSSObject, Breakpoint } from '@mui/material/styles';

import { ChatPannelUI } from './chat-pannel-ui';
import { useChatPannel } from '../../hooks/use-chat-pannel';

// ----------------------------------------------------------------------

export type NavVerticalProps = React.ComponentProps<'div'> & {
  isNavMini: boolean;
  sx?: SxProps<Theme>;
  cssVars?: CSSObject;
  layoutQuery?: Breakpoint;
  onToggleNav: () => void;
  data: NavSectionProps['data'];
  slots?: {
    topArea?: React.ReactNode;
    bottomArea?: React.ReactNode;
  };
  handlePannelClick?: (event: any) => void;
  handleScrollPannel?: (event: React.UIEvent<HTMLDivElement>) => void;
  selectedChannelName?: string;
  scrollChannelRef?: React.RefObject<HTMLDivElement>;
  navColor?: 'integrate' | 'apparent';
  navLayout?: 'vertical' | 'horizontal';
};

export function ChatPannel({
  sx,
  data,
  slots,
  cssVars,
  className,
  isNavMini,
  onToggleNav,
  layoutQuery = 'md',
  handleScrollPannel,
  handlePannelClick,
  selectedChannelName,
  scrollChannelRef,
  navColor = 'integrate',
  navLayout = 'vertical',
  ...other
}: NavVerticalProps) {
  const chatPannelProps = useChatPannel({
    onToggleNav,
    handlePannelClick,
    handleScrollPannel,
    className,
  });

  return (
    <ChatPannelUI
      sx={sx}
      data={data}
      cssVars={cssVars}
      className={className}
      isNavMini={isNavMini}
      layoutQuery={layoutQuery}
      selectedChannelName={selectedChannelName}
      scrollChannelRef={scrollChannelRef}
      navColor={navColor}
      navLayout={navLayout}
      {...chatPannelProps}
      {...other}
    />
  );
}
