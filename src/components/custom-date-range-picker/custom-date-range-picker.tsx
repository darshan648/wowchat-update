import type { Theme, SxProps } from '@mui/material/styles';

import { useCallback } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import FormHelperText from '@mui/material/FormHelperText';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';

import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

import type { UseDateRangePickerReturn } from './use-date-range-picker';

// ----------------------------------------------------------------------

export type CustomDateRangePickerProps = UseDateRangePickerReturn & {
  open: boolean;
  onClose: () => void;
  onSubmit?: () => void;
  variant?: 'input' | 'calendar';
  title?: string;
  PaperProps?: { sx?: SxProps<Theme> };
};

export function CustomDateRangePicker({
  open,
  error,
  onClose,
  onSubmit,
  /********/
  startDate,
  endDate,
  onChangeStartDate,
  onChangeEndDate,
  /********/
  PaperProps,
  variant = 'input',
  title = 'Select date range',
}: CustomDateRangePickerProps) {
  const theme = useTheme();
  const mdUp = useMediaQuery(theme.breakpoints.up('md'));

  const isCalendarView = variant === 'calendar';

  const handleSubmit = useCallback(() => {
    onClose();
    onSubmit?.();
  }, [onClose, onSubmit]);

  const contentStyles: SxProps<Theme> = {
    py: 1,
    gap: 3,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    ...(isCalendarView && mdUp && { flexDirection: 'row' }),
  };

  const blockStyles: SxProps<Theme> = {
    borderRadius: 2,
    border: `dashed 1px ${theme.vars.palette.divider}`,
  };

  return (
    <RightDrawer
      open={open}
      onClose={onClose}
      title={title}
      ariaLabelledby="date-range-title"
      actions={
        <>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={error} variant="contained" onClick={handleSubmit}>
            Apply
          </Button>
        </>
      }
      PaperSx={{ ...(isCalendarView && { width: { xs: '100%', md: 720 } }), ...PaperProps?.sx }}
    >
      <Box sx={contentStyles}>
        {isCalendarView ? (
          <>
            <Box sx={blockStyles}>
              <DateCalendar value={startDate} onChange={onChangeStartDate} />
            </Box>

            <Box sx={blockStyles}>
              <DateCalendar value={endDate} onChange={onChangeEndDate} />
            </Box>
          </>
        ) : (
          <>
            <DatePicker label="Start date" value={startDate} onChange={onChangeStartDate} />
            <DatePicker label="End date" value={endDate} onChange={onChangeEndDate} />
          </>
        )}
      </Box>

      {error && (
        <FormHelperText error sx={{ px: 2 }}>
          End date must be later than start date
        </FormHelperText>
      )}
    </RightDrawer>
  );
}
