import { paths } from 'src/routes/paths';

import { TableCustom } from 'src/components/table';

import RequestMailDialog from './request-mail-dialog';
import { useChannelList } from '../hooks/use-channel-list';
import LineChannelDialog from '../channels/Line/components/line-channel-dialog';

// ----------------------------------------------------------------------

export function ChannelListView() {
  const { listManager, tableConfig, TABLE_HEAD, channelFields, state, handlers, t } =
    useChannelList();

  const editHref = (id: string): string => paths.channel.edit(id);
  const userDetailHref = (id: string): string => paths.setting.user.details(id);
  const teamsDetailHref = (id: string): string => paths.setting.teams.details(id);

  return (
    <>
      <TableCustom
        columns={TABLE_HEAD}
        data={listManager.data}
        actionButton={t('NEW_CHANNEL')}
        editHref={editHref}
        {...tableConfig}
        loader={listManager.isLoading}
        handleEditContact={handlers.handleEditChannel}
        handleDeleteRecords={handlers.handleDeleteChannels}
        // handleCustomiseDID={handlers.handleCustomiseDID}
        // handleIVRConnection={handlers.handleIVRConnection}
        moduleName="CHANNEL"
        isToolbarVisible={false}
        sortFldList={channelFields}
        actionhref={paths.channel.step}
        teamsDetailHref={teamsDetailHref}
        userDetailHref={userDetailHref}
        handleAddFriend={handlers.handleAddFriend}
      />

      <RequestMailDialog
        title={
          state.selectedVoiceChannel?.requestType === 'IVR'
            ? t('REQUEST_IVR_CONFIGRATION')
            : t('REQUEST_DID_CUSTOMIZATION')
        }
        open={state.mailRequestMenu.value}
        onClose={() => state.mailRequestMenu.onFalse()}
        selectedVoiceChannel={state.selectedVoiceChannel}
        handleSubmitData={handlers.handleSubmitMailRquest}
      />

      <LineChannelDialog
        open={state.lineChannelDialog.value}
        onClose={() => state.lineChannelDialog.onFalse()}
        selectedLineChannel={state.selectedLineChannel}
      />
    </>
  );
}
