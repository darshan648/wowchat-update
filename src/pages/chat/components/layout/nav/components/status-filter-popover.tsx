import { useState } from 'react';

import { Box, Select, Popover, MenuItem, Typography, InputLabel, FormControl } from '@mui/material';

import { useTranslate } from 'src/locales';

import { useSettingsContext } from 'src/components/settings';

import { FilterButton } from './filter-button';
import { FilterActions } from './filter-actions';
import { AssigneeSelector } from '../../../common';
import { ChatLabel } from '../../../shared/misc/chat-label';
import { useStatusFilter } from '../hooks/use-status-filter';

interface StatusFilterPopoverProps {
  selectedChannelName?: string;
  onApplyFilter: (filters: any) => void;
}

export const StatusFilterPopover = ({
  selectedChannelName,
  onApplyFilter,
}: StatusFilterPopoverProps) => {
  const { t } = useTranslate('translation');
  const settings = useSettingsContext();

  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const open = Boolean(anchorEl);

  const {
    filters,
    selectedAssignee,
    selectedLabels,
    labelList,
    hasActiveFilters,
    setSelectedAssignee,
    handleChangeStatus,
    handleSelectLabels,
    handleSearchLabels,
    handleApply,
    handleReset,
  } = useStatusFilter({ selectedChannelName, onApplyFilter });

  const handleButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleApplyAndClose = () => {
    handleApply();
    handleClose();
  };

  const handleResetAndClose = () => {
    handleReset();
    handleClose();
  };

  return (
    <>
      <FilterButton hasActiveFilters={hasActiveFilters} onClick={handleButtonClick} />

      <Popover
        id="status-filter-popover"
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: settings.state.direction === 'ltr' ? 'left' : 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: settings.state.direction === 'ltr' ? 'left' : 'right',
        }}
        slotProps={{ paper: { sx: { p: 2.5, width: 280 } } }}
      >
        <Typography variant="subtitle2" gutterBottom>
          {t('FILTER')}
        </Typography>

        {/* Status Filter */}
        <FormControl fullWidth sx={{ my: 1.5 }}>
          <InputLabel id="status-select-label">{t('STATUS')}</InputLabel>
          <Select
            labelId="status-select-label"
            value={filters.status}
            label={t('STATUS')}
            onChange={handleChangeStatus}
            size="small"
          >
            <MenuItem value="ALL">{t('ALL')}</MenuItem>
            <MenuItem value="OPEN">{t('OPEN')}</MenuItem>
            <MenuItem value="CLOSED">{t('CLOSE')}</MenuItem>
          </Select>
        </FormControl>

        {/* Assignee Selector */}
        <AssigneeSelector
          selectedAssignee={selectedAssignee}
          onAssigneeChange={setSelectedAssignee}
        />

        {/* Labels Selector */}
        <FormControl fullWidth sx={{ my: 1.5 }}>
          <Box sx={{ mx: -1, my: -2 }}>
            <ChatLabel
              labels={labelList}
              defultLabel={selectedLabels}
              onAddRecipients={handleSelectLabels}
              handleSearchLabel={handleSearchLabels}
              isLabelEdit={false}
            />
          </Box>
        </FormControl>

        {/* Action Buttons */}
        <FilterActions
          onReset={handleResetAndClose}
          onCancel={handleClose}
          onApply={handleApplyAndClose}
        />
      </Popover>
    </>
  );
};

export default StatusFilterPopover;
