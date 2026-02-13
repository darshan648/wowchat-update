import type { IChatMessage, IChatConversation, IChatConversations } from 'src/types/chat';

import { useState, useEffect } from 'react';

import { useSearchParams } from 'src/routes/hooks';

export const updateconversationsById = {
  '1234567890': {
    id: '1234567890',
    messages: [
      {
        id: 'f92ea3ff-7a41-4535-b114-1890cbade3d8',
        senderId: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b2',
        body: 'She eagerly opened the gift, her eyes sparkling with excitement.',
        contentType: 'text',
        attachments: [
          {
            id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b1',
            name: 'cover-2.jpg',
            path: 'https://api-dev-minimal-v630.pages.dev/assets/images/cover/cover-3.webp',
            preview: 'https://api-dev-minimal-v630.pages.dev/assets/images/cover/cover-3.webp',
            size: 48000000,
            createdAt: '2025-03-04T09:52:57+00:00',
            modifiedAt: '2025-03-04T09:52:57+00:00',
            type: 'image/jpg',
          },
        ],
        createdAt: '2025-03-04T04:52:57+00:00',
      },
    ],
    participants: [
      {
        id: '1234567890',
        address: '110 Lamar Station Apt. 730 - Hagerstown, OK / 49808',
        avatarUrl: 'https://api-dev-minimal-v630.pages.dev/assets/images/avatar/avatar-4.webp',
        email: 'violet.ratke86@yahoo.com',
        lastActivity: '2025-03-01T05:27:33+00:00',
        name: 'Viral patel',
        phoneNumber: '102',
        role: 'Team Leader',
        status: 'online',
        profileType: {
          name: 'Variance Voice',
          icon: 'ci:user-voice',
        },
        iconType: {
          name: 'Variance Voice',
          icon: 'assets/icons/navbar/ic-variance-voice.svg',
        },
      },
    ],
    type: 'ONE_TO_ONE',
    unreadCount: 0,
  },
  '919428703592': {
    id: '919428703592',
    messages: [
      {
        id: 'f92ea3ff-7a41-4535-b114-1890cbade3d8',
        senderId: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b2',
        body: 'She eagerly opened the gift, her eyes sparkling with excitement.',
        contentType: 'text',
        attachments: [
          {
            id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b1',
            name: 'cover-2.jpg',
            path: 'https://api-dev-minimal-v630.pages.dev/assets/images/cover/cover-3.webp',
            preview: 'https://api-dev-minimal-v630.pages.dev/assets/images/cover/cover-3.webp',
            size: 48000000,
            createdAt: '2025-03-04T09:52:57+00:00',
            modifiedAt: '2025-03-04T09:52:57+00:00',
            type: 'image/jpg',
          },
        ],
        createdAt: '2025-03-04T04:52:57+00:00',
      },
      {
        id: '13b24230-f6ae-42b0-8453-800a8b7b0cd6',
        attachments: [],
        body: 'ddddddaaddadadadaadadadadda',
        contentType: 'text',
        createdAt: '2025-03-11T15:59:11+05:30',
        senderId: '8864c717-587d-472a-929a-8e5f298024da-0',
      },
      {
        id: '7b7b38a2-8c24-43ad-93cb-f386c411983e',
        attachments: [],
        body: 'dsdssddssddsdsdsds',
        contentType: 'text',
        createdAt: '2025-03-11T15:59:43+05:30',
        senderId: '8864c717-587d-472a-929a-8e5f298024da-0',
      },
      {
        id: '1e3f1969-e97c-4453-83ae-b0b0b92ad4b9',
        attachments: [],
        body: '1111111111111',
        contentType: 'text',
        createdAt: '2025-03-11T16:00:29+05:30',
        senderId: '8864c717-587d-472a-929a-8e5f298024da-0',
      },
      {
        id: 'ea2c0975-4144-4150-84ac-07d70355998e',
        senderId: '919428703592',
        attachments: [
          {
            id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b1',
            name: 'cover-2.jpg',
            path: 'https://api-dev-minimal-v630.pages.dev/assets/images/cover/cover-3.webp',
            preview: 'https://api-dev-minimal-v630.pages.dev/assets/images/cover/cover-3.webp',
            size: 48000000,
            createdAt: '2025-03-04T09:52:57+00:00',
            modifiedAt: '2025-03-04T09:52:57+00:00',
            type: 'image/jpg',
          },
        ],
        body: 'She eagerly opened the gift, her eyes sparkling with excitement.',
        contentType: 'text',
        createdAt: '2025-03-11T13:28:24+00:00',
      },
    ],
    participants: [
      {
        id: '919428703592',
        address: '110 Lamar Station Apt. 730 - Hagerstown, OK / 49808',
        avatarUrl: 'https://api-dev-minimal-v630.pages.dev/assets/images/avatar/avatar-4.webp',
        email: 'violet.ratke86@yahoo.com',
        lastActivity: '2025-03-01T05:27:33+00:00',
        name: 'Nandan Rathod',
        phoneNumber: '919428703592',
        role: 'Team Leader',
        status: 'online',
        profileType: {
          name: 'Variance Whatsapp Business',
          icon: 'hugeicons:whatsapp-business',
        },
        iconType: {
          name: 'Variance Whatsapp Business',
          icon: 'assets/icons/navbar/ic-variance-whatsapp-business.svg',
        },
      },
    ],
    type: 'ONE_TO_ONE',
    unreadCount: 0,
  },
};

export type UseNavCollapseReturn = {
  conversationsData: IChatConversations;
  handleSendMessageVal: (conversationId: string, messageData: IChatMessage) => void;
  currentConversationState: {
    conversation: IChatConversation | null;
    conversationLoading: boolean;
    conversationError: { message: string };
    conversationValidating: string;
    conversationEmpty: boolean;
  };
};

export const updateconversationsallId = ['1234567890', '919428703592'];

export function useInboxLocal(): UseNavCollapseReturn {
  const searchParams = useSearchParams();
  const selectedConversationId = searchParams.get('id') || '';
  const updatedconversations = {
    byId: updateconversationsById,
    allIds: updateconversationsallId,
  };
  const [conversationsData, setConversationsData] =
    useState<IChatConversations>(updatedconversations);
  const [currentConversationState, setCurrentConversationState] = useState<{
    conversation: IChatConversation | null;
    conversationLoading: boolean;
    conversationError: { message: string };
    conversationValidating: string;
    conversationEmpty: boolean;
  }>({
    conversation: null,
    conversationLoading: false,
    conversationError: {
      message: '',
    },
    conversationValidating: '',
    conversationEmpty: false,
  });

  const handleSendMessageVal = (conversationId: string, messageData: IChatMessage) => {
    const currentConversation: IChatConversation = conversationsData.byId[conversationId];

    const updatedMessages = [...currentConversation.messages, messageData];
    const updatedConversation = { ...currentConversation, messages: updatedMessages };

    setConversationsData((prevData) => ({
      ...prevData,
      byId: {
        ...prevData.byId,
        [conversationId]: updatedConversation,
      },
    }));
  };

  useEffect(() => {
    if (selectedConversationId) {
      const conversation = conversationsData.byId[selectedConversationId];

      if (conversation) {
        setCurrentConversationState({
          conversation,
          conversationLoading: false,
          conversationError: {
            message: '',
          },
          conversationValidating: '',
          conversationEmpty: false,
        });
      }
    }
  }, [conversationsData, selectedConversationId]);

  return { conversationsData, handleSendMessageVal, currentConversationState };
}
