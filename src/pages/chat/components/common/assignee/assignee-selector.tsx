import {
  Box,
  Avatar,
  Tooltip,
  TextField,
  Typography,
  FormControl,
  Autocomplete,
  ListItemText,
  CircularProgress,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { truncateText } from 'src/pages/chat/utils/text-formatting';
import { useGetAssigneeList } from 'src/pages/tickets/hooks/useGetAssigneeList';

import { SearchNotFound } from 'src/components/search-not-found';

interface AssigneeSelectorProps {
  selectedAssignee: any;
  onAssigneeChange: (assignee: any) => void;
  size?: 'small' | 'medium';
  label?: string;
  placeholder?: string;
}

export const AssigneeSelector = ({
  selectedAssignee,
  onAssigneeChange,
  size = 'small',
  label,
  placeholder,
}: AssigneeSelectorProps) => {
  const { t } = useTranslate('translation');

  const {
    _recordList,
    searchValue,
    isFetching,
    open: openList,
    listScrollHandler,
    searchValueHandler,
    openListHandler,
    closeListHandler,
  } = useGetAssigneeList({});

  return (
    <FormControl fullWidth sx={{ my: 1.5 }}>
      <Autocomplete
        size={size}
        open={openList}
        onOpen={openListHandler}
        onClose={closeListHandler}
        options={_recordList}
        value={selectedAssignee}
        onChange={(event, newValue) => onAssigneeChange(newValue)}
        onInputChange={(e, newVal, reason) => {
          if (reason === 'input') searchValueHandler(newVal);
        }}
        getOptionLabel={(option) => option?.name ?? option?.email ?? ''}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        filterOptions={(x) => x}
        noOptionsText={
          isFetching && _recordList.length === 0 ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
              <CircularProgress size={20} />
            </Box>
          ) : (
            <SearchNotFound query={searchValue} />
          )
        }
        slotProps={{
          popper: {
            modifiers: [
              {
                name: 'flip',
                enabled: false,
              },
            ],
          },
        }}
        ListboxProps={{
          onScroll: listScrollHandler,
          style: { maxHeight: 300, overflow: 'auto' },
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label={label || t('ASSIGNED_TO')}
            placeholder={placeholder || `+ ${t('RECIPIENTS')}`}
            InputLabelProps={{ shrink: true }}
            size={size}
          />
        )}
        renderOption={(props, option) => (
          <li {...props} key={option.id}>
            <Box
              sx={{
                mr: 1,
                width: 32,
                height: 32,
                overflow: 'hidden',
                borderRadius: '50%',
              }}
            >
              <Avatar
                alt={option?.firstName || option?.lastName || option?.name || 'Unknown'}
                src={option?.ProfileURL || option?.avatarUrl}
                sx={{ width: 32, height: 32 }}
              >
                {!option?.ProfileURL &&
                  `${option?.firstName?.[0] || option?.lastName?.[0] || option?.name?.[0] || ''}`}
              </Avatar>
            </Box>
            <ListItemText
              primary={
                option?.name?.length > 20 ? (
                  <Tooltip title={option.name}>
                    <Typography
                      component="span"
                      sx={{ fontSize: 'inherit', fontWeight: 'inherit' }}
                    >
                      {truncateText(option.name, 20)}
                    </Typography>
                  </Tooltip>
                ) : (
                  option.name
                )
              }
              secondary={option.isUser || option.assignedType === 'USER' ? t('USER') : t('TEAM')}
              sx={{ flex: 1, pr: 1 }}
              slotProps={{
                secondary: { sx: { typography: 'caption', color: 'text.disabled' } },
              }}
            />
          </li>
        )}
      />
    </FormControl>
  );
};
