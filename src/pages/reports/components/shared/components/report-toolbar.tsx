import dayjs from 'dayjs';
import { useState } from 'react';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Box, Chip, Stack, Button, MenuItem, MenuList } from '@mui/material';

import { getOtherFilterOptions } from 'src/utils/staticData';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';

import { useReportFilterContext } from '../context/report-filter-context';
import ReportFilterAssigneePopover from './report-filter-assignee-popover';

// ----------------------------------------------------------------------

interface Props {
  scrollRef: React.RefObject<any>;
}

export function ReportToolbar({ scrollRef }: Props) {
  const { t } = useTranslate('translation');
  const otherFilterOptions = getOtherFilterOptions(t);

  // Get all state and actions from context
  const { dateRange, customFilters, popovers, assigneeSearch, actions, config, setCustomFilters } =
    useReportFilterContext();

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<Iconify icon="ic:round-calendar-month" />}
          onClick={popovers.filterActions.onOpen}
          sx={{ mr: 2 }}
        >
          {dateRange
            ? `${dayjs(dateRange.from).format('MMM DD, YYYY')} - ${dayjs(dateRange.to).format('MMM DD, YYYY')}`
            : t('FILTER_BY_TIME')}
        </Button>

        <Button
          variant="contained"
          startIcon={<Iconify icon="ic:round-plus" />}
          onClick={popovers.otherFilterActions.onOpen}
        >
          {t('OTHER_FILTERS')}
        </Button>

        <Box sx={{ ml: 1 }}>
          <AppliedFilters filters={customFilters} onRemove={actions.handleRemoveFilter} />
        </Box>
      </Box>

      {/* Popovers */}
      <CustomPopover
        open={popovers.filterActions.open}
        anchorEl={popovers.filterActions.anchorEl}
        onClose={popovers.filterActions.onClose}
      >
        <MenuList>
          {config.timeRangeOptions.map((option) => (
            <MenuItem
              key={option.startValue}
              onClick={(event) => actions.handleFilterChange(option, event)}
              selected={config.filter === option.startValue}
            >
              {option.label}
            </MenuItem>
          ))}
        </MenuList>
      </CustomPopover>

      <CustomRangePopover
        open={popovers.customDateRange.open}
        anchorEl={popovers.customDateRange.anchorEl}
        onClose={popovers.customDateRange.onClose}
        t={t}
        onApply={actions.handleApplyCustomDate}
      />

      <CustomPopover
        open={popovers.otherFilterActions.open}
        anchorEl={popovers.otherFilterActions.anchorEl}
        onClose={popovers.otherFilterActions.onClose}
      >
        <MenuList>
          {otherFilterOptions.map((option: { value: string; label: string }) => (
            <MenuItem
              key={option.value}
              onClick={(event) => actions.handleOtherFilterChange(option, event)}
            >
              {option.label}
            </MenuItem>
          ))}
        </MenuList>
      </CustomPopover>

      <ReportFilterAssigneePopover
        assigneePopOver={popovers.assigneePopOver}
        _list={assigneeSearch.list}
        scrollRef={scrollRef}
        selectedAssignee={assigneeSearch.selectedAssignee}
        isFetching={assigneeSearch.isFetching}
        selectedAssigneeDtl={assigneeSearch.selectedAssigneeDtl}
        handleSelectAssignee={assigneeSearch.setSelectedAssignee}
        pagination={assigneeSearch.pagination}
        setQueryParams={assigneeSearch.setQueryParams}
        currentCustomFilter={config.currentCustomFilter}
        setCustomFilters={setCustomFilters}
        setList={assigneeSearch.setList}
        channeTypeObj={config.channeTypeObj}
        handleCustomFilterChange={actions.handleCustomFilterChange}
        setCurrentCustomFilter={config.setCurrentCustomFilter}
        setPagination={assigneeSearch.setPagination}
      />
    </>
  );
}

/* ---------------------------------------------------------------------- */

export const AppliedFilters = ({ filters, onRemove }: any) => (
  <Stack direction="row" spacing={1} flexWrap="wrap">
    {Object.entries(filters)
      .filter(([key, value]) => value !== null && value !== '' && key !== 'groupBy')
      .map(([key, value]) => (
        <Chip
          key={key}
          label={`${(value as { label?: string })?.label ?? ''}: ${(value as { name?: string })?.name ?? ''}`}
          onDelete={() => onRemove(key)}
          color="primary"
          variant="soft"
        />
      ))}
  </Stack>
);

export const CustomRangePopover = ({ open, anchorEl, onClose, t, onApply }: any) => {
  const [fromDate, setFromDate] = useState<any>(null);
  const [toDate, setToDate] = useState<any>(null);

  const handleApply = () => {
    if (fromDate && toDate) onApply(fromDate, toDate);
  };

  return (
    <CustomPopover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      slotProps={{ arrow: { placement: 'left-bottom' } }}
    >
      <Stack spacing={2} sx={{ p: 2, width: 260 }}>
        <DatePicker
          label={t('FROM')}
          value={fromDate}
          onChange={setFromDate}
          format="DD/MM/YYYY"
          slotProps={{ textField: { fullWidth: true, size: 'small' } }}
        />
        <DatePicker
          label={t('TO')}
          value={toDate}
          minDate={fromDate}
          onChange={setToDate}
          format="DD/MM/YYYY"
          slotProps={{ textField: { fullWidth: true, size: 'small' } }}
        />
        <Button variant="contained" onClick={handleApply} disabled={!fromDate || !toDate}>
          {t('APPLY')}
        </Button>
      </Stack>
    </CustomPopover>
  );
};
