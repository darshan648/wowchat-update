import { paths } from 'src/routes/paths';

import { TableCustom } from 'src/components/table';

import { useDidList } from '../hooks/use-did-list';
import { DidAddEditForm } from './did-add-edit-form';

export default function DidManageListView() {
  const { listManager, tableConfig, TABLE_HEAD, state, handlers, t } = useDidList();

  const { dialog, selectedRecord } = state;

  const editHref = (id: string): string => paths.contact.details(id);

  const renderInviteUserDialog = () => (
    <DidAddEditForm
      open={dialog.value}
      onClose={handlers.onCloseHandler}
      selectedUser={selectedRecord}
      getDidListFunc={listManager.refetch}
      title={selectedRecord ? t('EDIT_DID') : t('ADD_DID')}
    />
  );

  return (
    <>
      <TableCustom
        columns={TABLE_HEAD}
        data={listManager.data}
        actionButton={t('ADD_DID')}
        actionButtonHandler={handlers.handleNewButtonClick}
        editHref={editHref}
        {...tableConfig}
        loader={listManager.isLoading}
        isSelectRowPremission={false}
        isToolbarVisible={false}
        handleEditContact={(id: string) => {
          const record = listManager.data.find((item: any) => item.id === id);
          if (record) {
            handlers.handleEditContact(record);
          }
          return '';
        }}
        moduleName="DID"
      />
      {renderInviteUserDialog()}
    </>
  );
}
