import { paths } from 'src/routes/paths';

import { TableCustom } from 'src/components/table';

import { useAccountList } from '../hooks/use-account-list';
import { AccountAddEditForm } from './account-add-edit-form';

export function AccountListView() {
  const { listManager, tableConfig, allTableColumns, state, handlers, t } = useAccountList();

  const { selectedRecord, dialog, customFields } = state;

  const editHref = (id: string): string => paths.account.details(id);
  const userDetailHref = (id: string): string => paths.setting.user.details(id);
  const teamsDetailHref = (id: string): string => paths.setting.teams.details(id);

  return (
    <>
      <TableCustom
        columns={allTableColumns}
        data={listManager.data}
        actionButton={t('NEW_ACCOUNT')}
        editHref={editHref}
        actionButtonHandler={handlers.handleNewButtonClick}
        handleEditContact={handlers.handleEditContact}
        handleDeleteRecords={handlers.handleDeleteContact}
        {...tableConfig}
        moduleName="ACCOUNT"
        isActionButton={['import', 'export']}
        onFileSelect={(file: any) => listManager.handleImport(file.file)}
        onExportContact={listManager.handleExport}
        currentModule="account"
        teamsDetailHref={teamsDetailHref}
        userDetailHref={userDetailHref}
      />

      {dialog.value && (
        <AccountAddEditForm
          open={dialog.value}
          onClose={handlers.onCloseHandler}
          selectedUser={selectedRecord}
          handleSubmitData={handlers.handleSubmitData}
          isLoader={listManager.isImporting}
          customFields={customFields}
        />
      )}
    </>
  );
}
