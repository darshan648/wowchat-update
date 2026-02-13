import type { TableHeadCellProps } from 'src/components/table';

import { useMemo, useCallback } from 'react';

import { removeTenantIdLS } from 'src/utils/localStorageUtils';

import { useTranslate } from 'src/locales';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useListCrud, useListManager, useListUiState } from 'src/hook/list';

import { useTableConfig } from 'src/components/table';
import { getTenantColumns } from 'src/components/table/table-columns';

import { type ITenant, defaultTenant } from '../tenants.types';
import { createTenantTransform } from '../utils/transform-tenant-data';
import { useFilterTenantMutation, useDeleteTenantMutation } from '../slice/tenantsApi';

export function useTenantList() {
  const { t } = useTranslate('translation');

  /* -------------------- API -------------------- */
  const [getTenantList, { error: fetchError }] = useFilterTenantMutation();
  const [deleteTenant] = useDeleteTenantMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  /* -------------------- COLUMNS -------------------- */
  const tenantsTableHead: TableHeadCellProps[] = useMemo(() => getTenantColumns(t), [t]);

  const TenantFields = useMemo(
    () => ['name', 'regNumber', 'supportEmail', 'status', 'createdAt', 'updatedAt'],
    []
  );

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'tenants',
    fields: TenantFields,
    defaultSort: 'createdAt',
  });

  /* -------------------- LIST MANAGER -------------------- */
  // Memoize fetchFn
  const wrappedFetch = useCallback(
    async (params: any) => {
      try {
        const result = await getTenantList(params).unwrap();
        // removeTenantIdLS() was called in finally in original code
        return result;
      } finally {
        removeTenantIdLS();
      }
    },
    [getTenantList]
  );

  // Memoize transformFn
  const transformFn = useMemo(() => createTenantTransform(getMediaUrl), [getMediaUrl]);

  const listManager = useListManager<ITenant>({
    moduleName: 'tenants',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<ITenant>({
    defaultNewRecord: defaultTenant,
  });

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<ITenant>({
    moduleName: 'tenants',
    deleteFn: async (ids) => {
      // Call delete API for each ID since the endpoint now accepts single ID in URL
      const deletePromises = ids.map((id) => deleteTenant(id).unwrap());

      try {
        const results = await Promise.all(deletePromises);
        // Return success if all deletions succeeded
        return { success: true, data: { success: true } };
      } catch (error) {
        throw new Error(t('RECORD_DELETION_FAILED'));
      }
    },
    onSuccess: () => {
      listManager.refetch();
    },
    // useListCrud handles toast for generic success, but if we throw error above, it handles error toast.
    // If we want specific 'RECORD_DELETED_SUCCESSFULLY' toast defined in hook:
    // The hook provides default messages based on moduleName.
  });

  /* -------------------- HANDLERS -------------------- */
  const handleEditTenant = (id: string) => {
    if (!id) return '';
    const findSelectedTenant = listManager.data?.find((tenant) => tenant.id === id) ?? undefined;
    if (findSelectedTenant) uiState.handleEdit(findSelectedTenant);
    return '';
  };

  const handleNewButtonClick = () => {
    uiState.handleNew();
  };

  // Compatibility with TenantForm
  const getTenantsListFunc = useCallback(
    async (params: any) => {
      listManager.refetch();
    },
    [listManager]
  );

  return {
    listManager,
    tableConfig,
    tenantsTableHead,
    TenantFields,
    state: {
      selectedTenant: uiState.selectedRecord,
      tenantFormDialog: uiState.dialog,
      fetchError,
    },
    handlers: {
      handleEditTenant,
      handleNewButtonClick,
      handleDeleteTenant: crud.handleDeleteRecords,
      getTenantsListFunc,
    },
    t,
  };
}
