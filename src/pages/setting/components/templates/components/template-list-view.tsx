import { paths } from 'src/routes/paths';

import { TableCustom } from 'src/components/table';

import { useTemplateList } from '../hooks/use-template-list';
import { CreateTemplateDialog } from './create-template-dialog';

// ----------------------------------------------------------------------

export function TemplateListView() {
  const {
    tableConfig,
    allTableColumns,
    data,
    selectedTemplate,
    createTemplateDialog,
    handlers,
    t,
  } = useTemplateList();

  const editHref = (id: string): string => paths.contact.details(id);

  return (
    <>
      <TableCustom
        columns={allTableColumns}
        data={data}
        {...tableConfig}
        actionButton={`${t('CREATE')} ${t('TEMPLATE')}`}
        actionButtonHandler={handlers.handleNewButtonClick}
        handleEditContact={handlers.handleEditContact}
        editHref={editHref}
        isToolbarVisible={false}
        isCheckboxVisible={false}
        rowHeight
      />

      <CreateTemplateDialog
        open={createTemplateDialog.value}
        onClose={createTemplateDialog.onFalse}
        selectedTemplate={selectedTemplate}
        title={`${t('CREATE')} ${t('TEMPLATE')}`}
      />
    </>
  );
}
