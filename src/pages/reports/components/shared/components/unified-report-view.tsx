import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import { Box } from '@mui/material';

import { options } from 'src/utils/staticData';
import { removeEmptyKeys } from 'src/utils/commonUtils';
import { handleFileDownload } from 'src/utils/fileexport';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

import { ReportToolbar } from './report-toolbar';
import { ReportChartCard } from './report-chart-card';
import { useReportFilters } from '../hooks/use-report-filters';
import { getMonthLabels, filterActiveChannels } from '../../../utils';
import { ReportFilterProvider } from '../context/report-filter-context';

import type { ReportFilterContextValue } from '../context/report-filter-context';

interface UnifiedReportViewProps {
  reportMutation: any;
  dataTransformer: (
    res: any,
    timeDuration: string | null,
    months: string[],
    t: any,
    filter: any,
    groupBy?: string
  ) => any;
  initialGroupBy?: string;
  reportKey: string;
  isFilterVisible?: boolean;
}

export function UnifiedReportView({
  reportMutation,
  dataTransformer,
  initialGroupBy,
  reportKey,
  isFilterVisible = false,
}: UnifiedReportViewProps) {
  const { t } = useTranslate('translation');
  const months = useMemo(() => getMonthLabels(t), [t]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    filter,
    dateRange,
    customFilters,
    list,
    pagination,
    queryParams,
    selectedAssignee,
    selectedAssigneeDtl,
    currentCustomFilter,
    channelCount,
    isFetching,
    popovers,
    setCustomFilters,
    setQueryParams,
    setList,
    setCurrentCustomFilter,
    setPagination,
    handleFilterChange,
    handleCustomFilterChange,
    handleRemoveFilter,
    setSelectedAssignee,
    timeRangeOptions,
    channeTypeObj,
    handleApplyCustomDate,
  } = useReportFilters({ t, initialGroupBy });

  const [reportData, setReportData] = useState<any>(null);
  const [getReport, { isLoading: isGettingDetail }] = reportMutation();

  const fetchReport = useCallback(() => {
    if (!dateRange) return;

    const filterParams = {
      channel_id: customFilters?.channel?.id || '',
      channel_type: customFilters?.channel_type?.id || '',
      groupby_type: customFilters?.groupBy || initialGroupBy,
      assignedTeamId: customFilters?.teams?.id || null,
      assignedContactId: customFilters?.user?.id || null,
    };

    const cleanedData = removeEmptyKeys({ ...dateRange, ...filterParams });

    getReport(cleanedData)
      .unwrap()
      .then((res: any) => {
        const structuredData = dataTransformer(
          res,
          res?.data?.timeDuration ? String(res.data.timeDuration) : null,
          months,
          t,
          filter,
          customFilters.groupBy
        );
        setReportData(structuredData);
      })
      .catch((err: any) => {
        setReportData(null);
        toast.error(t(`${reportKey.toUpperCase()}_REPORT_FETCHED_FAIL`));
      });
  }, [
    dateRange,
    customFilters,
    filter,
    getReport,
    months,
    t,
    initialGroupBy,
    dataTransformer,
    reportKey,
  ]);

  useEffect(() => {
    fetchReport();
  }, [dateRange, customFilters, fetchReport]);

  const handleOtherFilterChange = useCallback(
    (newFilterValue: any, event?: React.MouseEvent<HTMLElement>) => {
      setCurrentCustomFilter(newFilterValue.value);
      if (event) {
        popovers.assigneePopOver.onOpen(event);
      }
    },
    [setCurrentCustomFilter, popovers.assigneePopOver]
  );

  const handleExportFile = useCallback(async () => {
    const filterParams = {
      channel_id: customFilters?.channel?.id || '',
      channel_type: customFilters?.channel_type?.id || '',
      groupby_type: customFilters?.groupBy || initialGroupBy,
      assignedTeamId: customFilters?.teams?.id || null,
      assignedContactId: customFilters?.user?.id || null,
    };

    const cleanedData = removeEmptyKeys({ ...dateRange, ...filterParams });
    try {
      const res = await getReport({ ...cleanedData, isExport: true }).unwrap();
      handleFileDownload(res.data);
    } catch (err) {
      console.error(`${reportKey} export Failed`, err);
    }
  }, [dateRange, customFilters, initialGroupBy, getReport, reportKey]);

  // Prepare context value
  const filterContextValue: ReportFilterContextValue = useMemo(
    () => ({
      dateRange,
      customFilters,
      popovers,
      assigneeSearch: {
        list,
        pagination,
        isFetching,
        selectedAssignee,
        selectedAssigneeDtl,
        setQueryParams,
        setList,
        setPagination,
        setSelectedAssignee,
      },
      actions: {
        handleFilterChange,
        handleOtherFilterChange,
        handleApplyCustomDate,
        handleRemoveFilter,
        handleCustomFilterChange,
      },
      config: {
        filter,
        timeRangeOptions,
        channelCount,
        channeTypeObj: filterActiveChannels(channelCount, channeTypeObj),
        currentCustomFilter,
        setCurrentCustomFilter,
      },
      setCustomFilters,
    }),
    [
      dateRange,
      customFilters,
      popovers,
      list,
      pagination,
      isFetching,
      selectedAssignee,
      selectedAssigneeDtl,
      setQueryParams,
      setList,
      setPagination,
      setSelectedAssignee,
      handleFilterChange,
      handleOtherFilterChange,
      handleApplyCustomDate,
      handleRemoveFilter,
      handleCustomFilterChange,
      filter,
      timeRangeOptions,
      channelCount,
      channeTypeObj,
      currentCustomFilter,
      setCurrentCustomFilter,
      setCustomFilters,
    ]
  );

  return (
    <Box sx={{ pt: 2, pb: 3, px: reportKey === 'message' ? 3 : 0 }}>
      <ReportFilterProvider value={filterContextValue}>
        <ReportToolbar scrollRef={scrollRef} />

        <ReportChartCard
          title=""
          chart={reportData}
          options={options}
          groupBy={customFilters.groupBy || initialGroupBy || ''}
          setCustomFilters={setCustomFilters}
          isGettingMessageDetail={isGettingDetail}
          handleExportFile={handleExportFile}
          isFilterVisible={isFilterVisible}
        />
      </ReportFilterProvider>
    </Box>
  );
}
