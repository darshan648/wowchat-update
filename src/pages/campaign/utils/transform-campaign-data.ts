import { getAssigneName } from 'src/utils/commonUtils';

/**
 * Create campaign data transformation function
 */
export function createCampaignTransform() {
  return function transformCampaignData(item: any): any {
    return {
      ...item,
      status: item.campaignStatus,
      assignUserListName: getAssigneName(item.user, 'USER'),
      assignedId: item.userId || '',
      assignedType: 'USER',
    };
  };
}
