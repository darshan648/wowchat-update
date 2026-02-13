import { useCallback } from 'react';

import { useConvsersationReportMutation } from 'src/pages/chat/slice/report/reportApi';

import { generateConvsersationTypeData } from '../../../utils';
import { UnifiedReportView } from '../../shared/components/unified-report-view';

function ConversationChartView() {
  const dataTransformer = useCallback(
    (
      res: any,
      timeDuration: string | null,
      months: string[],
      t: any,
      filter: any,
      groupBy?: string
    ) =>
      generateConvsersationTypeData(res?.data?.conversationList, timeDuration, months, t, filter),
    []
  );

  return (
    <UnifiedReportView
      reportMutation={useConvsersationReportMutation}
      dataTransformer={dataTransformer}
      reportKey="conversation"
    />
  );
}

export default ConversationChartView;
