import { getAssigneName } from 'src/utils/commonUtils';

export function createChannelTransform() {
  return function transformChannelData(list: any) {
    let channelConfig = '';
    switch (list.channelType) {
      case 'VOICE':
        channelConfig = list?.config?.credentials?.didNum ?? '';
        break;
      case 'WHATSAPP':
        channelConfig = list?.config?.credentials?.phoneNumber ?? '';
        break;
      case 'EMAIL':
        channelConfig = list?.config?.credentials?.email ?? '';
        break;
      case 'LIVE_CHAT':
        channelConfig = list?.config?.credentials?.domainUrl ?? '';
        break;
      case 'MESSENGER':
        channelConfig = `${list?.config?.credentials?.pageId ?? ''} (${list?.config?.credentials?.pageName ?? ''})`;
        break;
      case 'INSTAGRAM':
        channelConfig = `${list?.config?.credentials?.accountName ?? ''}`;
        break;
      case 'SMS':
        channelConfig = `${list?.config?.settings?.phoneNumber ?? ''}`;
        break;
      case 'LINE': {
        const lineConfig = list?.config?.settings?.botInfo;
        const lineId = list?.config?.credentials?.lineChannelId ?? '';
        channelConfig = `${lineConfig?.displayName ?? ''} (${lineId ?? ''})`;
        break;
      }
      case 'TELEGRAM':
        channelConfig = `${list?.config?.credentials?.botName ?? ''} (${list?.config?.credentials?.botUserName ?? ''})`;
        break;
      case 'MICROSOFTTEAMS':
        channelConfig = `${list?.config?.credentials?.appName ?? ''}`;
        break;
      default:
        channelConfig = '';
        break;
    }

    const assignUserListName = list?.ChannelAssign?.map((company: any) =>
      getAssigneName(
        company.assignedType === 'USER' ? company.assignedUser : company.assignedTeam,
        company.assignedType
      )
    );

    const channelassign = list?.ChannelAssign?.map((company: any) => ({
      ...(company.assignedUser || {}),
      ...(company.assignedTeam || {}),
      assignedType: company.assignedType,
    }));

    return {
      ...list,
      channelConfig,
      assignUserListName,
      channelassign,
    };
  };
}
