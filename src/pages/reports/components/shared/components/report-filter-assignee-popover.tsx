import { useState, useEffect } from 'react';

import {
  Box,
  Avatar,
  Tooltip,
  MenuItem,
  TextField,
  Typography,
  ListItemText,
  InputAdornment,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { truncateText } from 'src/pages/chat/utils/text-formatting';
import { ChatAssigneeSkeleton } from 'src/pages/chat/components/shared/misc/chat-skeleton';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomPopover } from 'src/components/custom-popover';

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
import { ReportPagination, AssigneeOption } from '../hooks/types';

interface Props {
  assigneePopOver: any;
  _list: AssigneeOption[];
  scrollRef: React.RefObject<any>;
  selectedAssignee: string | number | null;
  isFetching: boolean;
  selectedAssigneeDtl: any;
  handleSelectAssignee: (id: any, filterType: string) => void;
  pagination: ReportPagination;
  setQueryParams: (params: any) => void;
  currentCustomFilter: string;
  setCustomFilters: (filters: any) => void;
  setList: (list: any[]) => void;
  channeTypeObj: any[];
  handleCustomFilterChange: (value: any, filterType: string) => void;
  setCurrentCustomFilter: (value: string) => void;
  setPagination: (pagination: ReportPagination) => void;
}

function ReportFilterAssigneePopover({
  assigneePopOver,
  _list,
  scrollRef,
  selectedAssignee,
  isFetching,
  selectedAssigneeDtl,
  handleSelectAssignee,
  pagination,
  setQueryParams,
  currentCustomFilter,
  setCustomFilters,
  setList,
  channeTypeObj,
  handleCustomFilterChange,
  setCurrentCustomFilter,
  setPagination,
}: Props) {
  const { t } = useTranslate('translation');
  const [searchValue, setSearchValue] = useState('');

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
  };
  const debouncedSearchValue = useDebouncedValue(searchValue, 500);

  useEffect(() => {
    if (currentCustomFilter === 'channel_type') {
      setList(channeTypeObj.filter((item: any) => item.value.includes(searchValue.toUpperCase())));
    }
  }, [searchValue, currentCustomFilter, channeTypeObj, setList]);

  useEffect(() => {
    if (currentCustomFilter && currentCustomFilter !== 'channel_type') {
      setPagination({ fetched: 0, total: Infinity });
      setQueryParams((prev: any) => ({
        ...prev,
        globalSearch: debouncedSearchValue,
        page: 1,
      }));
    }
  }, [debouncedSearchValue, currentCustomFilter, setPagination, setQueryParams]);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const isBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 1;

    const hasmore = pagination.fetched < pagination.total;

    if (assigneePopOver.open && isBottom && !isFetching && hasmore) {
      setQueryParams((prev: any) => ({ ...prev, page: (prev.page || 1) + 1 }));
    }
  };

  const renderSearchInput = () => (
    <TextField
      fullWidth
      onChange={(event) => handleSearchChange(event.target.value)}
      placeholder={t('SEARCH')}
      value={searchValue}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
            </InputAdornment>
          ),
        },
      }}
      sx={{ my: 1.5, px: 1.5 }}
      size="small"
    />
  );

  const primaryText = (assignee: any) => {
    const displayText =
      assignee?.name?.trim() ||
      assignee?.email ||
      assignee?.label?.trim() ||
      assignee?.channelName ||
      assignee?.teamName ||
      '';

    if (displayText?.length > 20) {
      return (
        <Tooltip title={displayText}>
          <Typography component="span" sx={{ fontSize: 'inherit', fontWeight: 'inherit' }}>
            {truncateText(displayText, 20)}
          </Typography>
        </Tooltip>
      );
    }

    return displayText;
  };
  return (
    <CustomPopover
      open={assigneePopOver.open}
      anchorEl={assigneePopOver.anchorEl}
      onClose={() => {
        setList([]);
        assigneePopOver.onClose();
        setCurrentCustomFilter('');
        setQueryParams((prev: any) => ({ ...prev, page: 1, globalSearch: '' }));
        setSearchValue('');
      }}
      slotProps={{ arrow: { offset: 20, placement: 'left-top' } }}
    >
      {renderSearchInput()}

      <Scrollbar
        sx={{
          height: 280,
          width: 320,
          '& .simplebar-content': {
            height: '100% !important',
          },
        }}
        ref={scrollRef as any}
        onScroll={handleScroll}
      >
        {_list.map((assignee: any) => (
          <MenuItem
            key={assignee?.id ?? ''}
            sx={{ p: 1 }}
            selected={assignee.id === selectedAssignee}
            onClick={(event) => {
              handleSelectAssignee(assignee.id, currentCustomFilter);
              handleCustomFilterChange(assignee, currentCustomFilter);
            }}
            disabled={selectedAssignee === assignee?.id}
          >
            <Avatar alt={assignee.name} src={assignee.ProfileURL || ''}>
              {!assignee.ProfileURL && assignee.icon && <Iconify icon={assignee.icon} width={22} />}
            </Avatar>

            <ListItemText
              primary={primaryText(assignee)}
              secondary={assignee.isUser ? t('USER') : ''}
              sx={{ flex: 1, pr: 1 }}
              slotProps={{
                secondary: { sx: { typography: 'caption', color: 'text.disabled' } },
              }}
            />

            {selectedAssignee && selectedAssignee === assignee?.id && (
              <Iconify
                icon="material-symbols:check-circle-outline"
                color="green"
                width={20}
                height={20}
              />
            )}
          </MenuItem>
        ))}
        {isFetching && (
          <Box sx={{ py: 2, display: 'flex', justifyContent: 'center', flexDirection: 'column' }}>
            <ChatAssigneeSkeleton itemCount={5} />
          </Box>
        )}
        {_list.length === 0 && !isFetching && (
          <Box
            sx={{
              py: 2,
              display: 'flex',
              justifyContent: 'center',
              flexDirection: 'column',
              height: 'inherit',
            }}
          >
            <Typography component="p" sx={{ textAlign: 'center' }}>
              {currentCustomFilter
                ? currentCustomFilter === 'user'
                  ? t('NO_USER_FOUND')
                  : currentCustomFilter === 'teams'
                    ? t('NO_TEAM_FOUND')
                    : currentCustomFilter === 'channel_type'
                      ? t('NO_CHANNELS_FOUND')
                      : currentCustomFilter === 'channel'
                        ? t('NO_CHANNELS_FOUND')
                        : t('DATA_NOT_FOUND')
                : null}
            </Typography>
          </Box>
        )}
      </Scrollbar>
    </CustomPopover>
  );
}
export default ReportFilterAssigneePopover;
