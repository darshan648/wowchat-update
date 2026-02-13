import type { Theme, SxProps } from '@mui/material';

import Grid from '@mui/material/Grid2';

interface DetailsLayoutProps {
  left: React.ReactNode;
  right: React.ReactNode;
  containerSx?: SxProps<Theme>;
  leftSx?: SxProps<Theme>;
  rightSx?: SxProps<Theme>;
}

export const DetailsLayout: React.FC<DetailsLayoutProps> = ({
  left,
  right,
  containerSx,
  leftSx,
  rightSx,
}) => (
  <Grid container spacing={2} sx={containerSx}>
    <Grid size={{ xs: 12, sm: 12, md: 4, lg: 3, xl: 3 }} sx={leftSx}>
      {left}
    </Grid>
    <Grid size={{ xs: 12, sm: 12, md: 8, lg: 9, xl: 9 }} sx={rightSx}>
      {right}
    </Grid>
  </Grid>
);
