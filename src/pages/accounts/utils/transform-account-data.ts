import { getAssigneName } from 'src/utils/commonUtils';

import { formatPhoneNumber, mergeAssignedDetails } from 'src/hook/list';

import type { IAccount } from '../accounts.types';

/**
 * Create account data transformation function
 * This returns a function that can be used with useListManager
 */
export function createAccountTransform(getMediaUrl: any) {
  return async function transformAccountData(item: IAccount): Promise<IAccount> {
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
      item.CompanyAssign?.map((company: any) =>
        getAssigneName(
          company.assignedType === 'USER' ? company.assignedUser : company.assignedTeam,
          company.assignedType
        )
      ) || [];

    // Merge assigned details
    const CompanyAssign = mergeAssignedDetails(item.CompanyAssign || []);

    return {
      ...item,
      phone,
      ProfileURL: profileURL,
      assignUserListName,
      CompanyAssign,
      customFields: item.customFields, // Keep original array
      ...(item.customData || {}),
    };
  };
}
