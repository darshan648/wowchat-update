import { toast } from 'sonner';
import { useBoolean } from 'minimal-shared/hooks';
import { useMemo, useEffect, useCallback } from 'react';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useListCrud, useListManager, useListUiState } from 'src/hook/list';

import { useTableConfig } from 'src/components/table';
import { getLineTemplateColumns } from 'src/components/table/table-columns';

import { createLineTemplateTransform } from '../../../utils/transform-line-template-data';
import {
  useDeleteLineTemplatesMutation,
  useFilterLineTemplateMutation,
} from '../slice/linetemplateapi';

export function useLineTemplateList() {
  const { t } = useTranslate('translation');
  const router = useRouter();

  /* -------------------- API -------------------- */
  const [getTemplates] = useFilterLineTemplateMutation();
  const [deleteTemplate] = useDeleteLineTemplatesMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => getLineTemplateColumns(t), [t]);

  const templateFields = useMemo(
    () => ['templateName', 'templateType', 'createdAt', 'updatedAt', 'status'],
    []
  );

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'linetemplate',
    fields: templateFields,
    fieldMap: { templateName: 'name', templateType: 'type' },
    defaultSort: 'createdAt',
  });

  /* -------------------- LIST MANAGER -------------------- */
  const wrappedFetch = useCallback(
    async (params: any) => {
      const payload = {
        ...params,
        channelType: 'LINE',
      };
      return await getTemplates(payload).unwrap();
    },
    [getTemplates]
  );

  const transformFn = useMemo(() => createLineTemplateTransform(t), [t]);

  const listManager = useListManager<any>({
    moduleName: 'linetemplate',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<any>({});
  const SyncTemplateMenu = useBoolean();

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<any>({
    moduleName: 'linetemplate', // used for default messages
    deleteFn: async (ids) => {
      // API expects single ID in URL, so we map and delete all
      await Promise.all(
        ids.map(async (id) => {
          const res = await deleteTemplate(id).unwrap();
          if ((res as any)?.error) throw new Error(t('CHANNEL_DELETION_FAILED'));
          return res;
        })
      );
    },
    onSuccess: () => {
      // useListCrud shows default SUCCESS message if none overrides.
      // Original: t('CHANNEL_DELETED_SUCCESSFULLY')
      // We can rely on default or custom map if strictly needed.
      // For now, default is 'RECORD_DELETED_SUCCESSFULLY'.
      listManager.refetch();
    },
  });

  /* -------------------- SYNC LISTENER -------------------- */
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
          listManager.refetch();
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
  }, [listManager, t]);

  /* -------------------- HANDLERS -------------------- */
  const handlePreview = (id: string) => {
    if (!id) return '';
    const template = listManager.data?.find((temp: any) => temp.id === id) ?? undefined;
    if (template) {
      uiState.handleEdit({
        ...template,
        viewTemplate: 'Line',
      });
    }
    return '';
  };

  const handleTemplateEdit = (id: string) => {
    const href = paths.setting.lineTemplate.edit(id);
    router.push(href);
    return '';
  };

  const handleSyncTemplate = () => {
    SyncTemplateMenu.onTrue();
  };

  const editHref = (id: string): string => paths.account.details(id);

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    templateFields,
    state: {
      templatePreviewMenu: uiState.dialog,
      SyncTemplateMenu,
      selectedTemplate: uiState.selectedRecord,
    },
    handlers: {
      handlePreview,
      handleTemplateEdit,
      handleSyncTemplate,
      handleDeleteTemplate: crud.handleDeleteRecords,
      editHref,
    },
    t,
  };
}
