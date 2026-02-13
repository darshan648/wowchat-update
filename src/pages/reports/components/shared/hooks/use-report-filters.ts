import { usePopover } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback, useMemo } from 'react';

import { getChannelTypeOptions } from 'src/utils/staticData';
import { localTimeZone, getProfileUrl } from 'src/utils/commonUtils';

import { useGetChannelCountMutation } from 'src/pages/dashborad/slice/dashboardApi';

import { useReportDateRange } from './use-report-date-range';
import { useReportAssigneeSearch } from './use-report-assignee-search';
import { useReportSelectionDetails } from './use-report-selection-details';

import type { ReportFilterItem, ReportCustomFilters } from './types';

export interface UseReportFiltersProps {
  t: any;
  initialGroupBy?: string;
}

export function useReportFilters({ t, initialGroupBy }: UseReportFiltersProps) {
  const channeTypeObj = useMemo(() => getChannelTypeOptions(t), [t]);
  const otherFilterActions = usePopover();

  const [currentCustomFilter, setCurrentCustomFilter] = useState<string>('');
  const [channelCount, setChannelCount] = useState<any>([]);
  const [customFilters, setCustomFilters] = useState<ReportCustomFilters>({
    channel: null,
    channel_type: null,
    teams: null,
    user: null,
    ...(initialGroupBy ? { groupBy: initialGroupBy } : {}),
  });

  // Specialized Hooks
  const dateRangeControl = useReportDateRange({ t });
  const assigneeSearch = useReportAssigneeSearch({
    currentCustomFilter,
    channelCount,
    channeTypeObj,
    customFilters,
  });
  const selectionDetails = useReportSelectionDetails();

  const [getChannelCount] = useGetChannelCountMutation();

  const handleCustomFilterChange = useCallback(
    (newFilterValue: any, currentFilterType: string) => {
      const getSelectedoption = (value: any): ReportFilterItem => {
        if (currentFilterType === 'channel_type') {
          return { name: value.label, id: value.id, label: t('CHANNEL_TYPE') };
        }
        if (currentFilterType === 'channel') {
          return { name: value.channelName, id: value.id, label: t('CHANNEL') };
        }
        if (currentFilterType === 'teams') {
          return { name: value.teamName, id: value.id, label: t('TEAMS') };
        }
        if (currentFilterType === 'user') {
          return { name: value.name || value?.email, id: value.id, label: t('USER') };
        }
        return value;
      };

      setCustomFilters((prev: any) => {
        const updatedFilters = { ...prev, [currentFilterType]: getSelectedoption(newFilterValue) };

        // Reset logic
        if (currentFilterType === 'channel') {
          if (updatedFilters.channel_type !== undefined) updatedFilters.channel_type = null;
          updatedFilters.teams = null;
          updatedFilters.user = null;
        } else if (currentFilterType === 'channel_type') {
          updatedFilters.channel = null;
        } else if (currentFilterType === 'teams') {
          updatedFilters.user = null;
          updatedFilters.channel = null;
        } else if (currentFilterType === 'user') {
          updatedFilters.teams = null;
          updatedFilters.channel = null;
        }

        return updatedFilters;
      });
    },
    [t]
  );

  const getChannelCountFunc = useCallback(() => {
    if (!dateRangeControl.dateRange) return;
    getChannelCount({ ...dateRangeControl.dateRange, timezone: localTimeZone })
      .unwrap()
      .then((res) => setChannelCount(res.users))
      .catch((err) => console.error('❌ ~ getChannelCount ~ error:', err));
  }, [dateRangeControl.dateRange, getChannelCount]);

  useEffect(() => {
    getChannelCountFunc();
  }, [dateRangeControl.dateRange, getChannelCountFunc]);

  // Sync selection with search updates
  useEffect(() => {
    if (!currentCustomFilter) return;

    const selectedId = (customFilters as any)[currentCustomFilter]?.id;
    if (!selectedId) return;

    const alreadyPresent =
      currentCustomFilter === 'channel_type'
        ? channeTypeObj.find((item: any) => item.value === selectedId)
        : assigneeSearch.list.find((item: any) => item.id === selectedId);

    if (alreadyPresent) {
      selectionDetails.setSelectedAssignee(selectedId);
      selectionDetails.setSelectedAssigneeDtl(alreadyPresent);
    } else {
      selectionDetails.fetchDetails(selectedId, currentCustomFilter);
    }
  }, [currentCustomFilter, customFilters, assigneeSearch.list, channeTypeObj, selectionDetails]);

  // Handle side-effect of selection detail updates
  useEffect(() => {
    const detail = selectionDetails.selectedAssigneeDtl;
    if (detail) {
      assigneeSearch.setList((prev: any[]) => {
        const alreadyExists = prev.some((item) => item.id === detail.id);
        if (alreadyExists) return prev;
        return [
          {
            ...detail,
            label: detail.name || detail.label || detail.channelName || detail.teamName || '',
            icon: detail.channelType ? getProfileUrl(detail.channelType) : undefined,
          },
          ...prev,
        ];
      });
    }
  }, [selectionDetails.selectedAssigneeDtl, assigneeSearch]);

  const handleRemoveFilter = useCallback((filterKey: string) => {
    setCustomFilters((prev: any) => ({ ...prev, [filterKey]: null }));
  }, []);

  const popovers = useMemo(
    () => ({
      ...dateRangeControl.popovers,
      otherFilterActions,
      assigneePopOver: assigneeSearch.popover,
    }),
    [dateRangeControl.popovers, otherFilterActions, assigneeSearch.popover]
  );

  return {
    ...dateRangeControl,
    customFilters,
    list: assigneeSearch.list,
    pagination: assigneeSearch.pagination,
    queryParams: assigneeSearch.queryParams,
    selectedAssignee: selectionDetails.selectedAssignee,
    selectedAssigneeDtl: selectionDetails.selectedAssigneeDtl,
    currentCustomFilter,
    channelCount,
    isFetching: assigneeSearch.isFetching,
    popovers,
    setCustomFilters,
    setQueryParams: assigneeSearch.setQueryParams,
    setList: assigneeSearch.setList,
    setCurrentCustomFilter,
    setPagination: assigneeSearch.setPagination,
    handleCustomFilterChange,
    handleRemoveFilter,
    setSelectedAssignee: selectionDetails.setSelectedAssignee,
    channeTypeObj,
  };
}
