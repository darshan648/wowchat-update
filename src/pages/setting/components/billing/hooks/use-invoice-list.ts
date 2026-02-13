import { toast } from 'sonner';
import { useMemo, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useAppDispatch, useAppSelector } from 'src/hook/hooks';
import { useListManager } from 'src/hook/list/use-list-manager';

import { useTableConfig } from 'src/components/table';
import { getInvoiceColumns } from 'src/components/table/table-columns';

import { usePaymentHandlers } from './use-payment-handlers';
import { useBillingErrorHandler } from './use-billing-error-handler';
import { setSelectedInvoice, setDialogVisibility } from '../slice/billingSlice';
import { useInvoiceListMutation, useMarkInvoiceAsPaidMutation } from '../slice/billingApi';

// ----------------------------------------------------------------------

export function useInvoiceList({ isTenant = false }: { isTenant?: boolean } = {}) {
  const { t } = useTranslate('translation');
  const dispatch = useAppDispatch();
  const { handleError } = useBillingErrorHandler();

  /* -------------------- REDUX STATE -------------------- */
  const { selectedInvoice, dialogs } = useAppSelector((state) => state.billing);

  /* -------------------- UI ADAPTERS -------------------- */
  const markAsPaidMenu = {
    value: dialogs.confirmation,
    onTrue: () => dispatch(setDialogVisibility({ key: 'confirmation', value: true })),
    onFalse: () => dispatch(setDialogVisibility({ key: 'confirmation', value: false })),
  };

  const cardDialog = {
    value: dialogs.payment,
    onTrue: () => dispatch(setDialogVisibility({ key: 'payment', value: true })),
    onFalse: () => dispatch(setDialogVisibility({ key: 'payment', value: false })),
  };

  /* -------------------- API MUTATIONS -------------------- */
  const [getInvoiceList] = useInvoiceListMutation();
  const [markInvoiceAsPaid, { isLoading: isMarking }] = useMarkInvoiceAsPaidMutation();

  /* -------------------- COLUMNS -------------------- */
  const allTableColumns = useMemo(() => getInvoiceColumns(t), [t]);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'billing',
    fields: ['id', 'total', 'amount_due', 'date', 'due_date', 'status', 'currency_code'],
    defaultSort: 'createdAt',
  });

  /* -------------------- LIST MANAGER -------------------- */
  const fetchFn = useCallback(
    async (params: any) => {
      const page = params.page || 1;
      const limit = params.limit || 5;
      const offset = (page - 1) * limit;

      const response = await getInvoiceList({
        limit,
        offset,
      }).unwrap();

      return {
        list: response?.data?.invoice || [],
        total: 0,
        nextOffset: response?.data?.next_offset,
      };
    },
    [getInvoiceList]
  );

  const listManager = useListManager({
    moduleName: 'billing',
    fetchFn,
    tableConfig,
  });

  /* -------------------- PAYMENT HANDLERS -------------------- */
  const { handlePaymentSuccess } = usePaymentHandlers({
    refetchOnSuccess: listManager.refetch,
    onSuccessCallback: () => {
      dispatch(setSelectedInvoice(null));
    },
  });

  /* -------------------- HANDLERS -------------------- */
  const handleOpenConfirm = (id: string) => {
    listManager.setSelectedItem({ id } as any);
    markAsPaidMenu.onTrue();
  };

  const onCloseHandler = () => {
    if (!isMarking) {
      listManager.setSelectedItem(undefined);
      markAsPaidMenu.onFalse();
    }
  };

  const handleConfirmMarkAsPaid = async () => {
    if (!listManager.selectedItem?.id) return;

    try {
      const response: any = await markInvoiceAsPaid({ id: listManager.selectedItem.id }).unwrap();
      if (response.success) {
        toast.success(t('INVOICE_MARKED_AS_PAID'));
        listManager.refetch();
      } else {
        toast.error(t('INVOICE_MARK_FAILED'));
      }
    } catch (error) {
      handleError(error, 'Marking invoice as paid');
    } finally {
      onCloseHandler();
    }
  };

  const handlePayNowButton = (row: any) => {
    dispatch(setSelectedInvoice(row));
    cardDialog.onTrue();
  };

  return {
    listManager,
    tableConfig,
    allTableColumns,
    markAsPaidMenu,
    cardDialog,
    isMarking,
    selectedInvoice,
    handlers: {
      handleOpenConfirm,
      onCloseHandler,
      handleConfirmMarkAsPaid,
      handlePayNowButton,
      onPaymentSuccess: handlePaymentSuccess,
    },
    t,
  };
}
