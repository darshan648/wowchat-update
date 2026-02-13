import { usePopover } from 'minimal-shared/hooks';

import { Box, Button, Tooltip, MenuList, MenuItem, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';

// ----------------------------------------------------------------------

type Props = {
  timeRangeValue: any;
  onFilterChange: (newValue: any) => void;
};

export default function DashboardFilter({ timeRangeValue, onFilterChange }: Props) {
  const { t } = useTranslate('translation');
  const filterActions = usePopover();

  const timeRangeOptions = [
    {
      label: t('TODAY'),
      startValue: 0,
      endValue: 0,
      icon: 'solar:calendar-mark-bold',
      description: t('VIEW_DATA_FOR_TODAY'),
    },
    {
      label: t('YESTERDAY'),
      startValue: 1,
      endValue: 1,
      icon: 'solar:calendar-mark-bold',
      description: t('VIEW_DATA_FOR_YESTERDAY'),
    },
    {
      label: t('LAST_2_DAYS'),
      startValue: 2,
      endValue: 1,
      icon: 'solar:calendar-linear',
      description: t('VIEW_DATA_LAST_2_DAYS'),
    },
    {
      label: t('LAST_7_DAYS'),
      startValue: 7,
      endValue: 1,
      icon: 'solar:calendar-linear',
      description: t('VIEW_DATA_LAST_7_DAYS'),
    },
    {
      label: t('LAST_30_DAYS'),
      startValue: 30,
      endValue: 1,
      icon: 'solar:calendar-bold',
      description: t('VIEW_DATA_LAST_30_DAYS'),
    },
  ];

  const handleFilterClick = (option: any) => {
    onFilterChange(option);
    filterActions.onClose();
  };

  return (
    <>
      <Tooltip title={t('FILTER_BY_TIME_RANGE')}>
        <Button
          variant="contained"
          startIcon={<Iconify icon="ic:round-filter-list" />}
          endIcon={<Iconify icon="eva:chevron-down-fill" />}
          onClick={filterActions.onOpen}
          sx={{
            borderRadius: 2,
            minWidth: 160,
            justifyContent: 'space-between',
          }}
        >
          {timeRangeValue.label}
        </Button>
      </Tooltip>

      <CustomPopover
        open={filterActions.open}
        anchorEl={filterActions.anchorEl}
        onClose={filterActions.onClose}
        slotProps={{
          arrow: { placement: 'right-top' },
          paper: { sx: { width: 320 } },
        }}
      >
        <Box sx={{ p: 1 }}>
          <Typography variant="subtitle2" sx={{ p: 2, pb: 1 }}>
            {t('SELECT_TIME_RANGE')}
          </Typography>
          <MenuList>
            {timeRangeOptions.map((option) => (
              <MenuItem
                key={`${option.startValue}-${option.endValue}`}
                onClick={() => handleFilterClick(option)}
                selected={timeRangeValue.startValue === option.startValue}
                sx={{
                  py: 1.5,
                  borderLeft:
                    timeRangeValue.startValue === option.startValue
                      ? '3px solid'
                      : '3px solid transparent',
                  borderColor: 'primary.main',
                  my: 1,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                  <Iconify icon={option.icon} width={20} sx={{ mr: 2, color: 'text.secondary' }} />
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" fontWeight="medium">
                      {option.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {option.description}
                    </Typography>
                  </Box>
                  {timeRangeValue.startValue === option.startValue && (
                    <Iconify icon="eva:checkmark-fill" width={20} color="primary.main" />
                  )}
                </Box>
              </MenuItem>
            ))}
          </MenuList>
        </Box>
      </CustomPopover>
    </>
  );
}
