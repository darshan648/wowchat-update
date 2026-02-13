import { getAssigneName } from 'src/utils/commonUtils';

import { formatPhoneNumber, mergeAssignedDetails } from 'src/hook/list';

import type { IContact } from '../contacts.types';

/**
 * Create contact data transformation function
 * This returns a function that can be used with useListManager
 */
export function createContactTransform(getMediaUrl: any) {
  return async function transformContactData(item: IContact): Promise<IContact> {
    // Get profile URL
    let profileURL = '';
    if (item.ProfileURL) {
      try {
        const { data: uploadFileUrl } = await getMediaUrl({ fileName: item.ProfileURL });
        profileURL = uploadFileUrl || '';
      } catch (error) {
        console.error('Error fetching profile URL:', error);
      }
    }

    // Format phone number
    const phone = formatPhoneNumber(item.phone);

    // Map assigned user/team names
    const assignUserListName =
      item.ContactAssign?.map((company: any) =>
        getAssigneName(
          company.assignedType === 'USER' ? company.assignedUser : company.assignedTeam,
          company.assignedType
        )
      ) || [];

    // Merge assigned details
    const ContactAssign = mergeAssignedDetails(item.ContactAssign || []);

    // Helper for lifecycle stage display
    const lifecycleStage = item?.lifecycleStage
      ? item.lifecycleStage.deletedAt != null
        ? `${item.lifecycleStage.name} (disable)`
        : item.lifecycleStage.name
      : 'NA';

    const accountName = item?.company?.name || '';

    return {
      ...item,
      phone,
      ProfileURL: profileURL,
      assignUserListName,
      ContactAssign,
      lifecycleStage,
      accountName,
      customFields: item.customFields, // Keep original custom fields
      ...(item.customData || {}), // Spread custom customData at root level
    };
  };
}
