import { TableCustom } from 'src/components/table';

import { useConversationReportList } from '../hooks/use-conversation-table';

// ----------------------------------------------------------------------

function ConversationReportListView() {
  const { listManager, tableConfig, allTableColumns, contactFields, handlers } =
    useConversationReportList();

  return (
    <TableCustom
      columns={allTableColumns}
      data={listManager.data}
      isSelectRowPremission={false}
      selectRowPremission={false}
      editHref={() => ''}
      moduleName="conversation"
      isShowCreateBtn={false}
      advanceFilterFields={contactFields}
      isActionButton={['export']}
      onExportContact={handlers.handleExportFile}
      isToolbarVisible
      isSearchInput={false}
      {...tableConfig}
    />
  );
}

export default ConversationReportListView;
