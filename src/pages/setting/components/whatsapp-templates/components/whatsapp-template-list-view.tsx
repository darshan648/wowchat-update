import { Box } from '@mui/material';

import { paths } from 'src/routes/paths';

import { TableCustom } from 'src/components/table';

import TamplatePreview from '../../templates/components/tamplatePreview';
import { useWhatsappTemplateList } from '../hooks/use-whatsapp-template-list';
import SyncTamplateForm from '../../line-templates/components/list/sync-template-form';

interface Props {
  channelType?: string;
}

export default function WhatsappTamplateListView({ channelType = 'WHATSAPP' }: Props) {
  const { listManager, tableConfig, TABLE_HEAD, templateFields, state, handlers, t } =
    useWhatsappTemplateList({ channelType });

  const { dialog, selectedRecord, SyncTamplateMenu, isSyncing } = state;

  const editHref = (id: string): string => paths.account.details(id);

  return (
    <Box>
      <TableCustom
        columns={TABLE_HEAD}
        data={listManager.data}
        actionButton={t('SYNC_TAMPLATES')}
        actionButtonHandler={handlers.handleSyncTamplate}
        secondaryActionButton={t('CREATE_TEMPLATE')}
        secondaryActionButtonHandler={handlers.handleCreateTemplate}
        editHref={editHref}
        moduleName="template"
        handlePreview={handlers.handlePreview}
        {...tableConfig}
        loader={tableConfig.loader || listManager.isLoading}
        sortFldList={templateFields}
        isSelectRowPremission={false}
        isDisableSync={isSyncing}
        isShowCreateBtn
        selectRowPremission={false}
      />

      <TamplatePreview open={dialog.value} onClose={dialog.onFalse} selectedUser={selectedRecord} />

      <SyncTamplateForm
        open={SyncTamplateMenu.value}
        onClose={SyncTamplateMenu.onFalse}
        handleSubmitData={handlers.handleSubmitData}
      />
    </Box>
  );
}
