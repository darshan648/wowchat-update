import { useCallback } from 'react';

import { useMessageReportMutation } from 'src/pages/chat/slice/report/reportApi';

import { UnifiedReportView } from '../../shared/components/unified-report-view';
import { generateChannelTypeData, generateMesssageTypeData } from '../../../utils';

function MessageChartView() {
  const dataTransformer = useCallback(
    (
      res: any,
      timeDuration: string | null,
      months: string[],
      t: any,
      filter: any,
      groupBy?: string
    ) => {
      if (groupBy === 'message_type') {
        return generateMesssageTypeData(res?.data?.messageList, timeDuration, months, t, filter);
      }
      return generateChannelTypeData(res?.data?.messageList, timeDuration, months, t, filter);
    },
    []
  );

  return (
    <UnifiedReportView
      reportMutation={useMessageReportMutation}
      dataTransformer={dataTransformer}
      initialGroupBy="message_type"
      reportKey="message"
      isFilterVisible
    />
  );
}

export default MessageChartView;
