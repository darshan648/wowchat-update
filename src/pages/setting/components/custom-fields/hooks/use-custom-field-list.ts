import { useMemo, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useListCrud, useListManager, useListUiState, getUpdatedFields } from 'src/hook/list';

import { useTableConfig } from 'src/components/table';
import { getCustomFieldColumns } from 'src/components/table/table-columns';

import {
  useCreateCustomFieldMutation,
  useFilterCustomFieldsMutation,
  useUpdateCustomFieldMutation,
  useDeleteCustomFieldsMutation,
} from '../slice/customFieldApi';

import type { IFieldItem } from '../slice/customFieldApi';

export function useCustomFieldList(props: { moduleName: string; sortFldList?: string[] }) {
  const { moduleName, sortFldList = [] } = props;
  const { t } = useTranslate('translation');

  /* -------------------- API -------------------- */
  const [getCustomFields] = useFilterCustomFieldsMutation();
  const [addCustomField] = useCreateCustomFieldMutation();
  const [updateCustomField] = useUpdateCustomFieldMutation();
  const [deleteCustomFields] = useDeleteCustomFieldsMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => getCustomFieldColumns(t), [t]);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'custom-fields',
    fields: sortFldList,
    defaultSort: 'createdAt',
  });

  /* -------------------- FETCH FUNCTION -------------------- */
  const wrappedFetch = useCallback(
    async (params: any) => {
      if (!moduleName) return { list: [], total: 0 };

      const payload = {
        ...params,
        module: moduleName,
      };

      const res = await getCustomFields(payload).unwrap();
      return { list: res.list, total: res.total };
    },
    [getCustomFields, moduleName]
  );

  const transformFn = useCallback((item: any) => item, []);

  /* -------------------- LIST MANAGER -------------------- */
  const listManager = useListManager<IFieldItem>({
    moduleName: 'custom-fields',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<IFieldItem>();

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<IFieldItem>({
    createFn: async (data) => addCustomField(data).unwrap(),
    updateFn: async (id, data) => updateCustomField({ id, updates: data }).unwrap(),
    deleteFn: async (ids) => deleteCustomFields(ids).unwrap(),
    moduleName: 'CUSTOM_FIELD',
    onSuccess: () => listManager.refetch(),
  });

  /* -------------------- HANDLERS -------------------- */
  const handleSubmitData = async (field: any) => {
    await crud.handleSubmitData(field, listManager.data, {
      onClose: uiState.handleClose,
      getUpdatedFields,
    });
  };

  const handleEditCustomField = (id: string) => {
    if (!id) return '';
    uiState.handleEditById(id, listManager.data);
    return '';
  };

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    state: {
      customFieldMenu: uiState.dialog,
      selectedRecord: uiState.selectedRecord,
      actionLoading: crud.isCreating || crud.isUpdating || crud.isDeleting,
    },
    handlers: {
      handleSubmitData,
      handleEditCustomField,
      handleDeleteCustomField: crud.handleDeleteRecords,
      handleNewButtonClick: uiState.handleNew,
      onCloseHandler: uiState.handleClose,
    },
    t,
  };
}
