import { useBoolean } from 'minimal-shared/hooks';
import { useMemo, useEffect, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useListManager, useListUiState } from 'src/hook/list';

import { toast } from 'src/components/snackbar';
import { useTableConfig } from 'src/components/table';
import { getWhatsAppTemplateColumns } from 'src/components/table/table-columns';

import { createWhatsappTemplateTransform } from '../../../utils/transform-whatsapp-template-data';
import {
  useSyncTemplatesMutation,
  useFilterTemplateMutation,
} from '../../templates/slice/templateApi';

interface UseWhatsappTemplateListProps {
  channelType?: string;
}

export function useWhatsappTemplateList({
  channelType = 'WHATSAPP',
}: UseWhatsappTemplateListProps = {}) {
  const { t } = useTranslate('translation');

  /* -------------------- API -------------------- */
  const [filterTemplate, { error: fetchError }] = useFilterTemplateMutation();
  const [syncTamplates, { isLoading: isSyncing }] = useSyncTemplatesMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => getWhatsAppTemplateColumns(t), [t]);

  const templateFields = useMemo(
    () => ['templateName', 'channelname', 'createdAt', 'updatedAt', 'status'],
    []
  );

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'template',
    fields: templateFields,
    fieldMap: { templateName: 'name', channelname: 'channel.channelName' },
    defaultSort: 'createdAt',
  });

  /* -------------------- LIST MANAGER -------------------- */
  // Memoize fetchFn
  const wrappedFetch = useCallback(
    async (params: any) => {
      const payload = {
        ...params,
        channelType,
      };
      const result = await filterTemplate(payload).unwrap();
      return {
        list: result.list,
        total: result.totalPages,
      };
    },
    [filterTemplate, channelType]
  );

  const transformFn = useMemo(() => createWhatsappTemplateTransform(), []);

  const listManager = useListManager<any>({
    moduleName: 'template',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<any>({});
  const SyncTamplateMenu = useBoolean();

  /* -------------------- HANDLERS -------------------- */
  const handlePreview = (id: string) => {
    if (!id) return '';
    const tamplate = listManager.data?.find((tamp: any) => tamp.id === id) ?? undefined;
    if (tamplate) uiState.handleEdit(tamplate);
    return '';
  };

  const handleSyncTamplate = () => {
    SyncTamplateMenu.onTrue();
  };

  const handleSubmitData = async (data: any) => {
    SyncTamplateMenu.onFalse();
    // listManager does not expose arbitrary loading, so we use tableConfig.setLoader if needed
    // or rely on sync loading state.
    tableConfig.setLoader(true);
    try {
      const res: any = await syncTamplates(data.Channel).unwrap();
      if (res?.data?.message === 'Template sync started in background') {
        toast.info(t('TEMPLATE_SYNC_STARTED_IN_BACKGROUND'));
      }
      listManager.refetch();
    } finally {
      tableConfig.setLoader(false);
    }
  };

  const handleCreateTemplate = () => {
    window.open('https://business.facebook.com/wa/manage/message-templates/', '_blank');
  };

  // Sync Event Listener
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;

      const { type, payload } = event.data as { type: string; payload: any };
      if (type === 'TEMPLATE_SYNC') {
        if (payload.status === 'success') {
          toast.success(
            t('TEMPLATE_SYNC_SUCCESS', {
              count: payload.totalTemplates ?? 0,
            })
          );
        } else if (payload.status === 'error') {
          toast.error(
            t('TEMPLATE_SYNC_ERROR', {
              message: payload.message || t('TEMPLATE_SYNC_GENERIC_ERROR'),
            })
          );
        } else if (payload.status === 'in_progress') {
          toast.info(
            t('TEMPLATE_SYNC_PROGRESS', {
              processed: payload.processed ?? 0,
              page: payload.page ?? 0,
            })
          );
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [t]);

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    templateFields,
    state: {
      selectedRecord: uiState.selectedRecord,
      dialog: uiState.dialog,
      SyncTamplateMenu,
      fetchError,
      isSyncing,
    },
    handlers: {
      handlePreview,
      handleSyncTamplate,
      handleSubmitData,
      handleCreateTemplate,
    },
    t,
  };
}
