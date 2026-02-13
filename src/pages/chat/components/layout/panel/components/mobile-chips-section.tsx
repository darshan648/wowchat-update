import type { NavSectionProps } from 'src/components/nav-section';

import { Box, Chip } from '@mui/material';

// ----------------------------------------------------------------------

type MobileChipsSectionProps = {
  data: NavSectionProps['data'];
  selectedChannelName?: string;
  theme: any;
  handlePannelClick?: (event: any) => void;
};

export function MobileChipsSection({
  data,
  selectedChannelName,
  theme,
  handlePannelClick,
}: MobileChipsSectionProps) {
  const allItems = data?.flatMap((section) => section.items) || [];

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        overflowX: 'auto',
        width: '100%',
        p: 1,
        flexShrink: 0,
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      {allItems.map((item) => {
        const isSelected = selectedChannelName === item.value;
        return (
          <Chip
            key={item.value}
            label={item.title}
            onClick={() => handlePannelClick?.(item)}
            variant="filled"
            color="primary"
            sx={{
              flexShrink: 0,
              fontWeight: isSelected ? 600 : 400,
              ...(isSelected
                ? {
                    bgcolor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                  }
                : {
                    bgcolor: theme.palette.action.selected,
                    color: theme.palette.text.primary,
                  }),
            }}
            clickable
          />
        );
      })}
    </Box>
  );
}