import type { CSSObject } from '@mui/material/styles';
import type { NavSectionProps } from 'src/components/nav-section';

import { NavSectionMini } from 'src/components/nav-section';

// ----------------------------------------------------------------------

type NavMiniSectionProps = {
  data: NavSectionProps['data'];
  cssVars?: CSSObject;
  selectedChannelName?: string;
  scrollChannelRef?: React.RefObject<HTMLDivElement>;
  handlePannelClick?: (event: any) => void;
  handleScrollPannel?: (event: React.UIEvent<HTMLDivElement>) => void;
};

export function NavMiniSection({
  data,
  cssVars,
  selectedChannelName,
  scrollChannelRef,
  handlePannelClick,
  handleScrollPannel,
}: NavMiniSectionProps) {
  return (
    <NavSectionMini
      data={data}
      cssVars={cssVars}
      isActiveChild={false}
      sx={[
        (themeParam) => ({
          ...themeParam.mixins.hideScrollY,
          pb: { xs: 1, sm: 2 },
          px: { xs: 0.25, sm: 0.5 },
          flex: '1 1 auto',
          overflowY: 'auto',
          overflowX: { xs: 'auto', md: 'hidden' },
          height: { xs: '90%', md: '80%' },
          minWidth: { xs: 'max-content', md: 'auto' },
        }),
      ]}
      onScroll={handleScrollPannel}
      onClick={handlePannelClick}
      selectedChannelName={selectedChannelName}
      scrollChannelRef={scrollChannelRef}
    />
  );
}
