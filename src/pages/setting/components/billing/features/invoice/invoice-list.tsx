import { Stack, Button, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';

import { AuthLoader } from 'src/pages/auth/shared';

import { TableCustom } from 'src/components/table';
import { ConfirmDialog } from 'src/components/custom-dialog';

import CardDetailsDialog from '../../shared/dialogs/payment';
import { useInvoiceList } from '../../hooks/use-invoice-list';

// ----------------------------------------------------------------------

export default function InvoiceListView({
  isTenant = false,
  currentTenant,
}: {
  isTenant?: boolean;
  currentTenant?: any;
}) {
  const {
    listManager,
    tableConfig,
    allTableColumns,
    markAsPaidMenu,
    cardDialog,
    isMarking,
    selectedInvoice,
    handlers,
    t,
  } = useInvoiceList({ isTenant });

  const editHref = (id: string): string =>
    isTenant
      ? paths.tenant.invoice(currentTenant?.id || '', id)
      : paths.setting.billing.details(id);

  const tenantInvoiceDetailsHref = (tenantId: string, invoiceId: string) =>
    paths.tenant.invoice(tenantId, invoiceId);

  const handleNext = () => {
    // Navigation logic would need to be implemented differently
    // since useTableConfig doesn't provide page management
    console.log('Next page requested');
  };

  const handlePrevious = () => {
    // Navigation logic would need to be implemented differently
    // since useTableConfig doesn't provide page management
    console.log('Previous page requested');
  };

  return (
    <>
      <TableCustom
        columns={allTableColumns}
        data={listManager.data}
        editHref={editHref}
        moduleName="billing"
        isSelectRowPremission={false}
        selectRowPremission={false}
        displayPagination={false}
        rowHeight
        isShowCreateBtn={false}
        isTenantInvoice={isTenant}
        tenantInvoiceDetailsHref={tenantInvoiceDetailsHref}
        handleMarkAsRead={handlers.handleOpenConfirm}
        currentTenantId={currentTenant?.id}
        handlePayNowButton={handlers.handlePayNowButton}
        {...tableConfig}
      />

      <Stack direction="row" spacing={2} justifyContent="center" mt={3}>
        <Button variant="outlined" disabled={listManager.isLoading} onClick={handlePrevious}>
          {t('PREVIOUS')}
        </Button>
        <Button
          variant="outlined"
          disabled={listManager.data.length === 0 || listManager.isLoading}
          onClick={handleNext}
        >
          {t('NEXT')}
        </Button>
      </Stack>

      <CardDetailsDialog
        open={cardDialog.value}
        onClose={cardDialog.onFalse}
        onSuccess={handlers.onPaymentSuccess}
        estimateItem={selectedInvoice || null}
        selectedPlan={null}
        isSuperAdmin={isTenant}
        cardDetailsKey="invoice"
        currency="SAR"
      />

      <ConfirmDialog
        open={markAsPaidMenu.value}
        onClose={handlers.onCloseHandler}
        title={t('CONFIRMATION')}
        content={
          <>
            {isMarking && <AuthLoader />}
            <Typography variant="body1" sx={{ mb: 1 }}>
              {t('ARE_YOU_SURE_MARK_AS_PAID')}
            </Typography>
            {listManager.selectedItem?.id && (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t('BILL_ID')}: <strong>{listManager.selectedItem.id}</strong>
              </Typography>
            )}
          </>
        }
        action={
          <Button
            variant="contained"
            color="success"
            onClick={handlers.handleConfirmMarkAsPaid}
            disabled={isMarking}
          >
            {t('CONFIRM')}
          </Button>
        }
      />
    </>
  );
}
