import { paths } from 'src/routes/paths';

import { TableCustom } from 'src/components/table';

import { useContactList } from '../hooks/use-contact-list';
import { ContactAddEditForm } from './contact-add-edit-form';

// ----------------------------------------------------------------------
export function ContactListView({ currentAccount }: { currentAccount?: any | null }) {
  const { listManager, tableConfig, allTableColumns, handlers, state, t, loading } = useContactList(
    { currentAccount }
  );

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

  const editHref = (id: string): string => paths.contact.details(id);
  const accountDetailHref = (id: string): string => paths.account.details(id);
  const userDetailHref = (id: string): string => paths.setting.user.details(id);
  const teamsDetailHref = (id: string): string => paths.setting.teams.details(id);

  return (
    <>
      <TableCustom
        columns={allTableColumns}
        data={listManager.data}
        {...tableConfig}
        actionButton={t('NEW_CONTACT')}
        editHref={editHref}
        actionButtonHandler={handlers.handleNewButtonClick}
        handleEditContact={handlers.handleEditContact}
        handleDeleteRecords={handlers.handleDeleteContact}
        moduleName="CONTACT"
        isActionButton={currentAccount ? [] : ['import', 'export']}
        onFileSelect={(file: any) => listManager.handleImport(file.file)}
        onExportContact={listManager.handleExport}
        currentModule="contact"
        advanceFilterFields={contactFields}
        accountDetailHref={accountDetailHref}
        teamsDetailHref={teamsDetailHref}
        userDetailHref={userDetailHref}
      />

      {state.contactMenu.value && (
        <ContactAddEditForm
          open={state.contactMenu.value}
          onClose={handlers.onCloseHandler}
          selectedUser={state.selectedUser}
          handleSubmitData={handlers.handleSubmitData}
          isLoader={loading.isCreating || loading.isUpdating}
          customFields={state.customFields}
        />
      )}
    </>
  );
}
