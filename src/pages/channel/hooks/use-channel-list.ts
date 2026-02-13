import type { RootState } from 'src/redux/store';

import { useBoolean } from 'minimal-shared/hooks';
import { useMemo, useState, useCallback } from 'react';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useListCrud, useListManager } from 'src/hook/list';

import { toast } from 'src/components/snackbar';
import { useTableConfig } from 'src/components/table';
import { getChannelColumns } from 'src/components/table/table-columns';

import { createChannelTransform } from '../utils/transform-channel-data';
import {
  useFilterChannelMutation,
  useDeleteChannelsMutation,
  useSendIVRRequestMutation,
  useSendDIDRequestMutation,
  useSyncMiscrosoftTeamsContactMutation,
} from '../slice/channelApi';

export function useChannelList() {
  const { t } = useTranslate('translation');
  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);
  const router = useRouter();

  /* -------------------- API -------------------- */
  const [filterChannel, { error: fetchError }] = useFilterChannelMutation();
  const [deleteChannels] = useDeleteChannelsMutation();
  const [sendIVR] = useSendIVRRequestMutation();
  const [sendDID] = useSendDIDRequestMutation();
  const [syncMiscrosoftTeamsContact] = useSyncMiscrosoftTeamsContactMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => getChannelColumns(t), [t]);

  const channelFields = useMemo(() => ['channelName', 'createdAt', 'updatedAt'], []);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'CHANNEL',
    fields: channelFields,
    defaultSort: 'createdAt',
  });

  /* -------------------- LIST MANAGER -------------------- */
  const wrappedFetch = useCallback(
    async (params: any) =>
      // Logic for fetch wrapper if needed, basically just unwrap
      await filterChannel(params).unwrap(),
    [filterChannel]
  );

  const transformFn = useMemo(() => createChannelTransform(), []);

  const listManager = useListManager<any>({
    moduleName: 'CHANNEL',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<any>({
    deleteFn: async (ids) => {
      const results = await Promise.all(ids.map(id => deleteChannels(id).unwrap()));
      return results;
    },
    moduleName: 'CHANNEL',
    onSuccess: () => listManager.refetch(),
    customErrorMap: {
      default: t('CHANNEL_DELETION_FAILED'),
    },
  });

  /* -------------------- STATE -------------------- */
  const mailRequestMenu = useBoolean();
  const lineChannelDialog = useBoolean();

  const [selectedVoiceChannel, setSelectedVoiceChannel] = useState<any>({});
  const [selectedLineChannel, setSelectedLineChannel] = useState<any>(null);

  /* -------------------- HANDLERS -------------------- */

  const handleEditChannel = (id: string) => {
    const href = paths.channel.edit(id);
    router.push(href);
    return '';
  };

  // IVR & DID
  const handleIVRConnection = async (id: string) => {
    mailRequestMenu.onTrue();
    const channel = listManager.data?.find((item) => item.id === id);

    if (!channel) {
      console.error('Channel not found');
      return;
    }

    setSelectedVoiceChannel({ ...channel, requestType: 'IVR' });
  };

  const handleCustomiseDID = async (id: string) => {
    mailRequestMenu.onTrue();
    const channel = listManager.data?.find((item) => item.id === id);

    if (!channel) {
      console.error('Channel not found');
      return;
    }

    setSelectedVoiceChannel({ ...channel, requestType: 'DID' });
  };

  const handleSubmitMailRquest = async (data: any) => {
    mailRequestMenu.onFalse();

    const { id, requestType, phone, description, fileName } = data;

    let payload;
    let sendFunction;
    let successMessage;
    let errorMessage;

    const details = {
      phone,
      description,
      user_id: loginApiData && 'id' in loginApiData ? (loginApiData as any)?.id : '',
      fileName,
    };

    if (requestType === 'DID') {
      payload = {
        channel_id: id,
        subject: 'Request for Customize DID Number',
        content: 'A Customer has Request an DID number Below are details:',
      };
      sendFunction = sendDID;
      successMessage = t('DID_REQUEST_MAIL_SENT_SUCCESSFULLY');
      errorMessage = t('DID_REQUEST_MAIL_SEND_FAILED');
    } else if (requestType === 'IVR') {
      payload = {
        channel_id: id,
        subject: 'Request for IVR Configuration',
        content: 'A Customer has Request an IVR Configuration Below are details:',
      };
      sendFunction = sendIVR;
      successMessage = t('IVR_REQUEST_MAIL_SENT_SUCCESSFULLY');
      errorMessage = t('IVR_REQUEST_MAIL_FAILED');
    } else {
      toast.error('Invalid request type');
      return;
    }

    try {
      await sendFunction({ ...payload, ...details }); // invoke the mutation trigger
      toast.success(successMessage);
    } catch (error) {
      console.error(`Failed to send ${requestType} request:`, error);
      toast.error(errorMessage);
    }
  };

  // Friend Add & Sync
  const handleAddFriend = async (row: any) => {
    if (!row || !row.channelType || !row.id) return;

    try {
      if (row.channelType === 'MICROSOFTTEAMS') {
        toast.info(t('MICROSOFT_TEAMS_SYNC_START') || 'Syncing Microsoft Teams contact...');

        const res: any = await syncMiscrosoftTeamsContact({ id: row.id }).unwrap(); // unwrapped call

        if (res?.data?.success) {
          toast.success(
            res?.message ||
              t('MICROSOFT_TEAMS_SYNC_SUCCESS') ||
              'Microsoft Teams contact synced successfully'
          );
        } else {
          toast.error(
            res?.message ||
              t('MICROSOFT_TEAMS_SYNC_FAILED') ||
              'Failed to sync Microsoft Teams contact'
          );
        }
      } else if (row.channelType === 'LINE') {
        setSelectedLineChannel(row);
        lineChannelDialog.onTrue();
      } else {
        // other channel types logic if any
        // Original code console.warn/toast for unsupported
        console.warn('Unsupported channel type:', row.channelType);
        toast.warning(t('UNSUPPORTED_CHANNEL') || 'Unsupported channel type');
      }
    } catch (error: any) {
      console.error('Failed to process channel:', error);
      toast.error(
        error?.message || t('SOMETHING_WENT_WRONG') || 'Something went wrong. Please try again.'
      );
    }
  };

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    channelFields,
    state: {
      mailRequestMenu,
      lineChannelDialog,
      selectedVoiceChannel,
      selectedLineChannel,
      fetchError,
    },
    handlers: {
      handleEditChannel,
      handleDeleteChannels: crud.handleDeleteRecords,
      handleIVRConnection,
      handleCustomiseDID,
      handleSubmitMailRquest,
      handleAddFriend,
    },
    t,
  };
}
