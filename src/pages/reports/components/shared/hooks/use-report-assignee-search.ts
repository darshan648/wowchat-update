import { usePopover } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import { getProfileUrl } from 'src/utils/commonUtils';

import { defaultFilter } from 'src/pages/tickets/tickets.types';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useFilterChannelMutation } from 'src/pages/channel/slice/channelApi';
import { useFilterTeamMutation } from 'src/pages/setting/components/teams/slice/teamApi';
import { useFilterUserDetailMutation } from 'src/pages/setting/components/users/slice/userApi';

import { filterActiveChannels } from '../../../utils';

import type { AssigneeOption, ReportPagination } from './types';

interface UseReportAssigneeSearchProps {
  currentCustomFilter: string;
  channelCount: any[];
  channeTypeObj: any[];
  customFilters: any;
}

export function useReportAssigneeSearch({
  currentCustomFilter,
  channelCount,
  channeTypeObj,
  customFilters,
}: UseReportAssigneeSearchProps) {
  const assigneePopOver = usePopover();
  const [list, setList] = useState<AssigneeOption[]>([]);
  const [queryParams, setQueryParams] = useState<any>(defaultFilter);
  const [pagination, setPagination] = useState<ReportPagination>({ fetched: 0, total: Infinity });

  const [filterChannel, { isLoading: isFetchingChannel }] = useFilterChannelMutation();
  const [getFilterUserList, { isLoading: isFetchingUser }] = useFilterUserDetailMutation();
  const [filterTeam, { isLoading: isFetchingTeam }] = useFilterTeamMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const getAssigneeListFunc = useCallback(
    async (query: any) => {
      if (list.length > 0 && query.globalSearch) {
        setList([]);
      }
      if (!currentCustomFilter) return;

      try {
        if (currentCustomFilter === 'channel_type') {
          setList(filterActiveChannels(channelCount, channeTypeObj));
          return;
        }

        const updateListWithUnique = (prevList: any[], newList: any[]) => {
          const combined = [...prevList, ...newList];
          const uniqueMap = new Map();
          combined.forEach((item) => uniqueMap.set(item.id, item));
          return Array.from(uniqueMap.values());
        };

        const getPreassignUrl = async (filePath: string | null) => {
          if (filePath) {
            const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath });
            return uploadFileUrl;
          }
          return '';
        };

        const processListWithProfile = async (listData: any[]) =>
          Promise.all(
            listData.map(async (record: any) => ({
              ...record,
              ProfileURL: record.ProfileURL ? await getPreassignUrl(record.ProfileURL) : '',
            }))
          );

        if (currentCustomFilter === 'channel') {
          const updatedQuery = {
            ...query,
            filters: [
              ...(query.filters || []),
              ...(customFilters.channel_type
                ? [
                    {
                      fieldname: 'channelType',
                      value: [`${customFilters.channel_type.id}`],
                      filterType: 'in',
                    },
                  ]
                : [{ fieldname: 'channelType', value: ['VOICE'], filterType: 'notIn' }]),
            ],
          };

          const channelList = await filterChannel(updatedQuery).unwrap();
          const updatedList = channelList.list.map((item: any) => ({
            ...item,
            label: item.name,
            value: item.id,
            icon: getProfileUrl(item.channelType),
          }));

          setList((prev) =>
            query.globalSearch ? updatedList : updateListWithUnique(prev, updatedList)
          );
          setPagination((prev) => ({
            fetched: prev.fetched + channelList.list.length,
            total: channelList.total,
          }));
        }

        if (currentCustomFilter === 'teams') {
          const teamList = await filterTeam(query).unwrap();
          const updatedList = await processListWithProfile(teamList.list ?? []);
          setList((prev) =>
            query.globalSearch ? updatedList : updateListWithUnique(prev, updatedList)
          );
          setPagination((prev) => ({
            fetched: prev.fetched + updatedList.length,
            total: teamList.total ?? 0,
          }));
        }

        if (currentCustomFilter === 'user') {
          const userList = await getFilterUserList(query).unwrap();
          const updatedList = await processListWithProfile(userList.list ?? []);
          setList((prev) =>
            query.globalSearch ? updatedList : updateListWithUnique(prev, updatedList)
          );
          setPagination((prev) => ({
            fetched: prev.fetched + updatedList.length,
            total: userList.total ?? 0,
          }));
        }
      } catch (error) {
        console.error('❌ Error in getAssigneeListFunc:', error);
        setList([]);
      }
    },
    [
      currentCustomFilter,
      channelCount,
      channeTypeObj,
      list.length,
      customFilters,
      filterChannel,
      filterTeam,
      getFilterUserList,
      getMediaUrl,
    ]
  );

  useEffect(() => {
    if (assigneePopOver.open) {
      getAssigneeListFunc(queryParams);
    } else {
      setList([]);
      setPagination({ fetched: 0, total: Infinity });
    }
  }, [assigneePopOver.open, queryParams, getAssigneeListFunc]);

  return {
    list,
    queryParams,
    pagination,
    isFetching: isFetchingChannel || isFetchingUser || isFetchingTeam,
    popover: assigneePopOver,
    setList,
    setQueryParams,
    setPagination,
    getAssigneeListFunc,
  };
}
