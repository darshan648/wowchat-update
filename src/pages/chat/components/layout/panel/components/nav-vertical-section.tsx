import type { CSSObject } from '@mui/material/styles';
import type { NavSectionProps } from 'src/components/nav-section';

import { alpha, Box } from '@mui/material';

import { NavSectionVertical } from 'src/components/nav-section';

// ----------------------------------------------------------------------

type NavVerticalSectionProps = {
  data: NavSectionProps['data'];
  cssVars?: CSSObject;
  selectedChannelName?: string;
  scrollChannelRef?: React.RefObject<HTMLDivElement>;
  handlePannelClick?: (event: any) => void;
  handleScrollPannel?: (event: React.UIEvent<HTMLDivElement>) => void;
};

export function NavVerticalSection({
  data,
  cssVars,
  selectedChannelName,
  scrollChannelRef,
  handlePannelClick,
  handleScrollPannel,
}: NavVerticalSectionProps) {
  return (
    <Box
      onScroll={handleScrollPannel}
      ref={scrollChannelRef}
      sx={{
        overflowY: 'auto',
        height: '90%',
        overflowX: { xs: 'auto', md: 'hidden' },
        '&::-webkit-scrollbar': { width: { xs: '4px', sm: '6px' } },
        '&::-webkit-scrollbar-track': {
          background: (theme) => alpha(theme.palette.grey[500], 0.16),
          borderRadius: '3px',
        },
        '&::-webkit-scrollbar-thumb': {
          background: (theme) => alpha(theme.palette.grey[500], 0.48),
          borderRadius: '3px',
          '&:hover': {
            background: (theme) => alpha(theme.palette.grey[500], 0.64),
          },
        },
      }}
    >
      <NavSectionVertical
        isActiveChild={false}
        data={data}
        cssVars={cssVars}
        sx={{
          px: { xs: 1, sm: 1.5, md: 2 },
          flex: '1 1 auto',
          minWidth: { xs: 'max-content', md: 'auto' },
        }}
        onClick={handlePannelClick}
        selectedChannelName={selectedChannelName}
      />
    </Box>
  );
}
