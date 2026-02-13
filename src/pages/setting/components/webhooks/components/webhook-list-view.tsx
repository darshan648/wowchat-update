import { TableCustom } from 'src/components/table';

import { WebhookForm } from './webhook-form';
import { useWebhookList } from '../hooks/use-webhook-list';

// ----------------------------------------------------------------------
export function WebhookListView() {
  const { listManager, tableConfig, TABLE_HEAD, state, handlers, t } = useWebhookList();

  return (
    <>
      <TableCustom
        columns={TABLE_HEAD}
        data={listManager.data}
        {...tableConfig}
        loader={listManager.isLoading}
        actionButton={t('ADD_WEBHOOK')}
        actionButtonHandler={handlers.handleNewButtonClick}
        editHref={() => ''}
        moduleName="WEBHOOK"
        currentModule="webhook"
        rowHeight
        handleEditContact={(id: string) => {
          const record = listManager.data.find((item: any) => item.id === id);
          if (record) {
            handlers.handleEditContact(record);
          }
          return '';
        }}
        handleDeleteRecords={handlers.handleDeleteWebhook}
        isShowCreateBtn
      />

      <WebhookForm
        open={state.contactMenu.value}
        onClose={handlers.onCloseHandler}
        selectedUser={state.selectedUser}
        handleSubmitData={handlers.handleSubmitData}
      />
    </>
  );
}
