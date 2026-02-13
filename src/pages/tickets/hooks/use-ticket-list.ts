import type { RootState } from 'src/redux/store';

import { useMemo, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useCustomField } from 'src/pages/setting/hooks/use-custom-field';
import { useListCrud, useListManager, useListUiState, useCustomFieldColumns } from 'src/hook/list';

import { useTableConfig } from 'src/components/table';
import { getTicketColumns } from 'src/components/table/table-columns';

import { createTicketTransform } from '../utils/transform-ticket-data';
import {
  useExportTicketMutation,
  useFilterTicketMutation,
  useDeleteTicketsMutation,
} from '../slice/ticketApi';

import type { ITicket, IDefaultFilter } from '../tickets.types';

interface UseTicketListProps {
  currentContact?: any | null;
  isAccountView?: boolean;
  isSupportReport?: boolean;
}

export function useTicketList({
  currentContact,
  isAccountView = false,
  isSupportReport = false,
}: UseTicketListProps = {}) {
  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);
  const { t } = useTranslate('translation');

  /* -------------------- API MUTATIONS -------------------- */
  const [filterTicket, { error: fetchError }] = useFilterTicketMutation();
  const [deleteTickets] = useDeleteTicketsMutation();
  const [exportTicket] = useExportTicketMutation();

  /* -------------------- COLUMNS -------------------- */
  const { _fieldList: customFields } = useCustomField({ moduleName: 'ticket' });
  const baseColumns = useMemo(() => getTicketColumns(t), [t]);

  const { customFieldColumns, customFieldKeys } = useCustomFieldColumns({
    customFields,
    baseFields: [],
  });

  // Merge columns logic: Insert custom fields before Action/Date/AssignedTo columns
  const allTableColumns = useMemo(() => {
    // Columns to push to the end
    const tailColumns = ['assignUserListName', 'createdAt', 'updatedAt', 'action'];
    const mainColumns = baseColumns.filter((col) => !tailColumns.includes(col.id));
    const endColumns = baseColumns.filter((col) => tailColumns.includes(col.id));

    return [...mainColumns, ...customFieldColumns, ...endColumns];
  }, [baseColumns, customFieldColumns]);

  const queryFields = useMemo(() => {
    const exclude = ['action', 'assignUserListName'];
    return baseColumns.filter((col) => !exclude.includes(col.id)).map((col) => col.id);
  }, [baseColumns]);

  const allFields = useMemo(
    () => [...queryFields, ...customFieldKeys],
    [queryFields, customFieldKeys]
  );

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'TICKET',
    fields: allFields,
    fieldMap: {
      contactId: 'contact.firstName',
      accountName: 'contact.company.name',
    },
    defaultSort: 'createdAt',
    combineFields: [['firstName', 'lastName']],
    customTransform: (filters: any) => {
      // Handle context-specific filters
      if (currentContact) {
        const fieldname = isAccountView ? 'contact.companyId' : 'contactId';
        return [...filters, { fieldname, search: currentContact.id }];
      }
      return filters;
    },
  });

  /* -------------------- LIST MANAGER -------------------- */
  // Memoize fetchFn
  const fetchFn = useCallback(
    async (params: any) => {
      // Transform params to include combineFieldsGroups as per original
      const transformedParams = {
        ...params,
        combineFieldsGroups: [['firstName', 'lastName']],
      };

      const result = await filterTicket(transformedParams).unwrap();
      return result;
    },
    [filterTicket]
  );

  // Memoize transformFn
  const transformFn = useMemo(() => createTicketTransform(), []);

  // Custom export handling
  const exportFn = useCallback(async () => {
    const hasCompanyId = tableConfig.queryParams?.filters?.some(
      (filter: any) =>
        filter?.fieldname === 'companyId' || filter?.fieldname === 'contact.companyId'
    );

    // Determine which ID to filter by depending on the view
    const extraFilter = isAccountView
      ? { fieldname: 'contact.companyId', search: currentContact?.id }
      : { fieldname: 'contactId', search: currentContact?.id };

    // Add filter only if it's not already present and currentContact.id exists
    const filters =
      !hasCompanyId && currentContact?.id
        ? [...tableConfig.queryParams.filters, extraFilter]
        : tableConfig.queryParams.filters;

    return await exportTicket({
      filters,
      globalSearch: tableConfig.queryParams.globalSearch,
    }).unwrap();
  }, [currentContact, exportTicket, isAccountView, tableConfig.queryParams]);

  const listManager = useListManager<ITicket>({
    moduleName: 'TICKET',
    fetchFn,
    exportFn,
    transformFn,
    tableConfig,
    createdById: loginApiData && 'id' in loginApiData ? loginApiData.id : undefined,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<any>({});

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<ITicket>({
    moduleName: 'TICKET',
    // Create/Update handled by TicketFormDialog via getTicketsListFunc/refetch
    deleteFn: async (ids) => await deleteTickets(ids).unwrap(),
    onSuccess: () => {
      listManager.refetch();
      uiState.handleClose();
    },
  });

  /* -------------------- HANDLERS -------------------- */
  const handleEditTicket = (id: string) => {
    if (!id) return '';
    const record = listManager.data?.find((ticket) => ticket.id === id);
    if (record) uiState.handleEdit(record);
    return '';
  };

  const handleNewButtonClick = () => {
    const defaultAssign = [
      {
        ...loginApiData,
        assignedType: 'USER',
      },
    ];

    const defaultData = currentContact
      ? {
          contact: !isAccountView ? currentContact : '',
          contactId: !isAccountView ? currentContact?.id : '',
          priority: 'normal',
          status: 'open',
          TicketAssign: defaultAssign,
        }
      : {
          priority: 'normal',
          status: 'open',
          TicketAssign: defaultAssign,
        };

    uiState.setSelectedRecord(defaultData);
    uiState.dialog.onTrue();
  };

  // Mock getTicketsListFunc for compatibility with TicketFormDialog
  const getTicketsListFunc = useCallback(
    (params: IDefaultFilter) => {
      // Trigger refetch with listManager
      listManager.refetch();
    },
    [listManager]
  );

  return {
    listManager,
    tableConfig,
    allTableColumns,
    state: {
      selectedRecord: uiState.selectedRecord,
      dialog: uiState.dialog,
      customFields,
      fetchError,
      currentContact,
      isAccountView,
    },
    handlers: {
      handleEditTicket,
      handleNewButtonClick,
      handleDeleteTickets: crud.handleDeleteRecords,
      getTicketsListFunc, // Expose for form dialog
      setSelectedTicket: (val: any) => {
        // Direct setter expose for form dialog close if needed, but uiState.handleClose is better
        // The original exposed setSelectedTicket.
        // We can expose a wrapper or the raw setter if strictly needed, but uiState manages it.
        // If the Dialog uses 'setSelectedTicket(undefined)' to close, we should map it.
        if (val === undefined) uiState.handleClose();
        // If it sets a value, we can try to support it but usually it's for clearing.
      },
    },
    t,
  };
}
