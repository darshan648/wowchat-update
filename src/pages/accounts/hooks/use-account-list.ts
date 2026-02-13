import type { RootState } from 'src/redux/store';

import { useMemo, useCallback } from 'react';

import { handleAccountDuplicateError } from 'src/utils/error-helpers';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useCustomField } from 'src/pages/setting/hooks/use-custom-field';
import {
  useListCrud,
  useListManager,
  useListUiState,
  getUpdatedFields,
  convertEmptyToNull,
  useCustomFieldColumns,
} from 'src/hook/list';

import { useTableConfig } from 'src/components/table';
import { getAccountColumns } from 'src/components/table/table-columns';

import { type IAccount, defaultAccount } from '../accounts.types';
import { createAccountTransform } from '../utils/transform-account-data';
import {
  useCreateAccountMutation,
  useFilterAccountMutation,
  useImportAccountMutation,
  useExportAccountMutation,
  useDeleteAccountsMutation,
  useUpdateAccountMutation,
} from '../slice/accountsApi';

export function useAccountList() {
  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);
  const { t } = useTranslate('translation');

  const { _fieldList: customFields } = useCustomField({ moduleName: 'company' });

  /* -------------------- API MUTATIONS -------------------- */
  const [createAccount] = useCreateAccountMutation();
  const [filterAccount] = useFilterAccountMutation();
  const [updateAccount] = useUpdateAccountMutation();
  const [deleteAccounts] = useDeleteAccountsMutation();
  const [importFile] = useImportAccountMutation();
  const [exportFile] = useExportAccountMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  /* -------------------- COLUMNS -------------------- */
  const baseColumns = useMemo(() => getAccountColumns(t), [t]);

  const { customFieldColumns, customFieldKeys } = useCustomFieldColumns({
    customFields,
    baseFields: [],
  });

  // Merge columns logic: Insert custom fields before Action/Date columns
  const allTableColumns = useMemo(() => {
    const actionDateIds = ['createdAt', 'updatedAt', 'action'];
    const mainColumns = baseColumns.filter((col) => !actionDateIds.includes(col.id));
    const actionColumns = baseColumns.filter((col) => actionDateIds.includes(col.id));

    return [...mainColumns, ...customFieldColumns, ...actionColumns];
  }, [baseColumns, customFieldColumns]);

  const allFields = useMemo(() => {
    const baseFields = [
      'name',
      'email',
      'phone',
      'address',
      'crNumber',
      'website',
      'pincode',
      'city',
      'country',
      'updatedAt',
    ];
    return [...baseFields, ...customFieldKeys];
  }, [customFieldKeys]);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'ACCOUNT',
    fields: allFields,
    defaultSort: 'createdAt',
  });

  /* -------------------- LIST MANAGER -------------------- */
  const fetchFn = useCallback(
    async (params: any) => await filterAccount(params).unwrap(),
    [filterAccount]
  );

  const importFn = useCallback(
    async (params: any) => await importFile(params).unwrap(),
    [importFile]
  );

  const exportFn = useCallback(
    async (params: any) => await exportFile(params).unwrap(),
    [exportFile]
  );

  const transformFn = useMemo(() => createAccountTransform(getMediaUrl), [getMediaUrl]);

  const listManager = useListManager<IAccount>({
    moduleName: 'ACCOUNT',
    fetchFn,
    importFn,
    exportFn,
    transformFn,
    tableConfig,
    createdById: loginApiData && 'id' in loginApiData ? loginApiData.id : undefined,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<IAccount>({
    defaultNewRecord: {
      ...defaultAccount,
      assignedId: loginApiData && 'id' in loginApiData && loginApiData?.id,
      assignedType: 'USER',
      CompanyAssign: [
        {
          ...loginApiData,
          assignedType: 'USER',
        },
      ],
    },
  });

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<IAccount>({
    moduleName: 'ACCOUNT',
    createFn: async (data: any) => {
      const { assignedPayload, ...account } = data;
      delete account.id;
      return await createAccount({
        ...convertEmptyToNull(account),
        ...assignedPayload,
      }).unwrap();
    },
    updateFn: async (id, data: any) => {
      const { assignedPayload, ...account } = data;
      const originalAccount = listManager.data.find((acc) => acc.id === id);
      const updatedAccount = getUpdatedFields(originalAccount, account);

      delete updatedAccount.createdAt;
      delete updatedAccount.updatedAt;

      // Only call API if there are changes
      if (Object.keys(updatedAccount).length > 0 || assignedPayload) {
        try {
          return await updateAccount({
            id,
            updates: {
              ...convertEmptyToNull(updatedAccount),
              ...assignedPayload,
              modifiedById: account.modifiedById,
            },
          }).unwrap();
        } catch (err: any) {
          handleAccountDuplicateError(err);
        }
      }
      return null; // Return null if no changes, useListCrud handles generic success
    },
    deleteFn: async (ids) => await deleteAccounts(ids).unwrap(),
    onSuccess: () => {
      listManager.refetch();
      uiState.handleClose();
    },
    customErrorMap: {
      PHONE_ALREADY_EXISTS: t('PHONE_ALREADY_EXISTS'),
      EMAIL_ALREADY_EXISTS: t('EMAIL_ALREADY_EXISTS'),
      CR_NUMBER_ALREADY_EXISTS: t('CR_NUMBER_ALREADY_EXISTS'),
    },
  });

  /* -------------------- HANDLERS -------------------- */
  const handleSubmitData = async (
    account: Partial<IAccount>,
    assignedPayload?: {
      assignedType: any[];
      assignedUser: string[];
      assignedTeam: string[];
    }
  ) => {
    // Merge payload for crud function
    const payload = { ...account, assignedPayload };
    if (account.id) {
      await crud.update(account.id, payload);
    } else {
      await crud.create(payload);
    }
  };

  /**
   * Adapter for handleEdit to match expected signature if needed by consumers
   * (id: string) => string (or void)
   */
  const handleEditContact = (id: string) => {
    if (!id) return '';
    const record = listManager.data?.find((user) => user.id === id);
    if (record)
      uiState.handleEdit({
        ...record,
        assignedId: loginApiData && 'id' in loginApiData && loginApiData?.id,
        assignedType: 'USER',
      });
    return '';
  };

  return {
    listManager,
    tableConfig,
    allTableColumns,
    state: {
      selectedRecord: uiState.selectedRecord,
      dialog: uiState.dialog,
      customFields,
    },
    handlers: {
      handleEditContact,
      handleNewButtonClick: uiState.handleNew,
      handleSubmitData,
      handleDeleteContact: crud.handleDeleteRecords,
      onCloseHandler: uiState.handleClose,
    },
    t,
  };
}
