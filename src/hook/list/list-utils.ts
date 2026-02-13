/**
 * Shared utility functions for list operations
 */

// Re-export shared utilities from data-helpers
export {
  getUpdatedFields,
  convertEmptyToNull,
  convertNullToEmpty,
  formatPhoneForDisplay as formatPhoneNumber,
} from '../../utils/data-helpers';

/**
 * Get profile URL from file path using media URL mutation
 */
export async function getProfileUrl(
  filePath: string | null | undefined,
  getMediaUrl: (params: { fileName: string }) => Promise<{ data: string }>
): Promise<string> {
  if (!filePath) return '';

  try {
    const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath });
    return uploadFileUrl || '';
  } catch (error) {
    console.error('Error fetching profile URL:', error);
    return '';
  }
}

/**
 * Map custom fields array to object format
 */
export function mapCustomFields(item: any): Record<string, any> {
  if (!item?.customFields || !Array.isArray(item.customFields)) {
    return {};
  }

  return item.customFields.reduce(
    (acc: any, cf: any) => {
      acc[cf.id] = cf.values;
      return acc;
    },
    {} as Record<string, any>
  );
}

/**
 * Get assigned user/team names from assignment array
 */
export function getAssignedNames(
  assigns: any[],
  getAssigneName: (entity: any, type: string) => string
): string[] {
  if (!assigns || !Array.isArray(assigns)) return [];

  return assigns.map((assign: any) =>
    getAssigneName(
      assign.assignedType === 'USER' ? assign.assignedUser : assign.assignedTeam,
      assign.assignedType
    )
  );
}

/**
 * Group errors by error message for batch display
 */
export function groupErrorsByMessage(errors: any[]): Record<string, string[]> {
  const errorGroups: Record<string, string[]> = {};

  errors.forEach((item: any) => {
    if (!item.success) {
      // Try to find the error message in various common fields
      let errorMsg = item.error || item.message || item.msg || 'Unknown Error';

      // If error is an object (validation errors), try to convert to string
      if (typeof errorMsg === 'object') {
        const firstValue = Object.values(errorMsg)[0];
        if (typeof firstValue === 'string') {
          errorMsg = firstValue;
        } else {
          errorMsg = JSON.stringify(errorMsg);
        }
      }

      if (!errorGroups[errorMsg]) {
        errorGroups[errorMsg] = [];
      }

      // Try to get a meaningful identifier for the failed record
      const identifier =
        item.record?.name ||
        item.record?.firstName ||
        item.record?.phone ||
        item.record?.email ||
        'Unknown';

      errorGroups[errorMsg].push(identifier);
    }
  });

  return errorGroups;
}

/**
 * Merge assigned user/team details into a single object
 */
export function mergeAssignedDetails(assigns: any[]): any[] {
  if (!assigns || !Array.isArray(assigns)) return [];

  return assigns.map((assign: any) => ({
    ...(assign.assignedUser || {}),
    ...(assign.assignedTeam || {}),
    assignedType: assign.assignedType,
  }));
}
