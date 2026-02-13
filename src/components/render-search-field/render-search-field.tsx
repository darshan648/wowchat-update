import { Box, IconButton } from '@mui/material';

import { Field } from '../hook-form';
import { Iconify } from '../iconify';

type RenderSearchFieldType = {
  name: string;
  label: string;
  onSearchBtnClick: () => void;
  disabled?: boolean;
};

export const RenderSearchField = ({
  name,
  label,
  onSearchBtnClick,
  disabled,
}: RenderSearchFieldType) => (
  <Box
    sx={{
      width: '100%',
      my: 3,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 2,
    }}
  >
    <Field.Text name={name} label={label} disabled slotProps={{ inputLabel: { shrink: true } }} />

    <IconButton
      aria-label="search"
      sx={(theme) => ({
        backgroundColor: disabled
          ? theme.palette.action.disabledBackground
          : theme.palette.primary.main,
        color: theme.palette.common.white,
      })}
      onClick={onSearchBtnClick}
      disableRipple
      disabled={disabled}
    >
      <Iconify icon="eva:search-fill" sx={{ color: 'white' }} />
    </IconButton>
  </Box>
);
