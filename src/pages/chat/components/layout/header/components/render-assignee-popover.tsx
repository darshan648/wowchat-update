import type { IDefaultFilter } from 'src/pages/tenants/tenants.types';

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

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomPopover } from 'src/components/custom-popover';

import { ChatAssigneeSkeleton } from '../../../shared/misc/chat-skeleton';

type RenderAssigneePopoverType = {
  assigneePopOver: any;
  assigneeList: any;
  setQueryParams: React.Dispatch<React.SetStateAction<IDefaultFilter>>;
  isFetching: boolean;
  scrollRef: React.RefObject<HTMLDivElement>;
  selectedAssignees: string[]; // <-- multiple selected IDs
  handleSelectAssignee: (assignee: any) => void;
  selectedAssigneeDtl: any;
  setAssigneeList: any;
  userPagination: { fetched: number; total: number };
  teamPagination: { fetched: number; total: number };
  setUserPagination: React.Dispatch<React.SetStateAction<{ fetched: number; total: number }>>;
  setTeamPagination: React.Dispatch<React.SetStateAction<{ fetched: number; total: number }>>;
  handleCloseDailog?: () => void;
};

export function RenderAssigneePopover({
  assigneePopOver,
  assigneeList,
  setQueryParams,
  isFetching,
  scrollRef,
  selectedAssignees,
  handleSelectAssignee,
  selectedAssigneeDtl,
  setAssigneeList,
  userPagination,
  teamPagination,
  setUserPagination,
  setTeamPagination,
  handleCloseDailog,
}: RenderAssigneePopoverType) {
  const { t } = useTranslate('translation');

  const [searchValue, setSearchValue] = useState('');

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const isBottom = target.scrollHeight - target.scrollTop === target.clientHeight;

    const userHasMore = userPagination.fetched < userPagination.total;
    const teamHasMore = teamPagination.fetched < teamPagination.total;

    if (assigneePopOver.open && isBottom && !isFetching && (userHasMore || teamHasMore)) {
      setQueryParams((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handleSearchChange = (value: string) => {
    if (value === '') setAssigneeList(selectedAssigneeDtl ? selectedAssigneeDtl : []);
    setSearchValue(value);
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setUserPagination({ fetched: 0, total: Infinity });
      setTeamPagination({ fetched: 0, total: Infinity });
      setQueryParams((prev) => ({ ...prev, page: 1, globalSearch: searchValue }));
    }, 400);

    return () => clearTimeout(timeout);
  }, [searchValue]);

  useEffect(() => {
    if (!assigneePopOver.open) {
      setSearchValue('');
    }
  }, [assigneePopOver.open]);

  const renderSearchInput = () => (
    <TextField
      fullWidth
      onChange={(event) => handleSearchChange(event.target.value)}
      placeholder={t('SEARCH_ASSIGNEE')}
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
      sx={{ my: 1.5 }}
      size="small"
    />
  );

  const primaryText = (assignee: any) => {
    const displayText = assignee?.name?.trim() || assignee?.email || '';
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

  const toggleAssignee = (assignee: any) => {
    handleSelectAssignee(assignee);
  };

  return (
    <CustomPopover
      open={assigneePopOver.open}
      anchorEl={assigneePopOver.anchorEl}
      onClose={handleCloseDailog}
      slotProps={{
        arrow: { offset: 20 },
        paper: { sx: { width: { xs: 280, sm: 320 } } },
      }}
    >
      <Typography variant="h6" sx={{ p: 1.5 }}>
        {t('ASSIGN_USER_TEAM')}
      </Typography>

      {renderSearchInput()}

      <Scrollbar
        sx={{
          height: 320,
          '& .simplebar-content': {
            height: '100% !important',
          },
        }}
        ref={scrollRef}
        onScroll={handleScroll}
      >
        {assigneeList.map((assignee: any) => (
          <MenuItem
            key={assignee?.id ?? ''}
            sx={{ p: 1 }}
            selected={selectedAssignees.some((item: any) => item?.id === assignee?.id)}
            onClick={() => toggleAssignee(assignee)}
          >
            <Avatar
              alt={assignee?.firstName || assignee?.lastName || assignee?.name || 'Unknown'}
              src={assignee?.ProfileURL}
            >
              {!assignee?.ProfileURL &&
                `${assignee?.firstName?.[0] || assignee?.lastName?.[0] || assignee?.name?.[0] || ''}`}
            </Avatar>

            <ListItemText
              primary={primaryText(assignee)}
              secondary={
                assignee.isUser || assignee?.assignedType === 'USER' ? t('USER') : t('TEAM')
              }
              sx={{ flex: 1, pr: 1 }}
              slotProps={{
                secondary: { sx: { typography: 'caption', color: 'text.disabled' } },
              }}
            />

            {selectedAssignees.some((item: any) => item?.id === assignee?.id) && (
              <Label variant="soft" color="success">
                {t('ASSIGNED')}
              </Label>
            )}
          </MenuItem>
        ))}

        {isFetching && (
          <Box sx={{ py: 2, display: 'flex', justifyContent: 'center', flexDirection: 'column' }}>
            <ChatAssigneeSkeleton itemCount={5} />
          </Box>
        )}

        {assigneeList.length === 0 && !isFetching && (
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
              {t('NO_USER_TEAM_FOUND')}
            </Typography>
          </Box>
        )}
      </Scrollbar>
    </CustomPopover>
  );
}
