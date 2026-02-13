import { Box } from '@mui/material';

import { paths } from 'src/routes/paths';

import { TableCustom } from 'src/components/table';

import { useLineTemplateList } from '../../hooks/use-line-template-list';
import TamplatePreview from '../../../templates/components/tamplatePreview';

export default function LineTemplateView() {
  const { listManager, tableConfig, TABLE_HEAD, templateFields, state, handlers, t } =
    useLineTemplateList();

  return (
    <Box>
      <TableCustom
        columns={TABLE_HEAD}
        data={listManager.data}
        actionButton={t('CREATE_TEMPLATE')}
        editHref={handlers.editHref}
        moduleName="linetemplate"
        actionButtonHandler={handlers.handleSyncTemplate}
        handleDeleteRecords={handlers.handleDeleteTemplate}
        handlePreview={handlers.handlePreview}
        {...tableConfig}
        sortFldList={templateFields}
        handleEditContact={handlers.handleTemplateEdit}
        loader={tableConfig.loader || listManager.isLoading}
        isSelectRowPremission
        isDisableSync={false}
        actionhref={paths.setting.lineTemplate.list}
        isShowCreateBtn
      />

      <TamplatePreview
        open={state.templatePreviewMenu.value}
        onClose={state.templatePreviewMenu.onFalse}
        selectedUser={state.selectedTemplate}
      />
    </Box>
  );
}
