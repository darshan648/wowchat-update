import { useState } from 'react';

import { getFlexibleUtcDateRange } from 'src/utils/commonUtils';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

export function useDashboardView() {
  const { t } = useTranslate('translation');

  const timeRangeOptions = [
    {
      label: t('TODAY'),
      startValue: 0,
      endValue: 0,
    },
    {
      label: t('YESTERDAY'),
      startValue: 1,
      endValue: 1,
    },
    {
      label: t('LAST_2_DAYS'),
      startValue: 2,
      endValue: 1,
    },
    {
      label: t('LAST_7_DAYS'),
      startValue: 7,
      endValue: 1,
    },
    {
      label: t('LAST_30_DAYS'),
      startValue: 30,
      endValue: 1,
    },
  ];

  const defaultOption = timeRangeOptions[3]; // index 3 = LAST_7_DAYS
  const [timeRangeValue, setTimeRangeValue] = useState(defaultOption);
  const [dateRange, setDateRange] = useState(() => {
    const range = getFlexibleUtcDateRange(defaultOption.startValue, defaultOption.endValue);
    return { startDate: range.from, endDate: range.to };
  });

  const handleFilterChange = (newFilterValue: any) => {
    if (
      timeRangeValue.startValue === newFilterValue.startValue &&
      timeRangeValue.endValue === newFilterValue.endValue
    ) {
      return;
    }

    setTimeRangeValue(newFilterValue);

    const newRange = getFlexibleUtcDateRange(newFilterValue.startValue, newFilterValue.endValue);
    setDateRange({ startDate: newRange.from, endDate: newRange.to });
  };

  return {
    timeRangeValue,
    dateRange,
    handleFilterChange,
  };
}
