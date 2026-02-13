import type { IConversation } from 'src/types/user';
import type { TableHeadCellProps } from 'src/components/table';

import { useState, useEffect, useCallback } from 'react';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { getAssigneName } from 'src/utils/commonUtils';

import { useTranslate } from 'src/locales';
import { View500 } from 'src/pages/error/view';
import { useCallContext } from 'src/pages/chat/channel/call/hooks/use-call-context';
import {
  useGetMediaUrlMutation,
  useFilterConversationMutation,
} from 'src/pages/chat/slice/chatApi';
import {
  applyTemplateVariables,
  extractParametersFromSendStructure,
} from 'src/pages/chat/utils/file-upload-gsc';

import { TableCustom, useTableConfig } from 'src/components/table';

// Define local types since we're converting from tickets to conversations

// ===============================================================================================================
type MessageContext = {
  t: (key: string) => string;
  data: any; // full thread object containing lastMessage, lastEmail, etc.
};

const getDisplayTextAndStatus = ({
  data,
  t,
}: MessageContext): { displayText: string; status: boolean } => {
  let displayText = '';
  let status = false;

  if (data.lastMessage) {
    const message = data.lastMessage;
    // ✅ Universal content access
    const messageContent = message.text || message.content || '';

    if (message?.contentType === 'template') {
      const parsedSend = JSON.parse(message?.sendStructure || '{}');
      const parsedTemplate = JSON.parse(message?.templateStructure || '{}');
      const parameters = extractParametersFromSendStructure(parsedSend);
      const appliedTemplates = applyTemplateVariables(parameters, parsedTemplate);
      displayText =
        appliedTemplates?.components?.[0]?.text ||
        (appliedTemplates?.components?.[0]?.format && 'Sent a Media') ||
        '';
    } else if (message.contentType === 'button') {
      displayText = messageContent;
    } else {
      displayText =
        message?.contentType !== 'text'
          ? message.messageType === 'INBOUND'
            ? t('RECEIVE_A_MEDIA')
            : t('SENT_A_MEDIA')
          : messageContent;
    }

    status = message?.status?.toLowerCase() !== 'read';
  } else if (data.lastEmail) {
    const email = data.lastEmail;
    displayText = email?.subject || '(no subject)';
    status = email?.emailType === 'INBOUND';
  } else if (data.lastLiveChatMessage) {
    const msgData = data.lastLiveChatMessage;

    displayText =
      msgData?.contentType !== 'text'
        ? msgData?.messageType === 'INBOUND'
          ? t('RECEIVE_A_MEDIA')
          : t('SENT_A_MEDIA')
        : msgData?.text || '';

    status = msgData?.messageType === 'INBOUND';
  }

  return { displayText, status };
};

// ===============================================================================================================

export function ConversationListView({
  currentContact,
  isAccountView = false,
  isSupportReport = false,
}: {
  currentContact?: any | null;
  isAccountView?: boolean;
  isSupportReport?: boolean;
}) {
  const [filterConversation, { error }] = useFilterConversationMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const { t } = useTranslate('translation');

  const getQueryFields = (flds: TableHeadCellProps[], removeFldList: string[]) => {
    if (flds && flds.length > 0) {
      const queryFields = flds.filter((fld) => !removeFldList.includes(fld.id));
      const queryStrList = queryFields.map((fld) => fld.id);
      return queryStrList || [];
    }
    return [];
  };

  const TABLE_HEAD: TableHeadCellProps[] = [
    // { id: 'channelType', label: t('CHANNEL_TYPE'), width: 150, filterable: false },
    { id: 'channelProfile', label: '', width: 50, filterable: false },
    { id: 'channelName', label: t('CHANNEL_NAME'), width: 500, filterable: false, isDisable: true },
    { id: 'lastmessage', label: t('LAST_MESSAGE'), width: 200, filterable: false },
    { id: 'status', label: t('STATUS'), width: 180, filterable: true },
    { id: 'createdAt', label: t('CREATED_DATE'), width: 180, filterable: true },
    // { id: 'updatedAt', label: t('UPDATED_DATE'), width: 180, filterable: true },
    { id: 'lastActivity', label: t('LAST_ACTIVITY'), width: 240, filterable: true },
    { id: 'redirect', label: t('ACTIONS'), width: 130 },
  ];

  const sortFieldList = ['status', 'createdAt', 'lastActivity'];

  const [conversationList, setConversationList] = useState<IConversation[]>([]);

  const queryFlds = getQueryFields(TABLE_HEAD, ['action']);

  const tableConfig = useTableConfig({
    moduleName: 'inbox', // Module name used in TableCustom props
    fields: queryFlds,
    fieldMap: {
      contactId: 'contact.firstName',
      accountName: 'contact.company.name',
      channelType: 'channel.channelType',
      channelName: 'channel.channelName',
    },
    combineFields: [['contact.firstName', 'contact.lastName']],
    defaultSort: 'lastActivity',
  });

  // Profile URL caching for optimization
  const profileUrlCache = new Map<string, string>();
  const profileUrlPromises = new Map<string, Promise<string>>();

  const getFullName = (record: any) => {
    if (record) return `${record?.firstName ?? ''} ${record?.lastName ?? ''}`;
    return '';
  };

  // Enhanced profile URL enrichment function
  const enrichConversationWithProfile = async (item: any) => {
    const userId = String(item.contact?.id || item.id);
    let updateProfileUrl = '';

    if (profileUrlCache.has(userId)) {
      updateProfileUrl = profileUrlCache.get(userId)!;
    } else {
      let profileUrlPromise = profileUrlPromises.get(userId);

      if (!profileUrlPromise) {
        profileUrlPromise = (async () => {
          const rawProfile = item.contact?.ProfileURL;
          if (!rawProfile) return '';

          try {
            if (rawProfile.startsWith('http')) {
              return rawProfile;
            }
            const { data: fileUrl } = await getMediaUrl({ fileName: rawProfile });
            return fileUrl;
          } catch {
            return rawProfile;
          }
        })();

        profileUrlPromises.set(userId, profileUrlPromise);
      }

      updateProfileUrl = await profileUrlPromise;
      profileUrlCache.set(userId, updateProfileUrl);
    }

    return {
      ...item,
      contact: {
        ...item.contact,
        ProfileURL: updateProfileUrl,
      },
      channelType: item.channel.channelType || '',
      channelName: item.channel.channelName || '',
    };
  };

  const setResponseFunc = async (res: any) => {
    tableConfig.setTotalCount(res.total);

    const conversationsWithProfiles = await Promise.all(
      res.list.map(async (item: any) => {
        const enrichedItem = await enrichConversationWithProfile(item);

        const { displayText } = getDisplayTextAndStatus({
          data: enrichedItem,
          t,
        });

        return {
          ...enrichedItem,
          contactId: getFullName(enrichedItem.contact),
          lastmessage: displayText,
          accountName: enrichedItem?.contact?.company?.name || '',
          assignUserListName: getAssigneName(
            enrichedItem.assignedType === 'USER'
              ? enrichedItem.assignedUser
              : enrichedItem.assignedTeam,
            enrichedItem.assignedType
          ),
        };
      })
    );

    setConversationList(conversationsWithProfiles);
  };

  const getConversationsListFunc = useCallback(
    async (params: any) => {
      filterConversation(params)
        .unwrap()
        .then((res) => {
          setResponseFunc(res);
          tableConfig.setLoader(false);
        })
        .catch(() => {
          tableConfig.setLoader(false);
        });
    },
    [filterConversation, getMediaUrl]
  );

  // ============================================================
  const router = useRouter();
  const { handleNotification } = useCallContext();
  const handleOpenConversation = async (row: any) => {
    router.replace(paths.chat.root);
    handleNotification(row?.id);
  };
  // ============================================================

  useEffect(() => {
    if (currentContact) {
      const updatedQueryParams = {
        ...tableConfig.queryParams,
        filters: [
          ...tableConfig.queryParams.filters,
          ...(isAccountView
            ? [{ fieldname: 'contact.companyId', search: currentContact?.id }]
            : [{ fieldname: 'contactId', search: currentContact?.id }]),
        ],
      };
      getConversationsListFunc({ ...updatedQueryParams, limit: tableConfig.pageLimit });
    } else {
      getConversationsListFunc({ ...tableConfig.queryParams, limit: tableConfig.pageLimit });
    }
  }, [tableConfig.queryParams, currentContact]);

  if (error) return <View500 />;

  return (
    <TableCustom
      columns={TABLE_HEAD}
      data={conversationList}
      selectRowPremission={false}
      isSelectRowPremission={false}
      editHref={() => ''}
      moduleName="inbox"
      isShowCreateBtn={false}
      {...tableConfig}
      sortFldList={sortFieldList}
      isToolbarVisible
      isSearchInput={false}
      handleOpenConversation={handleOpenConversation}
    />
  );
}
