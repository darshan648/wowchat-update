import type React from 'react';

import { getAssigneName } from 'src/utils/commonUtils';

/**
 * Fetches and caches profile URL for a conversation item
 * @param item - The conversation item containing contact information
 * @param profileUrlCacheRef - Cache ref for storing resolved profile URLs
 * @param profileUrlPromisesRef - Cache ref for storing in-flight profile URL promises
 * @param getMediaUrl - Function to fetch media URL from server
 * @returns The resolved profile URL
 */
export async function fetchProfileUrl(
  item: any,
  profileUrlCacheRef: React.MutableRefObject<Map<string, string>>,
  profileUrlPromisesRef: React.MutableRefObject<Map<string, Promise<string>>>,
  getMediaUrl: any
): Promise<string> {
  const userId = String(item.contact?.id || item.id);
  let updateProfileUrl = '';

  if (profileUrlCacheRef.current.has(userId)) {
    updateProfileUrl = profileUrlCacheRef.current.get(userId)!;
  } else {
    let profileUrlPromise = profileUrlPromisesRef.current.get(userId);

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

      profileUrlPromisesRef.current.set(userId, profileUrlPromise);
    }

    updateProfileUrl = await profileUrlPromise;
    profileUrlCacheRef.current.set(userId, updateProfileUrl);
  }

  return updateProfileUrl;
}

/**
 * Transforms ConversationAssign array into assignUserListName and conversationassign
 * @param conversationAssign - Array of conversation assignments from API
 * @param fallbackAssignUserListName - Fallback value for assignUserListName if transformation fails
 * @param fallbackConversationAssign - Fallback value for conversationassign if transformation fails
 * @returns Object containing transformed assignUserListName and conversationassign arrays
 */
export function transformConversationAssign(
  conversationAssign: any[] | undefined,
  fallbackAssignUserListName: any[] = [],
  fallbackConversationAssign: any[] = []
): {
  assignUserListName: any[];
  conversationassign: any[];
} {
  if (!conversationAssign || !Array.isArray(conversationAssign)) {
    return {
      assignUserListName: fallbackAssignUserListName,
      conversationassign: fallbackConversationAssign,
    };
  }

  return {
    assignUserListName: conversationAssign.map((company: any) => {
      const assignee =
        company.assignedType === 'USER' ? company.assignedUser : company.assignedTeam;
      return getAssigneName(assignee, company.assignedType);
    }),
    conversationassign: conversationAssign.map((company: any) => ({
      ...(company.assignedUser || {}),
      ...(company.assignedTeam || {}),
      assignedType: company.assignedType,
    })),
  };
}

/**
 * Enriches a conversation with profile URL and assign data
 * @param item - The conversation item to enrich
 * @param profileUrlCacheRef - Cache ref for storing resolved profile URLs
 * @param profileUrlPromisesRef - Cache ref for storing in-flight profile URL promises
 * @param getMediaUrl - Function to fetch media URL from server
 * @returns Enriched conversation object with profile URL and transformed assign data
 */
export async function enrichConversation(
  item: any,
  profileUrlCacheRef: React.MutableRefObject<Map<string, string>>,
  profileUrlPromisesRef: React.MutableRefObject<Map<string, Promise<string>>>,
  getMediaUrl: any
): Promise<any> {
  const updateProfileUrl = await fetchProfileUrl(
    item,
    profileUrlCacheRef,
    profileUrlPromisesRef,
    getMediaUrl
  );

  const { assignUserListName, conversationassign } = transformConversationAssign(
    item.ConversationAssign || item.conversationassign,
    item.assignUserListName,
    item.conversationassign
  );

  return {
    ...item,
    contact: {
      ...item.contact,
      ProfileURL: updateProfileUrl,
    },
    assignUserListName,
    conversationassign,
  };
}
