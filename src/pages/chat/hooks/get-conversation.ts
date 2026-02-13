import { toast } from 'sonner';
import { debounce } from 'es-toolkit';
import { useBoolean } from 'minimal-shared/hooks';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useWebSocket } from 'src/contexts/websocket-context';

import { enrichConversation, transformConversationAssign } from './conversation-utils';
import {
  useGetMediaUrlMutation,
  useCreateConversationMutation,
  useFilterConversationMutation,
  useUpdateConversationMutation,
  useDeleteConversationMutation,
  useConversationDetailsMutation,
} from '../slice/chatApi';

import type { User, Channel, QueryParams, Conversation } from '../types';

export const useConversations = ({
  loginApiData,
  paths,
  channelList,
  selectedChannelName,
  setSelectedConversationId,
  selectedConversationId,
  setFileData,
  setSelectedTemplate,
  selectMessageChat,
}: {
  loginApiData: User;
  setSelectedConversationId: (id: string | null) => void;
  paths: string;
  channelList: Channel[];
  selectedChannelName: string;
  selectedConversationId: string | null;
  setFileData: (data: any) => void;
  setSelectedTemplate: (template: any) => void;
  selectMessageChat: any;
}) => {
  const { t } = useTranslate('translation');
  const { subscribe } = useWebSocket();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [getMediaUrl] = useGetMediaUrlMutation();

  const [filterConversation, { isLoading: isCoversationLoading }] = useFilterConversationMutation();
  const [conversationDetails] = useConversationDetailsMutation();
  const [deleteConversation] = useDeleteConversationMutation();
  const [createConversation, { isLoading: isCreating, error: createError }] =
    useCreateConversationMutation();
  const [updateConversationApi] = useUpdateConversationMutation();

  const [queryParams, setQueryParams] = useState<QueryParams | null>(null);

  // ✅ FIX: Use useRef to persist caches across renders
  const profileUrlCacheRef = useRef(new Map<string, string>());
  const profileUrlPromisesRef = useRef(new Map<string, Promise<string>>());

  const getDefaultFilterConversation = () => {
    const currentStatusFilter = queryParams?.filters?.find((f: any) => f.fieldname === 'status');
    return {
      filters: [
        { fieldname: 'lastActivity', sort: 1 },
        { fieldname: 'status', search: currentStatusFilter?.search || 'OPEN', sort: 1 },
      ],
      globalSearch: '',
      page: 1,
      limit: 15,
    };
  };

  const [totalConversationPages, setTotalConversationPages] = useState(1);
  const newConversationMenu = useBoolean();
  const router = useRouter();

  /* -------------------------------------------------------------------------- */
  /*                           Current Conversation State                       */
  /* -------------------------------------------------------------------------- */
  // We keep a separate state for the CURRENTLY selected conversation.
  // This ensures that if the conversation is filtered out of the main list (e.g. status change),
  // we still have the data and don't re-fetch it from the API.
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);

  const filteredParticipants = useMemo(() => {
    if (selectedConversationId && currentConversation?.id === selectedConversationId) {
      return currentConversation;
    }
    return conversations && selectedConversationId
      ? conversations?.find((item: any) => item.id === selectedConversationId)
      : null;
  }, [conversations, selectedConversationId, currentConversation]);

  const hasConversation = !!filteredParticipants;

  // Sync currentConversation with conversations list updates (if it exists there)
  // or initial selection
  useEffect(() => {
    if (selectedConversationId && conversations) {
      const foundInList = conversations.find((c) => c.id === selectedConversationId);
      if (foundInList) {
        // If the selected conversation is in the updated list, update our cached version
        // This ensures we get latest updates like unread counts etc.
        setCurrentConversation(foundInList);
      }
    }
  }, [conversations, selectedConversationId]);

  // ======================================================================================

  useEffect(() => {
    let isCancelled = false;

    const fetchAndSetConversation = async () => {
      if (selectedConversationId && loginApiData && 'id' in loginApiData && loginApiData.id) {
        // 1. Check if we already have it in the list or cached state
        if (filteredParticipants) {
          return;
        }

        // 2. Fetch from API if missing

        const payload = { id: selectedConversationId };

        try {
          const res = await conversationDetails(payload);

          // Check if conversation changed during API call
          if (isCancelled) return;

          const newConv = res?.data?.data?.conversation;

          if (newConv) {
            const updatedConv = await enrichConversation(
              newConv,
              profileUrlCacheRef,
              profileUrlPromisesRef,
              getMediaUrl
            );

            // Set it as current conversation so view shows it immediately
            setCurrentConversation(updatedConv);

            setConversations((prev) => {
              const statusFilter = queryParams?.filters?.find(
                (f: any) => f.fieldname === 'status'
              )?.search;
              // Only add to list if it matches current filters
              const matchesStatus = !statusFilter || statusFilter === updatedConv.status;

              if (matchesStatus) {
                const exists = prev.some((item: any) => item.id === updatedConv.id);
                return exists ? prev : [updatedConv, ...prev];
              }
              return prev;
            });
          } else {
            toast.error(t('CONVERSATION_NOT_FOUND'));
          }
        } catch (error: any) {
          // Ignore abort errors when conversation changes
          if (error.name === 'AbortError') return;
          toast.error(t('CONVERSATION_NOT_FOUND'));
        }
      }
    };

    fetchAndSetConversation();

    return () => {
      isCancelled = true;
    };
  }, [
    selectedConversationId,
    loginApiData,
    filteredParticipants,
    conversationDetails,
    getMediaUrl,
    queryParams,
    t,
  ]);

  // ======================================================================================

  const handlePannelChange = useCallback(
    async (updatepaths: string, channelListData: any, channelName: any) => {
      const whatsappChannel = channelListData?.filter(
        (item: any) => item.channelType === updatepaths?.toUpperCase()
      );

      const whatsappChannelId = whatsappChannel?.find(
        (item: any) => item.channelName.replace(/\s+/g, '_').toLocaleLowerCase() === channelName
      );

      // Don't clear conversations to prevent blank screen flash
      // setConversations([]);

      const prevStatusFilter = queryParams?.filters?.find((f: any) => f.fieldname === 'status');

      const filters: {
        fieldname: string;
        sort: number;
        search?: string;
      }[] = [
        { fieldname: 'lastActivity', sort: 1 },
        {
          fieldname: 'status',
          search: Array.isArray(prevStatusFilter?.search)
            ? prevStatusFilter.search[0]
            : prevStatusFilter?.search || 'OPEN',
          sort: 1,
        },
      ];

      switch (updatepaths) {
        case 'mine':
          filters.push({
            fieldname: 'conversationassign.assignedUserId',
            search: loginApiData?.id || '',
            sort: 1,
          });
          break;
        case 'unassigned':
          filters.push({
            fieldname: 'conversationassign.assignedUserId',
            search: '',
            sort: 1,
          });
          break;
        case 'whatsapp':
        case 'email':
        case 'voice':
        case 'live_chat':
        case 'instagram':
        case 'sms':
        case 'line':
        case 'messenger':
        case 'microsoftteams':
        case 'telegram':
          filters.push({
            fieldname: 'channelId',
            search: whatsappChannelId?.id || '',
            sort: 1,
          });
          break;
        case 'all':
        default:
          break;
      }

      setQueryParams((prev: any) => ({
        ...prev,
        filters,
        page: 1,
        globalSearch: '',
      }));
    },
    [loginApiData]
  );

  // ❌ REMOVED: Old cache declarations (now using useRef above)

  const debouncedFilterConversation = useCallback(
    async (updatequeryParams: any) => {
      // Store current query params to detect changes during API call
      const currentQueryParams = JSON.stringify(updatequeryParams);

      try {
        const res = await filterConversation(updatequeryParams).unwrap();

        // Check if query params changed during API call - ignore stale response
        if (currentQueryParams !== JSON.stringify(queryParams)) {
          return;
        }

        const newConversations = res?.list ?? [];

        const updateConversation = await Promise.all(
          newConversations.map((item: any) =>
            enrichConversation(item, profileUrlCacheRef, profileUrlPromisesRef, getMediaUrl)
          )
        );

        // Set updated conversations
        setConversations((prev: any[]) => {
          const isFirstPage = updatequeryParams.page === 1;
          const statusFilter = updatequeryParams?.filters?.find(
            (f: any) => f.fieldname === 'status'
          );
          const allowedStatuses: string | string[] = statusFilter?.search || [];

          // If it's the first page, ignore previous items. Otherwise, append.
          const currentList = isFirstPage ? [] : prev;

          if (statusFilter && Array.isArray(allowedStatuses) && allowedStatuses.length > 0) {
            // If status filter exists, filter conversations strictly by allowed statuses
            const updated: any[] = [];

            // We only need to consider 'currentList' and 'updateConversation'
            // Since we are rebuilding 'updated', we can just process them sequentially.
            // Be careful to not modify 'currentList' in place if we used 'prev'.

            // Allow merging logic:
            // 1. Add items from currentList (filtered)
            // 2. Add items from updateConversation (filtered)
            // But we also need to avoid duplicates.

            const processItem = (conv: any) => {
              const alreadyExists = updated.some((c) => c.id === conv.id);
              const shouldInclude = allowedStatuses.includes(conv.status);
              if (!alreadyExists && shouldInclude) {
                updated.push(conv);
              }
            };

            currentList.forEach(processItem);
            updateConversation.forEach(processItem);

            return updated;
          } else {
            // No status filter, just merge new conversations without duplicates
            const updated = [...currentList];

            updateConversation.forEach((conv: any) => {
              if (!updated.some((c) => c.id === conv.id)) {
                updated.push(conv);
              }
            });
            return updated;
          }
        });

        setTotalConversationPages(res?.totalPages);
      } catch (error: any) {
        // Ignore abort errors when query params change
        if (error.name === 'AbortError') return;
        console.error('Error filtering conversations:', error);
      }
    },
    [queryParams]
  );

  const debounceSearch = useCallback(
    debounce((value: string) => {
      // Don't clear conversations to prevent blank screen flash
      // setConversations([]);
      setSelectedConversationId(null);

      setQueryParams((prev: any) => ({
        ...prev,
        filters: [
          {
            fieldname: 'lastActivity',
            sort: 1,
          },
          ...(prev?.filters?.find(
            (item: any) => item?.fieldname === 'conversationassign.assignedUserId'
          )
            ? [
                prev.filters.find(
                  (item: any) => item.fieldname === 'conversationassign.assignedUserId'
                ),
              ]
            : []),
          ...(prev?.filters?.find((item: any) => item?.fieldname === 'status')
            ? [prev.filters.find((item: any) => item.fieldname === 'status')]
            : []),
          ...(prev?.filters?.find((item: any) => item?.fieldname === 'channelId')
            ? [prev.filters.find((item: any) => item.fieldname === 'channelId')]
            : []),
        ],
        globalSearch: value,
        combineFieldsGroups: [['contact.firstName', 'contact.lastName']],
        page: 1,
      }));
    }, 500),
    []
  );

  const handleSearchContactsVal = (value: string) => {
    setSelectedConversationId(null);
    setFileData(null);
    setSelectedTemplate(null);
    return debounceSearch(value);
  };

  const handleScrollConveration = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (!queryParams) return;
    if (queryParams?.page >= totalConversationPages) return;
    if (!isCoversationLoading && scrollTop + clientHeight >= scrollHeight - 1) {
      setQueryParams((prev: any) => ({
        ...prev,
        page: prev.page + 1,
      }));
    }
  };

  const handleAddConversation = async (formdata: any) => {
    if (formdata && loginApiData?.id) {
      const updateFormdata = {
        ...formdata,
        assignedType: ['USER'],
        assignedUser: [loginApiData.id],
        assignedTeam: [],
        // assignedId: loginApiData.id,
        // assignedType: 'USER',
      };

      try {
        const res = await createConversation(updateFormdata).unwrap();

        if (!res || !res.data?.id) {
          throw new Error('Invalid response from server');
        }

        newConversationMenu.onFalse();
        toast.success(t('CONVERSATION_CREATED_SUCCESSFULLY'));

        // Manually enrich and add the new conversation to the list immediately
        // Support both old structure { data: { conversation: ... } } and new { data: ... }
        const newConv = res.data?.conversation || res.data;
        if (newConv) {
          const enrichedConv = await enrichConversation(
            newConv,
            profileUrlCacheRef,
            profileUrlPromisesRef,
            getMediaUrl
          );

          setConversations((prev: any) => {
            // Check if already exists to avoid duplicates
            if (prev.some((c: any) => c.id === enrichedConv.id)) {
              return prev;
            }
            return [enrichedConv, ...prev];
          });

          // Select the new conversation immediately
          setSelectedConversationId(enrichedConv.id);
        }

        const defaultFilter = getDefaultFilterConversation();
        const updatePayload = {
          ...defaultFilter,
          filters: [
            ...defaultFilter.filters,
            ...(!['all', 'mine', 'unassigned'].includes(paths)
              ? [
                  {
                    fieldname: 'channelId',
                    search: formdata?.channelId,
                    sort: 1,
                  },
                ]
              : []),
          ],
        };

        const newres = await filterConversation(updatePayload).unwrap();

        // Update total pages and merge any other new conversations if necessary,
        // but our manual add should have handled the immediate need.
        setTotalConversationPages(newres?.totalPages);

        // Re-sync with server list nicely without losing selection
        setConversations((prev: any) => {
          const newConversationsList = newres?.list ?? [];
          const updatedConversations = [...prev];

          newConversationsList.forEach((serverConv: any) => {
            if (!updatedConversations.some((conv) => conv.id === serverConv.id)) {
              // We need to enrich server items too if we were to adding them,
              // but ideally we rely on the manual add for the specific new one.
              // For now, let's just assume other list updates will happen via normal flow
              // or we can lazily add them.
              // Given the complexity of enrichment which is async, let's trust the filterConversation
              // effect or user scrolling to catch others.
              // BUT, to be safe and consistent with previous logic:
              // Note: treating 'newConversationsList' items effectively require enrichment if we add them.
              // Previous logic did a sync transform. Let's keep it simple:
              // The manual add above guarantees visibility.
              // We will just let the existing extensive logic handle bulk updates if needed,
              // but for THIS function, the critical part is ensuring OUR new conversation is there.
            }
          });

          return updatedConversations;
        });
      } catch (err: any) {
        if (err?.data?.message === 'channelId,contactId,threadKey already exists') {
          toast.error(t('CONVERSATION_ALREADY_EXISTS'));
        } else {
          toast.error(err?.message || err?.data?.message || 'Error creating conversation');
        }
      }
    }
  };

  function getAssignedPayload(assignUsers?: any[]) {
    const assignedUserIds: string[] = [];
    const assignedTeamIds: string[] = [];
    const assignedTypes: any[] = [];

    assignUsers?.forEach((u) => {
      if (u.isUser) assignedUserIds.push(u.id);
      if (!u.isUser) assignedTeamIds.push(u.id);
    });

    if (assignedUserIds.length) assignedTypes.push('USER');
    if (assignedTeamIds.length) assignedTypes.push('TEAM');

    return {
      assignedType: assignedTypes,
      assignedUser: assignedUserIds,
      assignedTeam: assignedTeamIds,
    };
  }

  const updateConversationAssignee = useCallback(
    async (assignUsers: any, selectedChatId: string) => {
      const payload = {
        // conversationId: selectedChatId,
        ...getAssignedPayload(assignUsers),
      };

      try {
        const resp = await updateConversationApi({
          id: selectedChatId,
          updates: payload,
        }).unwrap();

        if (resp && resp.success) {
          toast.success(t('CONVERSATION_UPDATED_SUCCESSFULLY'));

          const updatedConversation = resp.data || resp.data?.conversation;

          setConversations((prev: any) =>
            prev.map((item: any) => {
              if (item?.id === selectedChatId) {
                const { assignUserListName, conversationassign } = transformConversationAssign(
                  updatedConversation?.ConversationAssign,
                  item.assignUserListName,
                  item.conversationassign
                );

                return {
                  ...item,
                  // ✅ merge API response updates if available
                  ...updatedConversation,
                  // ✅ update assignUserListName and conversationassign
                  assignUserListName,
                  conversationassign,
                };
              }
              return item;
            })
          );

          setSelectedConversationId(selectedChatId);
          return updatedConversation ?? null;
        }
      } catch (error) {
        toast.error(t('CONVERSATION_UPDATION_FAILED'));
        return null;
      }

      return null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Initial panel filtering
  useEffect(() => {
    if (paths || selectedChannelName) {
      handlePannelChange(paths, channelList, selectedChannelName);
    }
  }, [paths, handlePannelChange, selectedChannelName]);

  useEffect(() => {
    if (queryParams && loginApiData && 'id' in loginApiData && loginApiData.id) {
      debouncedFilterConversation(queryParams);
    }
  }, [queryParams]);

  // ✅ MIGRATED: WebSocket subscription for CONVERSATION_UPSERT
  useEffect(() => {
    // Listener for upserts (full conversation updates)
    const unsubscribeUpsert = subscribe('conversation.upsert', async (payload: any) => {
      console.log('🚀 ~ useConversations ~ conversation.upsert payload:', payload);
      if (!payload) return;

      const conversationData = payload.data || payload;

      const isAllPaths = paths?.toLowerCase() === 'all';
      const isWhatsappPath = paths?.toLowerCase() === 'whatsapp';

      let isMatchingWhatsappChannel = false;

      if (isWhatsappPath && channelList?.length) {
        const matchingChannel = channelList.find(
          (item: any) =>
            item.channelType === 'WHATSAPP' &&
            item.channelName.replace(/\s+/g, '_').toLowerCase() === selectedChannelName
        );

        if (matchingChannel?.configId && conversationData.channelId === matchingChannel.id) {
          isMatchingWhatsappChannel = true;
        }
      }

      const shouldUpdateByPath = isAllPaths || isMatchingWhatsappChannel;

      if (!shouldUpdateByPath) return;

      const updatedPayload = await enrichConversation(
        conversationData,
        profileUrlCacheRef,
        profileUrlPromisesRef,
        getMediaUrl
      );

      const statusFilter = queryParams?.filters?.find((f: any) => f.fieldname === 'status')?.search;
      setConversations((prev: any[]) => {
        const existing = prev.find((item) => item.id === updatedPayload.id);
        console.log('🚀 ~ useConversations ~ existing:', existing);
        const matchesStatus = !statusFilter || statusFilter === updatedPayload.status;

        if (existing) {
          // Update existing conversation
          const updatedConversation = {
            ...existing,
            updatedAt: updatedPayload.updatedAt,
            lastMessage: updatedPayload.lastMessage,
            lastLiveChatMessage: updatedPayload?.lastLiveChatMessage,
            lastLineMessage: updatedPayload.lastLineMessage,
            lastInstagramMessage: updatedPayload.lastInstagramMessage,
            lastEmail: updatedPayload.lastEmail,
            lastMessengerMessage: updatedPayload.lastMessengerMessage,
            lastSMSMessage: updatedPayload.lastSMSMessage,
            lastTelegramMessage: updatedPayload.lastTelegramMessage,
            lastMicrosoftTeamsMessage: updatedPayload.lastMicrosoftTeamsMessage,
            msExtraData: updatedPayload.msExtraData,
            contact: updatedPayload.contact,
            status: updatedPayload.status,
            unreadCount: updatedPayload.unreadCount,
          };

          // ✅ Also update the currently selected conversation state if it matches
          if (selectedConversationId === updatedPayload.id) {
            setCurrentConversation(updatedConversation);
          }

          if (matchesStatus) {
            // Keep and move to top
            return [updatedConversation, ...prev.filter((item) => item.id !== updatedPayload.id)];
          } else {
            // Remove from list
            return prev.filter((item) => item.id !== updatedPayload.id);
          }
        } else if (matchesStatus) {
          // Add new conversation if it matches status filter
          return [updatedPayload, ...prev];
        }

        // Even if not in list, if it's the selected one, we must update it!
        if (selectedConversationId === updatedPayload.id) {
          setCurrentConversation(updatedPayload);
        }

        return prev;
      });
    });

    // Listener for unread count updates
    const unsubscribeRead = subscribe('conversation.read', (payload: any) => {
      console.log('🚀 ~ useConversations ~ conversation.read payload:', payload);
      if (!payload || !payload.conversationId) return;

      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id === payload.conversationId) {
            return {
              ...conv,
              unreadCount: payload.unreadCount ?? 0,
            };
          }
          return conv;
        })
      );
    });

    return () => {
      unsubscribeUpsert();
      unsubscribeRead();
    };
  }, [queryParams, paths, channelList, selectedChannelName, subscribe, getMediaUrl]);

  const handleUpdateConversation = async (id: string, key: string, value: any) => {
    // 1. Optimistic Update
    setConversations((prev: any[]) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const contact = item.contact || {};
        const cfValues = contact.ContactFieldValue || [];

        // Find custom field index by fieldId
        const cfIndex = cfValues.findIndex((cf: any) => cf.fieldId === key);

        // ✅ If custom field exists → update value
        if (cfIndex !== -1) {
          const updatedCFValues = cfValues.map((cf: any, index: number) =>
            index === cfIndex ? { ...cf, value } : cf
          );

          return {
            ...item,
            contact: {
              ...contact,
              ContactFieldValue: updatedCFValues,
            },
          };
        }

        // ❌ Otherwise update normal contact field
        return {
          ...item,
          contact: {
            ...contact,
            [key]: value,
          },
        };
      })
    );

    // 2. Call API
    try {
      // Determine if it's a custom field or standard field update
      const conversation = conversations.find((c) => c.id === id);
      const contact: any = conversation?.contact || {};
      const cfValues = contact.ContactFieldValue || [];
      const isCustomField = cfValues.some((cf: any) => cf.fieldId === key);

      let updates = {};

      if (isCustomField) {
        // Construct custom field payload if needed (checking backend expectation)
        // Assuming backend handles ContactFieldValue update via contact object or specific payload
        // For now, mirroring the likely expectation for contact updates through conversation
        updates = {
          contact: {
            ContactFieldValue: [{ fieldId: key, value }],
          },
        };
      } else {
        updates = {
          contact: {
            [key]: value,
          },
        };
      }

      // If updating a direct property of conversation (unlikely given the 'key' usage usually targets contact)
      // We might need to check if 'key' belongs to conversation root properties
      if (['status', 'priority', 'ticketId'].includes(key)) {
        updates = {
          [key]: value,
        };
      }

      await updateConversationApi({
        id,
        updates,
      }).unwrap();
    } catch (error) {
      console.error('Failed to update conversation', error);
      toast.error(t('CONVERSATION_UPDATION_FAILED'));
      // Optional: Revert optimistic update here if needed
    }
  };

  useEffect(() => {
    // Handle Esc key press
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedConversationId(null);
        setCurrentConversation(null);
        setFileData(null);
        setSelectedTemplate(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    // Handle conversation and participants logic
    if (selectedConversationId && !filteredParticipants) {
      // This block handles the case where we HAVE a selected ID, but it wasn't found in list AND fetch failed/isn't done.
      // But now filteredParticipants checks currentConversation too.
      // So if we are here, it means we don't have the conversation data at all.
      // The fetch logic handles fetching.
      // If fetch fails, we might want to clear.
      setSelectedConversationId(null);
      setCurrentConversation(null);
      setFileData(null);
      setSelectedTemplate(null);
    } else if (!selectedConversationId) {
      // If selection is cleared externally, clear our cache
      setCurrentConversation(null);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [router, selectedConversationId, filteredParticipants]);

  const [selectedMessageList, setSelectedMessageList] = useState<any>([]);
  const [isTicketListCall, setIsTicketListCall] = useState(false);

  const handleAddTicket = () => {
    setIsTicketListCall(false);
    setTimeout(() => {
      setIsTicketListCall(true);
    }, 50);
    setSelectedMessageList([]);
    selectMessageChat.onFalse();
  };

  const handleSelectedMessageTicket: (message: any) => void = (message: any) => {
    if (!message) return;
    setSelectedMessageList((prev: any[]) => {
      const alreadySelected = prev.some((msg) => msg.id === message.id);
      return alreadySelected
        ? prev.filter((msg) => msg.id !== message.id)
        : [...prev, { id: message.id, message: message.text }];
    });
  };

  const handleResetMessageList = () => {
    setSelectedMessageList([]);
  };

  // ======================================================================================
  const handleDeleteConversation = async (data: any) => {
    if (!data?.id) return null;

    try {
      const resp = await deleteConversation(data.id).unwrap();

      if (resp?.success) {
        toast.success(t('CONVERSATION_DELETED_SUCCESSFULLY'));

        // Prepare payload for refreshing conversation list
        const defaultFilter = getDefaultFilterConversation();
        const updatePayload = {
          ...defaultFilter,
          filters: [
            ...defaultFilter.filters,
            ...(!['all', 'mine', 'unassigned'].includes(paths)
              ? [
                  {
                    fieldname: 'channelId',
                    search: data?.channelId,
                    sort: 1,
                  },
                ]
              : []),
          ],
        };

        const newRes = await filterConversation(updatePayload).unwrap();
        const newConversations = newRes?.list ?? [];

        // Update conversations in one go
        setConversations((prev: any[]) => {
          const withoutDeleted = prev.filter((item) => item.id !== data.id);

          // Add only unique conversations from newRes
          const merged = [...withoutDeleted];
          newConversations.forEach((conv: { id: any }) => {
            if (!merged.find((c) => c.id === conv.id)) {
              merged.push(conv);
            }
          });

          return merged;
        });

        // Update pagination
        setTotalConversationPages(newRes?.totalPages);

        // Clear selection if the deleted one was selected
        if (selectedConversationId === data.id) {
          setSelectedConversationId(null);
        }

        return resp.data?.conversation ?? null;
      }
    } catch (error) {
      console.error(error);
      toast.error(t('CONVERSATION_DELETION_FAILED'));
      return null;
    }

    return null;
  };

  // ======================================================================================
  const handleUpdateStatusConversation = async (data: any) => {
    if (!data) return null;

    const newStatus = data.status === 'OPEN' ? 'CLOSED' : 'OPEN';

    try {
      const resp = await updateConversationApi({
        id: data.id,
        updates: {
          status: newStatus,
        },
      }).unwrap();

      if (!resp?.success) return null;

      toast.success(t('CONVERSATION_UPDATED_SUCCESSFULLY'));

      let shouldClearSelection = false;

      setConversations((prev) => {
        const statusFilter = queryParams?.filters?.find(
          (f: any) => f.fieldname === 'status'
        )?.search; // OPEN | CLOSE | undefined

        // 🔹 Filter = OPEN or CLOSE
        if (statusFilter && statusFilter !== newStatus) {
          shouldClearSelection = true;
          return prev.filter((item) => item.id !== data.id);
        }

        // 🔹 Filter = ALL
        return prev.map((item) => (item.id === data.id ? { ...item, status: newStatus } : item));
      });

      // 🔹 update selected conversation AFTER state update
      if (shouldClearSelection) {
        setSelectedConversationId(null);
      } else {
        setSelectedConversationId(data.id);
      }

      return resp.data?.conversation ?? null;
    } catch (error) {
      toast.error(t('CONVERSATION_UPDATION_FAILED'));
      return null;
    }
  };

  // ======================================================================================
  const handleConversationFilter = (
    filters: {
      status?: string;
      assignment?: string;
      assignedId?: string;
      assignedType?: string;
      labelIds?: string[];
      readStatus?: 'ALL' | 'UNREAD' | 'READ';
    } | null
  ) => {
    setQueryParams((prev: any) => {
      let currentFilters = [...(prev.filters || [])];

      if (!filters) {
        // Full Reset
        return {
          ...prev,
          filters: currentFilters.filter(
            (f: any) =>
              f.fieldname !== 'status' &&
              !f.fieldname.startsWith('conversationassign.') &&
              f.fieldname !== 'contact.labels.id' &&
              f.fieldname !== 'unreadCount' &&
              f.fieldname !== 'isRead'
          ),
          page: 1,
        };
      }

      // 1. Update Status (if provided)
      if (filters.status !== undefined) {
        currentFilters = currentFilters.filter((f: any) => f.fieldname !== 'status');
        if (filters.status && filters.status !== 'ALL') {
          currentFilters.push({ fieldname: 'status', search: filters.status });
        }
      }

      // 2. Update Assignment (if assignment parameters provided)
      if (filters.assignment !== undefined || filters.assignedId !== undefined) {
        currentFilters = currentFilters.filter(
          (f: any) => !f.fieldname.startsWith('conversationassign.')
        );

        if (filters.assignment === 'MINE' && loginApiData?.id) {
          currentFilters.push({
            fieldname: 'conversationassign.assignedUserId',
            search: loginApiData.id,
          });
        } else if (filters.assignment === 'UNASSIGNED') {
          currentFilters.push({ fieldname: 'conversationassign.assignedUserId', search: '' });
        } else if (filters.assignedId && filters.assignedType) {
          const field =
            filters.assignedType === 'TEAM'
              ? 'conversationassign.assignedTeamId'
              : 'conversationassign.assignedUserId';
          currentFilters.push({ fieldname: field, search: filters.assignedId });
        }
      }

      // 3. Update Labels (if provided)
      if (filters.labelIds !== undefined) {
        currentFilters = currentFilters.filter((f: any) => f.fieldname !== 'contact.labels.id');
        if (filters.labelIds && filters.labelIds.length > 0) {
          currentFilters.push({ fieldname: 'contact.labels.id', search: filters.labelIds });
        }
      }

      // 4. Update Read/Unread (if provided)
      if (filters.readStatus !== undefined) {
        currentFilters = currentFilters.filter((f: any) => f.fieldname !== 'isRead');
        if (filters.readStatus === 'READ') {
          currentFilters.push({ fieldname: 'isRead', search: true });
        } else if (filters.readStatus === 'UNREAD') {
          currentFilters.push({ fieldname: 'isRead', search: false });
        }
      }

      return {
        ...prev,
        filters: currentFilters,
        page: 1,
      };
    });

    // Reset selection logic
    setSelectedConversationId(null);
    setFileData(null);
    setSelectedTemplate(null);
    setConversations([]);
  };

  const scrollConversationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = scrollConversationRef.current;
    if (!target) return;

    let isInitialized = false;

    const handleResize = debounce(() => {
      if (target.clientHeight > 0) {
        const itemHeight = 72;
        const newLimit = Math.max(10, Math.ceil(target.clientHeight / itemHeight) + 5);

        setQueryParams((prev: any) => {
          // Prevent multiple calls if limit hasn't changed
          if (prev && prev.limit === newLimit) {
            return prev;
          }

          // Only clear conversations if this isn't the initial setup
          if (isInitialized && prev) {
            setConversations([]);
          }

          isInitialized = true;
          return {
            ...getDefaultFilterConversation(),
            ...prev,
            limit: newLimit,
            page: 1,
          };
        });
      }
    }, 300);

    const observer = new ResizeObserver(handleResize);
    observer.observe(target);

    // Only call handleResize if queryParams is not already set
    if (!queryParams) {
      handleResize();
    }

    // eslint-disable-next-line consistent-return
    return () => {
      observer.disconnect();
    };
  }, [queryParams]);

  // ======================================================================================
  return {
    conversations,
    queryParams,
    handleScrollConveration,
    handleSearchContactsVal,
    handleAddConversation,
    setConversations,
    newConversationMenu,
    handleUpdateConversation,
    isCoversationLoading,
    filteredParticipants,
    hasConversation,
    updateConversationAssignee,
    handleAddTicket,
    isTicketListCall,
    handleSelectedMessageTicket,
    selectedMessageList,
    handleResetMessageList,
    handleDeleteConversation,
    handleUpdateStatusConversation,
    handleConversationFilter,
    scrollConversationRef,
  };
};
