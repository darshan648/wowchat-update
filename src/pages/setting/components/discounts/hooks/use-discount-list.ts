import { useMemo, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useListCrud, useListManager, useListUiState } from 'src/hook/list';
import {
  useDiscountAddMutation,
  useDiscountListMutation,
  useDiscountDeleteMutation,
  useDiscountUpdateMutation,
  useDiscountDetailsMutation,
} from 'src/pages/setting/components/billing/slice/billingApi';

import { useTableConfig } from 'src/components/table';
import { getDiscountColumns } from 'src/components/table/table-columns';

import { createDiscountTransform } from '../../../utils/transform-discount-data';

import type { DiscountFormType } from '../components/discount-add-edit-form';

export function useDiscountList() {
  const { t } = useTranslate('translation');

  /* -------------------- API -------------------- */
  const [discountList] = useDiscountListMutation();
  const [discountAdd] = useDiscountAddMutation();
  const [discountUpdate] = useDiscountUpdateMutation();
  const [discountDetails] = useDiscountDetailsMutation();
  const [discountDelete] = useDiscountDeleteMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => getDiscountColumns(t), [t]);

  const discountFields = useMemo(() => ['bill_name', 'createdAt', 'updatedAt'], []);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'discount',
    fields: discountFields,
    fieldMap: { bill_name: 'name' },
    defaultSort: 'createdAt',
  });

  /* -------------------- LIST MANAGER -------------------- */
  const wrappedFetch = useCallback(
    async (params: any) => {
      const res = await discountList(params).unwrap();
      const list = res?.data?.discount?.list || [];
      const total = res?.data?.discount?.total || 0;
      return { list, total };
    },
    [discountList]
  );

  const transformFn = useMemo(() => createDiscountTransform(), []);

  const listManager = useListManager<any>({
    moduleName: 'discount',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<DiscountFormType & { id?: string }>();

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<DiscountFormType>({
    createFn: async (data: any) => {
      tableConfig.setLoader(true);
      return await discountAdd(data).unwrap();
    },
    updateFn: async (id, data: any) => {
      tableConfig.setLoader(true);
      return await discountUpdate(data).unwrap();
    },
    deleteFn: async (ids) => await discountDelete(ids).unwrap(),
    moduleName: 'DISCOUNT',
    onSuccess: () => {
      listManager.refetch();
      uiState.handleClose();
      tableConfig.setLoader(false);
    },
    customErrorMap: {
      'already exists': 'DISCOUNT_ALREADY_EXISTS',
    },
  });

  /* -------------------- HANDLERS -------------------- */
  const handleSave = async (data: any) => {
    if (data.id) {
      await crud.update(data.id, data);
    } else {
      await crud.create(data);
    }
  };

  const handleEditDiscount = async (id: string) => {
    try {
      tableConfig.setLoader(true);
      const res = await discountDetails({ id }).unwrap();
      const discount = res.data.discount;

      uiState.handleEdit(discount);
    } catch (err) {
      console.error('Error fetching discount details:', err);
      // Let standard error handler manage this if possible, or keep simple log
    } finally {
      tableConfig.setLoader(false);
    }
  };

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    discountFields,
    state: {
      openDialog: uiState.dialog,
      formData: uiState.selectedRecord,
    },
    handlers: {
      handleSave,
      handleEditDiscount,
      handleDeleteDiscount: crud.handleDeleteRecords,
      handleNewButtonClick: uiState.handleNew,
    },
    t,
  };
}
