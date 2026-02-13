import { useMemo, useCallback } from 'react';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { getDropdownOptions } from 'src/utils/constants';

import { useTranslate } from 'src/locales';
import { useListCrud, useListManager } from 'src/hook/list';

import { toast } from 'src/components/snackbar';
import { useTableConfig } from 'src/components/table';
import { getCampaignColumns } from 'src/components/table/table-columns';

import { useCampaignContext } from './use-campaign-context';
import { createCampaignTransform } from '../utils/transform-campaign-data';
import {
  useDeleteCampaignMutation,
  useGetCampaignListMutation,
  useGetCampaignDetailsMutation,
} from '../slice/campaignApi';

export function useCampaignList() {
  const { t } = useTranslate('translation');
  const router = useRouter();
  const { setField } = useCampaignContext();

  /* -------------------- API -------------------- */
  const [getCampaignList, { error: fetchError }] = useGetCampaignListMutation();
  const [deleteCampaign] = useDeleteCampaignMutation();
  const [detailCampaign] = useGetCampaignDetailsMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => {
    const columns = getCampaignColumns(t);
    // Update status options dynamically
    const statusColumn = columns.find((col) => col.id === 'status');
    if (statusColumn) {
      statusColumn.options = getDropdownOptions(t).CAMPAIGN.status;
    }
    return columns;
  }, [t]);

  const campaignFields = useMemo(() => ['title', 'status', 'createdAt', 'updatedAt'], []);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'CAMPAIGN',
    fields: campaignFields,
    fieldMap: { status: 'campaignStatus' },
  });

  /* -------------------- LIST MANAGER -------------------- */
  const transformFn = useMemo(() => createCampaignTransform(), []);

  const wrappedFetch = useCallback(
    async (params: any) => await getCampaignList(params).unwrap(),
    [getCampaignList]
  );

  const listManager = useListManager<any>({
    moduleName: 'CAMPAIGN',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<any>({
    deleteFn: async (ids) => {
      await Promise.all(ids.map((id) => deleteCampaign(id).unwrap()));
    },
    moduleName: 'CAMPAIGN',
    onSuccess: () => listManager.refetch(),
  });

  /* -------------------- HANDLERS -------------------- */
  const setContextStates = useCallback(
    (data: any) => {
      if (data && data?.data?.campaign) {
        const {
          channelId = '',
          title = '',
          template = null,
          audience = [],
          scheduledAt = '',
          id = '',
          templateVariables = {},
          audienceFilter = {},
        } = data?.data?.campaign || {};

        setField('campaignform', {
          name: title,
          channel: channelId,
          campaignType: data?.data?.campaign?.channel?.channelType,
        });
        setField('selectedTemplate', template);
        setField('selectedContacts', audience);
        setField('campaignDate', scheduledAt);
        setField('items', []);
        setField('subtotal', 0);
        setField('total', 0);
        setField('discount', 0);
        setField('shipping', 0);
        setField('billing', null);
        setField('totalItems', 0);
        setField('campaignType', scheduledAt ? 'later' : 'now');
        setField(
          'templateVariables',
          templateVariables ?? {
            header: [],
            body: [],
            buttons: [],
          }
        );
        setField('isEdit', true);
        setField('campaignId', id);
        setField('selectAllFilter', {
          active: audienceFilter?.selectAll ?? false,
          filterType: audienceFilter?.filterType ?? 'all',
          ids:
            audienceFilter?.filterType === 'all'
              ? []
              : (audienceFilter?.excludeIds ?? audience ?? []),
        });
      }
    },
    [setField]
  );

  const handleEditCampaign = useCallback(
    async (id: string) => {
      try {
        const data = await detailCampaign(id).unwrap();
        setContextStates(data);
        router.push(paths.campaign.step);
      } catch (error) {
        console.error('Failed to fetch campaign details:', error);
        toast.error(t('UNABLE_TO_LOAD_DATA'));
      }
    },
    [detailCampaign, router, setContextStates, t]
  );

  const handleRefreshPage = () => {
    tableConfig.setLoader(true);
    listManager.refetch();
  };

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    handlers: {
      handleDeleteCampaign: crud.handleDeleteRecords,
      handleEditCampaign,
      handleRefreshPage,
    },
    state: {
      fetchError,
    },
    t,
  };
}
