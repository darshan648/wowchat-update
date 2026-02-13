import { paths } from 'src/routes/paths';

import { View500 } from 'src/pages/error/view';

import { TableCustom } from 'src/components/table';

import { useTicketList } from '../hooks/use-ticket-list';
import { TicketAddEditForm } from './ticket-add-edit-form';

export function TicketListView({
  currentContact,
  isAccountView = false,
  isSupportReport = false,
}: {
  currentContact?: any | null;
  isAccountView?: boolean;
  isSupportReport?: boolean;
}) {
  const { listManager, tableConfig, allTableColumns, state, handlers, t } = useTicketList({
    currentContact,
    isAccountView,
    isSupportReport,
  });

  const {
    dialog,
    selectedRecord,
    fetchError,
    customFields,
    currentContact: stateCurrentContact,
    isAccountView: stateIsAccountView,
  } = state;

  const editHref = (id: string): string => paths.ticket.details(id);
  const contactDetailHref = (id: string): string => paths.contact.details(id);
  const accountDetailHref = (id: string): string => paths.account.details(id);
  const userDetailHref = (id: string): string => paths.setting.user.details(id);
  const teamsDetailHref = (id: string): string => paths.setting.teams.details(id);

  // Filter fields for sorting?
  // Original used 'allFields' (columns + custom keys) for sorting list?
  // TableCustom prop name is 'sortFldList'.
  // In hook we have 'allFields' used for tableConfig. We can expose it if needed.
  // Actually tableConfig.fields IS the list.

  if (fetchError) return <View500 />;

  return (
    <>
      <TableCustom
        columns={allTableColumns}
        data={listManager.data}
        {...tableConfig}
        actionButton={t('CREATE_TICKET')}
        handleEditContact={handlers.handleEditTicket}
        handleDeleteRecords={handlers.handleDeleteTickets}
        actionButtonHandler={handlers.handleNewButtonClick}
        editHref={editHref}
        {...(!isSupportReport && {
          contactDetailHref,
          accountDetailHref,
          teamsDetailHref,
          userDetailHref,
        })}
        moduleName="TICKET"
        isActionButton={['export']}
        isSelectRowPremission={!isSupportReport}
        sortFldList={allTableColumns.map((col) => col.id)}
        onExportContact={listManager.handleExport}
        isShowCreateBtn={!isSupportReport}
        isSelectRecordDialog={isSupportReport}
        isSupportReport={isSupportReport}
      />

      {dialog.value && (
        <TicketAddEditForm
          open={dialog.value}
          onClose={() => {
            dialog.onFalse();
            handlers.setSelectedTicket(undefined);
          }}
          selectedTicket={selectedRecord}
          setLoader={tableConfig.setLoader}
          pageLimit={tableConfig.queryParams.limit}
          queryParams={tableConfig.queryParams}
          getTicketsListFunc={handlers.getTicketsListFunc}
          currentContactId={stateCurrentContact?.id}
          isAccountView={stateIsAccountView}
          customFields={customFields}
        />
      )}
    </>
  );
}
