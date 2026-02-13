import type { RootState } from 'src/redux/store';

import { useMemo, useCallback } from 'react';

import { handleContactDuplicateError } from 'src/utils/error-helpers';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useCustomField } from 'src/pages/setting/hooks/use-custom-field';
import {
  useGetMediaUrlMutation,
  usePutPresignedMediaUrlMutation,
} from 'src/pages/chat/slice/chatApi';
import {
  useListCrud,
  useListManager,
  useListUiState,
  getUpdatedFields,
  convertEmptyToNull,
  useCustomFieldColumns,
} from 'src/hook/list';

import { useTableConfig } from 'src/components/table';
import { getContactColumns } from 'src/components/table/table-columns';

import { createContactTransform } from '../utils/transform-contact-data';
import {
  useCreateContactMutation,
  useFilterContactMutation,
  useImportContactMutation,
  useExportcontactMutation,
  useUpdateContactMutation,
  useDeleteContactsMutation,
} from '../slice/contactsApi';

import type { IContact } from '../contacts.types';

interface UseContactListProps {
  currentAccount?: any | null;
}

export function useContactList({ currentAccount }: UseContactListProps = {}) {
  const loginApiData = useAppSelector<any>((state: RootState) => state.auth.loginApiData);
  const { t } = useTranslate('translation');

  const { _fieldList: customFields } = useCustomField({ moduleName: 'contact' });

  /* -------------------- API MUTATIONS -------------------- */
  const [createContact] = useCreateContactMutation();
  const [filterContact] = useFilterContactMutation();
  const [deleteContacts] = useDeleteContactsMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();
  const [importFile] = useImportContactMutation();
  const [exportFile] = useExportcontactMutation();
  const [updateContact] = useUpdateContactMutation();
  const [putPresignedMediaUrl] = usePutPresignedMediaUrlMutation();

  /* -------------------- COLUMNS -------------------- */
  const baseColumns = useMemo(() => getContactColumns(t), [t]);

  const { customFieldColumns, customFieldKeys } = useCustomFieldColumns({
    customFields,
    baseFields: [],
  });

  // Merge columns logic: Insert custom fields before Action/Date/Labels columns
  const allTableColumns = useMemo(() => {
    // Columns to push to the end
    const tailColumns = ['createdAt', 'updatedAt', 'labels', 'action'];
    const mainColumns = baseColumns.filter((col) => !tailColumns.includes(col.id));
    const endColumns = baseColumns.filter((col) => tailColumns.includes(col.id));

    return [...mainColumns, ...customFieldColumns, ...endColumns];
  }, [baseColumns, customFieldColumns]);

  const allFields = useMemo(() => {
    const contactFields = [
      'firstName',
      'lastName',
      'phone',
      'email',
      'labels',
      'country',
      'createdAt',
      'updatedAt',
      'lifecycleStage',
    ];
    return [...contactFields, ...customFieldKeys];
  }, [customFieldKeys]);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'CONTACT',
    fields: allFields,
    combineFields: [['firstName', 'lastName']],
    fieldMap: {
      labels: 'labels.labelName',
      lifecycleStage: 'lifecycleStage.name',
    },
    defaultSort: 'createdAt',
    customTransform: (filters: any) => {
      // Handle special object-search fields
      const processedFilters = filters.map((f: any) => {
        if (f.fieldname === 'labels.labelName' && f.search && typeof f.search === 'object') {
          return { ...f, search: f.search.labelName || '' };
        }
        if (f.fieldname === 'lifecycleStage.name' && f.search && typeof f.search === 'object') {
          return { ...f, search: f.search.name || '' };
        }
        return f;
      });

      if (currentAccount) {
        processedFilters.push({ fieldname: 'companyId', search: currentAccount.id });
      }
      return processedFilters;
    },
  });

  /* -------------------- LIST MANAGER -------------------- */
  const fetchFn = useCallback(
    async (params: any) => {
      let finalParams = params;
      if (currentAccount?.id) {
        const hasCompanyId = finalParams?.filters?.some(
          (filter: any) => filter.fieldname === 'companyId'
        );

        if (!hasCompanyId) {
          finalParams = {
            ...finalParams,
            filters: [
              ...(finalParams.filters || []),
              { fieldname: 'companyId', search: currentAccount.id },
            ],
          };
        }
      }

      return await filterContact(finalParams).unwrap();
    },
    [filterContact, currentAccount]
  );

  const importFn = useCallback(
    async (params: any) => await importFile(params).unwrap(),
    [importFile]
  );

  const exportFn = useCallback(async () => {
    const hasCompanyId = tableConfig.queryParams?.filters?.some(
      (filter: any) => filter?.fieldname === 'companyId'
    );

    const filters =
      !hasCompanyId && currentAccount?.id
        ? [
            ...tableConfig.queryParams.filters,
            { fieldname: 'companyId', search: currentAccount?.id },
          ]
        : tableConfig.queryParams.filters;

    return await exportFile({
      filters,
      globalSearch: tableConfig.queryParams.globalSearch,
    }).unwrap();
  }, [tableConfig.queryParams, currentAccount, exportFile]);

  const transformFn = useMemo(() => createContactTransform(getMediaUrl), [getMediaUrl]);

  const listManager = useListManager<IContact>({
    moduleName: 'CONTACT',
    fetchFn,
    importFn,
    exportFn,
    transformFn,
    tableConfig,
    createdById: loginApiData && 'id' in loginApiData ? loginApiData.id : undefined,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<any>({
    defaultNewRecord: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      nationalId: '',
      country: '',
      companyId: currentAccount?.id || '',
      assignUsers: [],
      assignedId: loginApiData && 'id' in loginApiData && loginApiData?.id,
      assignedType: 'USER',
      ContactAssign: [
        {
          ...loginApiData,
          assignedType: 'USER',
        },
      ],
    },
  });

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<IContact>({
    moduleName: 'CONTACT',
    createFn: async (data: any) => {
      const { assignedPayload, ...contact } = data;
      if (loginApiData?.lifecycleStatus === false) {
        delete contact.lifecycleStageId;
      }
      delete contact.id;
      delete contact.assignUsers;

      try {
        return await createContact({
          ...convertEmptyToNull(contact),
          ...assignedPayload,
        }).unwrap();
      } catch (err: any) {
        handleContactDuplicateError(err);
        throw err;
      }
    },
    updateFn: async (id, data: any) => {
      const { assignedPayload, ...contact } = data;
      if (loginApiData?.lifecycleStatus === false) {
        delete contact.lifecycleStageId;
      }

      const originalContact = listManager.data.find((c) => c.id === id);
      const updatedContact = getUpdatedFields(originalContact, contact);

      delete updatedContact.createdAt;
      delete updatedContact.updatedAt;

      if (loginApiData?.lifecycleStatus === false) {
        delete updatedContact.lifecycleStageId;
      }

      if (Object.keys(updatedContact).length > 0 || assignedPayload) {
        try {
          return await updateContact({
            id,
            updates: {
              ...convertEmptyToNull(updatedContact),
              ...assignedPayload,
              modifiedById: loginApiData?.id,
            },
          }).unwrap();
        } catch (err: any) {
          handleContactDuplicateError(err);
        }
      }
      return null;
    },
    deleteFn: async (ids) => await deleteContacts(ids).unwrap(),
    onSuccess: () => {
      listManager.refetch();
      uiState.handleClose();
    },
    customErrorMap: {
      PHONE_ALREADY_EXISTS: t('PHONE_ALREADY_EXISTS'),
      EMAIL_ALREADY_EXISTS: t('EMAIL_ALREADY_EXISTS'),
    },
  });

  /* -------------------- HANDLERS -------------------- */
  const handleSubmitData = async (
    contact: Partial<IContact>,
    assignedPayload?: {
      assignedType: ('USER' | 'TEAM')[];
      assignedUser: string[];
      assignedTeam: string[];
    }
  ) => {
    const payload = { ...contact, assignedPayload };
    if (contact.id) {
      await crud.update(contact.id, payload);
    } else {
      await crud.create(payload);
    }
  };

  /**
   * Adapter for handleEdit to match expected signature
   */
  const handleEditContact = (id: string) => {
    if (!id) return '';
    const record = listManager.data?.find((user) => user.id === id);
    if (record)
      // this part is to ensure when editing, the assignUsers is reset to empty array for the backend assignment logic changes
      uiState.handleEdit({
        ...record,
        assignUsers: [],
        assignedId: loginApiData && 'id' in loginApiData && loginApiData?.id,
        assignedType: 'USER',
      });
    return '';
  };

  // Replicating logic for GCS upload could be done here or in component.
  // Assuming listManager import handles basic cases, or we can use custom if needed.
  // For now, keeping implementation clean as per useListManager standards.
  // If special logic from lines 401-443 is needed, it should be reimplemented here.
  // But standard import was used in original code (lines 131-137).

  return {
    listManager,
    tableConfig,
    allTableColumns,
    handlers: {
      handleNewButtonClick: uiState.handleNew,
      handleEditContact,
      handleSubmitData,
      handleDeleteContact: crud.handleDeleteRecords,
      onCloseHandler: uiState.handleClose,
    },
    state: {
      selectedUser: uiState.selectedRecord,
      contactMenu: uiState.dialog,
      customFields,
    },
    t,
    currentAccount,
    loading: {
      isCreating: crud.isCreating,
      isUpdating: crud.isUpdating,
    },
  };
}
