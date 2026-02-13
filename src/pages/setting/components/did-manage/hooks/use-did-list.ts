import { useMemo, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useListManager, useListUiState } from 'src/hook/list';
import { createDidTransform } from 'src/pages/setting/utils/transform-setting-data';

import { useTableConfig } from 'src/components/table';
import { getDidColumns } from 'src/components/table/table-columns';

import { useGetDidListMutation } from '../slice/didApi';

export function useDidList() {
  const { t } = useTranslate('translation');

  /* -------------------- API -------------------- */
  const [getDidList] = useGetDidListMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => getDidColumns(t), [t]);

  const didFields = useMemo(() => ['didNo', 'createdAt'], []);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'DID',
    fields: didFields,
    fieldMap: { didNo: 'didNo' },
    defaultSort: 'createdAt',
  });

  /* -------------------- LIST MANAGER -------------------- */
  const wrappedFetch = useCallback(
    async (params: any) => await getDidList(params).unwrap(),
    [getDidList]
  );

  const transformFn = useMemo(() => createDidTransform(), []);

  const listManager = useListManager<any>({
    moduleName: 'DID',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<any>();

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    state: {
      dialog: uiState.dialog,
      selectedRecord: uiState.selectedRecord,
    },
    handlers: {
      handleNewButtonClick: uiState.handleNew,
      handleEditContact: uiState.handleEdit,
      onCloseHandler: uiState.handleClose,
    },
    t,
  };
}
