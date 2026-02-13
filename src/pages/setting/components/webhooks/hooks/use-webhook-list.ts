import { useMemo, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useListCrud, useListManager, useListUiState } from 'src/hook/list';
import { createWebhookTransform } from 'src/pages/setting/utils/transform-setting-data';

import { useTableConfig } from 'src/components/table';
import { getWebhookColumns } from 'src/components/table/table-columns';

import {
  useCreateWebhookMutation,
  useDeleteWebhooksMutation,
  useUpdateWebhookMutation,
  useFilterWebhookMutation,
} from '../slice/webhookApi';

export function useWebhookList() {
  const { t } = useTranslate('translation');

  /* -------------------- API -------------------- */
  const [getWebHookList] = useFilterWebhookMutation();
  const [addWebhook] = useCreateWebhookMutation();
  const [updateWebhook] = useUpdateWebhookMutation();
  const [deleteWebhook] = useDeleteWebhooksMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => getWebhookColumns(t), [t]);

  const webhookFields = useMemo(() => ['name', 'createdAt', 'updatedAt'], []);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'WEBHOOK',
    fields: webhookFields,
    defaultSort: 'createdAt',
  });

  /* -------------------- LIST MANAGER -------------------- */
  // Memoize fetchFn
  const wrappedFetch = useCallback(
    async (params: any) => {
      const res = await getWebHookList(params).unwrap();

      const list = res?.data?.WebhookSetting?.list || [];
      const total = res?.data?.WebhookSetting?.total || 0;

      return { list, total };
    },
    [getWebHookList]
  );

  const transformFn = useMemo(() => createWebhookTransform(), []);

  const listManager = useListManager<any>({
    moduleName: 'WEBHOOK',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<any>();

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<any>({
    createFn: async (data: any) => {
      tableConfig.setLoader(true);
      const payload = { ...data, url: data.webhookUrl };
      delete payload.webhookUrl;
      delete payload.id;
      return await addWebhook(payload).unwrap();
    },
    updateFn: async (id, data: any) => {
      tableConfig.setLoader(true);
      const payload = { ...data, url: data.webhookUrl };
      delete payload.webhookUrl;
      return await updateWebhook({ id, updates: payload }).unwrap();
    },
    deleteFn: async (ids) => await deleteWebhook(ids).unwrap(),
    moduleName: 'WEBHOOK',
    onSuccess: () => {
      listManager.refetch();
      uiState.handleClose();
      tableConfig.setLoader(false);
    },
    customErrorMap: {
      default: t('WEBHOOK_CREATION_FAILED'),
    },
  });

  /* -------------------- HANDLERS -------------------- */
  const handleSubmitData = async (data: any) => {
    if (data.id) {
      await crud.update(data.id, data);
    } else {
      await crud.create(data);
    }
  };

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    state: {
      contactMenu: uiState.dialog,
      selectedUser: uiState.selectedRecord,
    },
    handlers: {
      handleSubmitData,
      handleNewButtonClick: uiState.handleNew,
      handleDeleteWebhook: crud.handleDeleteRecords,
      handleEditContact: uiState.handleEdit,
      onCloseHandler: uiState.handleClose,
    },
    t,
  };
}
