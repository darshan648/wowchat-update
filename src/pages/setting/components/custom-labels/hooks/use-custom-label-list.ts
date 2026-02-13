import { useMemo, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { createLabelTransform } from 'src/pages/setting/utils/transform-setting-data';
import { useListCrud, useListManager, useListUiState, convertEmptyToNull } from 'src/hook/list';
import {
  useCreateLabelMutation,
  useUpdateLabelMutation,
  useFilterLabelMutation,
  useDeleteLabelsMutation,
} from 'src/pages/setting/components/custom-labels/slice/labelApi';

import { useTableConfig } from 'src/components/table';
import { getCustomLabelColumns } from 'src/components/table/table-columns';

import { type ILabel, defaultLabel } from '../labels.types';

export function useCustomLabelList() {
  const { t } = useTranslate('translation');

  /* -------------------- API -------------------- */
  const [getLabelList, { error: fetchError }] = useFilterLabelMutation();
  const [createLabel] = useCreateLabelMutation();
  const [updateLabel] = useUpdateLabelMutation();
  const [getLabelDelete] = useDeleteLabelsMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => getCustomLabelColumns(t), [t]);

  const LabelFields = useMemo(
    () => ['labelName', 'labelDescription', 'createdAt', 'updatedAt'],
    []
  );

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'LABELS',
    fields: LabelFields,
    defaultSort: 'createdAt',
  });

  /* -------------------- FETCH FUNCTION -------------------- */
  const wrappedFetch = useCallback(
    async (params: any) => await getLabelList(params).unwrap(),
    [getLabelList]
  );

  const transformFn = useMemo(() => createLabelTransform(), []);

  /* -------------------- LIST MANAGER -------------------- */
  const listManager = useListManager<ILabel>({
    moduleName: 'LABELS',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<ILabel>({
    defaultNewRecord: defaultLabel,
  });

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<ILabel>({
    createFn: async (data) => createLabel(convertEmptyToNull(data)).unwrap(),
    updateFn: async (id, data) => updateLabel({ id, updates: convertEmptyToNull(data) }).unwrap(),
    deleteFn: async (ids) => getLabelDelete(ids).unwrap(),
    moduleName: 'LABEL',
    onSuccess: () => listManager.refetch(),
    customErrorMap: {
      'labelName already exists': t('LABELNAME_ALREADY_EXISTS'),
    },
  });

  /* -------------------- HANDLERS -------------------- */
  const handleSubmitData = async (label: Partial<ILabel>) => {
    await crud.handleSubmitData(label, listManager.data, {
      onClose: uiState.handleClose,
    });
  };

  const handleEditLabel = (id: string) => {
    if (!id) return '';
    uiState.handleEditById(id, listManager.data);
    return '';
  };

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    state: {
      createCustomLabelDialog: uiState.dialog,
      selectedUser: uiState.selectedRecord,
      fetchError,
    },
    handlers: {
      handleSubmitData,
      handleDeleteLabel: crud.handleDeleteRecords,
      handleEditLabel,
      handleNewButtonClick: uiState.handleNew,
    },
    t,
  };
}
