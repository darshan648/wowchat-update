import { usePopover } from 'minimal-shared/hooks';
import { useMemo, useState, useEffect } from 'react';

import { getTimeRangeOptions } from 'src/utils/staticData';
import { getFlexibleUtcDateRange } from 'src/utils/commonUtils';

import type { DateRange } from './types';

interface UseReportDateRangeProps {
  t: any;
  initialFilter?: number | string;
}

export function useReportDateRange({ t, initialFilter = 7 }: UseReportDateRangeProps) {
  const timeRangeOptions = getTimeRangeOptions(t);
  const filterActions = usePopover();
  const customDateRange = usePopover();

  const [filter, setFilter] = useState<number | string>(initialFilter);
  const [dateRange, setDateRange] = useState<DateRange | null>(null);

  useEffect(() => {
    const defaultDateRange = getFlexibleUtcDateRange(
      initialFilter === 'custom' ? 7 : (initialFilter as number),
      1
    );
    setDateRange(defaultDateRange as unknown as DateRange);
  }, [initialFilter, initialFilter]);

  const handleFilterChange = (newFilterValue: any, event?: React.MouseEvent<HTMLElement>) => {
    if (newFilterValue.startValue === filter && newFilterValue.startValue !== 'custom') return;

    if (newFilterValue.startValue === 'custom') {
      if (event) {
        customDateRange.onOpen(event);
      }
      return;
    }

    setFilter(newFilterValue.startValue);
    const newRange = getFlexibleUtcDateRange(newFilterValue.startValue, newFilterValue.endValue);
    setDateRange(newRange as unknown as DateRange);
    filterActions.onClose();
  };

  const handleApplyCustomDate = (fromDate: any, toDate: any) => {
    setFilter('custom');
    setDateRange({ from: fromDate, to: toDate });
    filterActions.onClose();
    customDateRange.onClose();
  };

  const popovers = useMemo(
    () => ({
      filterActions,
      customDateRange,
    }),
    [filterActions, customDateRange]
  );

  return {
    filter,
    dateRange,
    timeRangeOptions,
    popovers,
    setFilter,
    setDateRange,
    handleFilterChange,
    handleApplyCustomDate,
  };
}
