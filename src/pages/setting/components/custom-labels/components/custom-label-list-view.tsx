import { paths } from 'src/routes/paths';

import { TableCustom } from 'src/components/table';

import { useCustomLabelList } from '../hooks/use-custom-label-list';
import { CustomLabelAddEditForm } from './custom-label-add-edit-form';

// ----------------------------------------------------------------------

export function CustomLabelListView() {
  const { listManager, tableConfig, TABLE_HEAD, state, handlers, t } = useCustomLabelList();

  const editHref = (id: string): string => paths.contact.details(id);

  if (state.fetchError) return <div>Error...</div>;

  return (
    <>
      <TableCustom
        columns={TABLE_HEAD}
        data={listManager.data}
        actionButton={`${t('CREATE')} ${t('CUSTOM_LABEL')}`}
        actionButtonHandler={handlers.handleNewButtonClick}
        handleEditContact={handlers.handleEditLabel}
        handleDeleteRecords={handlers.handleDeleteLabel}
        editHref={editHref}
        isToolbarVisible={false}
        isCheckboxVisible={false}
        moduleName="LABELS"
        {...tableConfig} // Pass tableConfig last to ensure props
      />
      <CustomLabelAddEditForm
        open={state.createCustomLabelDialog.value}
        onClose={state.createCustomLabelDialog.onFalse}
        title={`${t('CREATE')} ${t('CUSTOM_LABEL')}`}
        handleSubmitData={handlers.handleSubmitData}
        selectedUser={state.selectedUser}
      />
    </>
  );
}
