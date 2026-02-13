import type { RootState } from 'src/redux/store';

import { useMemo, useCallback } from 'react';

import { paths } from 'src/routes/paths';

import { handleFileDownload } from 'src/utils/fileexport';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useListManager } from 'src/hook/list/use-list-manager';
import {
  useExportcallMutation,
  useGetCallListMutation,
  useSyncCallLoglistMutation,
} from 'src/pages/chat/slice/chatApi';

import { useTableConfig } from 'src/components/table';
import { getCallLogColumns } from 'src/components/table/table-columns';

import { useCallRecording } from './use-call-recording';
import { createErrorHandler } from '../../../utils/error-handler';
import { transformCallLogList } from '../../../utils/transformers';
import { useListExportWithFeedback } from '../../../hooks/use-list-export-with-feedback';

// New imports for refactored utilities
import type { CallLogRaw, ListResponse, FetchCallLogsParams } from '../../../types';

// ----------------------------------------------------------------------

export function useCallLogList() {
  const { t } = useTranslate('translation');
  const { loginApiData } = useAppSelector((state) => (state as RootState).auth);

  /* -------------------- ERROR HANDLER -------------------- */
  const errorHandler = createErrorHandler('call-logs', t);

  /* -------------------- API MUTATIONS -------------------- */
  const [getcallLogs] = useGetCallListMutation();
  const [exportFile] = useExportcallMutation();
  const [syncCallLogsData, { isLoading: isSyncing }] = useSyncCallLoglistMutation();

  /* -------------------- COLUMNS -------------------- */
  const allTableColumns = useMemo(() => getCallLogColumns(t), [t]);

  /* -------------------- CONFIG -------------------- */
  const callLogsDetails = [
    'callDateTs',
    'status',
    'source',
    'direction',
    'destination',
    'extentionId',
    'duration',
    'billSec',
  ];

  const tableConfig = useTableConfig({
    moduleName: 'call',
    fields: callLogsDetails,
    defaultSort: 'callDate',
  });

  /* -------------------- LIST MANAGER -------------------- */
  const fetchFn = useCallback(
    async (params: FetchCallLogsParams): Promise<ListResponse<any>> => {
      const response = await getcallLogs(params).unwrap();

      // Use centralized transformer
      const transformedList = transformCallLogList(response.list as CallLogRaw[]);

      return {
        list: transformedList,
        total: response.total,
      };
    },
    [getcallLogs]
  );

  const exportFn = useCallback(
    async (params: any) => {
      const response = await exportFile(params).unwrap();
      handleFileDownload(response.data.url);
      return response;
    },
    [exportFile]
  );

  const listManager = useListManager({
    moduleName: 'call',
    fetchFn,
    exportFn,
    tableConfig,
  });

  /* -------------------- CALL RECORDING -------------------- */
  const recording = useCallRecording({
    data: listManager.data,
  });

  /* -------------------- EXPORT WITH FEEDBACK -------------------- */
  const { handleExport } = useListExportWithFeedback(listManager, {
    moduleName: 'call-logs',
  });

  /* -------------------- SYNC HANDLER -------------------- */
  const handleSyncCallLogsData = useCallback(async () => {
    if (
      !loginApiData ||
      typeof loginApiData !== 'object' ||
      !('tenantId' in loginApiData) ||
      !loginApiData.tenantId
    ) {
      errorHandler.handleErrorWithMessage(
        { error: 'Missing tenant ID' },
        t('SOMETHING_WENT_WRONG'),
        'sync'
      );
      return;
    }

    const updateParams = {
      tenantId: (loginApiData as { tenantId: string }).tenantId,
    };

    tableConfig.setLoader(true);

    try {
      const res = await syncCallLogsData(updateParams).unwrap();
      if (res.status === 200) {
        listManager.refetch();
        errorHandler.handleSuccess('SYNC_CALL_SUCCESS');
      }
    } catch (error: any) {
      errorHandler.handleError(error, 'sync');
    } finally {
      tableConfig.setLoader(false);
    }
  }, [loginApiData, syncCallLogsData, tableConfig, listManager, errorHandler, t]);

  const handleRefreshPage = useCallback(() => {
    tableConfig.setLoader(true);
    listManager.refetch();
  }, [tableConfig, listManager]);

  /* -------------------- NAVIGATION -------------------- */
  const navigation = useMemo(
    () => ({
      editHref: (id: string) => paths.contact.details(id),
      contactDetailHref: (id: string) => paths.contact.details(id),
      accountDetailHref: (id: string) => paths.account.details(id),
    }),
    []
  );

  return {
    listManager,
    tableConfig,
    allTableColumns,
    recording,
    isSyncing,
    navigation,
    handlers: {
      handleSyncCallLogsData,
      handleExportFile: handleExport,
      handleRefreshPage,
    },
    t,
  };
}
