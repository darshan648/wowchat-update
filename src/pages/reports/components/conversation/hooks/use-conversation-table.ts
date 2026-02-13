import { useMemo, useCallback } from 'react';

import { handleFileDownload } from 'src/utils/fileexport';

import { useTranslate } from 'src/locales';
import { useListManager } from 'src/hook/list/use-list-manager';
import { useConvsersationReportListMutation } from 'src/pages/chat/slice/report/reportApi';

import { useTableConfig } from 'src/components/table';
import { getConversationReportColumns } from 'src/components/table/table-columns';

import { useListExportWithFeedback } from '../../../hooks/use-list-export-with-feedback';

import type { ListResponse, ConversationRaw, FetchConversationParams } from '../../../types';

// ----------------------------------------------------------------------

export function useConversationReportList() {
  const { t } = useTranslate('translation');

  /* -------------------- API MUTATIONS -------------------- */
  const [convsersationReportList] = useConvsersationReportListMutation();

  /* -------------------- COLUMNS -------------------- */
  const allTableColumns = useMemo(() => getConversationReportColumns(t), [t]);

  /* -------------------- CONFIG -------------------- */
  const contactFields = [
    'createdTime',
    'lastModified',
    'conversationId',
    'contactName',
    'accountName',
    'channel',
    'channelType',
    'status',
    'totalMessages',
    'receivedMessages',
    'sentMessages',
    'assignTo',
  ];

  const tableConfig = useTableConfig({
    moduleName: 'conversation',
    fields: contactFields,
    defaultSort: 'createdTime',
  });

  /* -------------------- LIST MANAGER -------------------- */
  const fetchFn = useCallback(
    async (params: FetchConversationParams): Promise<ListResponse<any>> => {
      // Add default sort and combine fields
      const enhancedParams = {
        ...params,
        filters: [...(params.filters || []), { fieldname: 'createdTime', sort: 1 }],
        combineFieldsGroups: [['firstName', 'lastName']],
      };

      const response = await convsersationReportList(enhancedParams).unwrap();

      return {
        list: response.data.list,
        total: response.data.total,
      };
    },
    [convsersationReportList]
  );

  const exportFn = useCallback(
    async (params: any) => {
      const response = await convsersationReportList({
        ...params,
        isExport: true,
      }).unwrap();

      return { data: { url: response.data } };
    },
    [convsersationReportList]
  );

  const listManager = useListManager({
    moduleName: 'conversation',
    fetchFn,
    exportFn,
    tableConfig,
  });

  /* -------------------- EXPORT WITH FEEDBACK -------------------- */
  const { handleExport } = useListExportWithFeedback(listManager, {
    moduleName: 'conversation',
  });

  /* -------------------- QUERY FIELDS -------------------- */
  // Get query fields for sorting (exclude action and conversationId)
  const queryFields = useMemo(
    () =>
      allTableColumns
        .filter((col) => !['action', 'conversationId'].includes(col.id))
        .map((col) => col.id),
    [allTableColumns]
  );

  return {
    listManager,
    tableConfig,
    allTableColumns,
    contactFields,
    queryFields,
    handlers: {
      handleExportFile: handleExport,
    },
    t,
  };
}
