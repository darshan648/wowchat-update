import type { RootState } from 'src/redux/store';
import type { IDefaultFilter } from 'src/pages/tenants/tenants.types';

import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { useBoolean, usePopover } from 'minimal-shared/hooks';
import { useRef, useState, useEffect, useCallback } from 'react';

import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { defaultFilter } from 'src/pages/tenants/tenants.types';
import { useUpdateContactMutation } from 'src/pages/contacts/slice/contactsApi';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';
import { useFilterLifecycleMutation } from 'src/pages/setting/components/lifecycle/slice/lifecycleApi';
import {
  useGetTeamDtlMutation,
  useFilterTeamMutation,
} from 'src/pages/setting/components/teams/slice/teamApi';
import {
  useGetUserDtlMutation,
  useFilterUserDetailMutation,
} from 'src/pages/setting/components/users/slice/userApi';

import { setIsPrivateNoteR } from '../../slice/chatSlice';
import { useGetMediaUrlMutation } from '../../slice/chatApi';
import { useCallContext } from '../../channel/call/hooks/use-call-context';
import { profileType, getUserCallDetails, getConversationName } from '../../utils/get-nav-item';

import type { UseNavCollapseReturn } from '../../hooks/use-collapse-nav';

// ----------------------------------------------------------------------

type UseChatHeaderProps = {
  participants: any;
  collapseNav: UseNavCollapseReturn;
  selectMessageChat?: any;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  handleAddTicket: () => void;
  selectedMessageList?: any;
  handleDeleteEmail: () => void;
};

export function useChatHeader({
  participants,
  collapseNav,
  selectMessageChat,
  updateConversationAssignee,
  handleAddTicket,
  selectedMessageList,
  handleDeleteEmail,
}: UseChatHeaderProps) {
  const dispatch = useDispatch();
  const theme = useTheme();
  const lgUp = useMediaQuery(theme.breakpoints.up('lg'));
  const { makeCall, registered, handleCallUserDetails } = useCallContext();

  const loginApiData: any = useAppSelector((state: RootState) => state.auth.loginApiData);

  const scrollRef = useRef<HTMLDivElement>(null);

  // ✅ Track pending requests to abort when participants change
  const pendingRequestsRef = useRef<{ abort: () => void }[]>([]);

  // API Hooks
  const [filterUserList] = useFilterUserDetailMutation();
  const [filterTeam] = useFilterTeamMutation();
  const [getTeamDtl, { isLoading: isTeamDetailsLoader }] = useGetTeamDtlMutation();
  const [getUserDetails, { isLoading: isUserDetailsLoader }] = useGetUserDtlMutation();
  const [getlifecycleFields, { isLoading: isFetching }] = useFilterLifecycleMutation();
  const [updateContact, { isLoading: iscontact }] = useUpdateContactMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  // Permissions
  const { isCreate, isView } = useModulePermissions('ticket');

  // State
  const [stages, setStages] = useState<any[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [selectedStageId, setselectedStageId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const updatedFilter = {
    ...defaultFilter,
    filters: [...defaultFilter.filters, { fieldname: 'status', search: 'ACTIVE' }],
  };

  const [queryParams, setQueryParams] = useState<IDefaultFilter>(updatedFilter);
  const [_assigneeList, setAssigneeList] = useState<any>([]);
  const [loader, setLoader] = useState(false);

  const [selectedAssignee, setSelectedAssignee] = useState<any | null>([]);
  const [selectedAssigneeDtl, setSelectedAssigneeDtl] = useState<any>([]);

  const [userPagination, setUserPagination] = useState({ fetched: 0, total: Infinity });
  const [teamPagination, setTeamPagination] = useState({ fetched: 0, total: Infinity });
  const [selectedTicket, setSelectedTicket] = useState<any>(null);

  // Popovers
  const menuActions = usePopover();
  const assigneePopOver = usePopover();
  const ticketFormDialog = useBoolean();
  const confirmDialog = useBoolean();

  const { t } = useTranslate('translation');

  // Computed values
  const displayName = getConversationName({
    currentUserId: null,
    conversation: participants,
  });

  const { userPhoneNumber, userChannelType } = getUserCallDetails({
    currentUserId: null,
    conversation: participants,
  });

  const selectedProfileType = profileType.find(
    (profile) => profile.type === participants?.channel?.channelType
  );

  const { collapseDesktop, onCollapseDesktop, onOpenMobile } = collapseNav;

  // Event Handlers
  const handleToggleNav = useCallback(() => {
    if (lgUp) {
      onCollapseDesktop();
    } else {
      onOpenMobile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lgUp]);

  const handleSelectAssignee = (assignee: any) => {
    setSelectedAssignee((prev: any[] | null) => {
      const safePrev = prev ?? [];
      const exists = safePrev.find((item) => item.id === assignee.id);

      if (exists) {
        return safePrev.filter((item) => item.id !== assignee.id);
      } else {
        return [...safePrev, assignee];
      }
    });

    setSelectedAssigneeDtl((prev: any[] | null) => {
      const safePrev = prev ?? [];
      const exists = safePrev.find((item) => item.id === assignee.id);

      if (exists) {
        return safePrev.filter((item) => item.id !== assignee.id);
      } else {
        return [...safePrev, assignee];
      }
    });
  };

  const getProfileUrl = async (filePath: string | null) => {
    if (filePath) {
      const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath });
      return uploadFileUrl;
    }
    return '';
  };

  const labelText = (assignee: any) =>
    assignee?.users || assignee?.assignedType === 'TEAM'
      ? assignee?.name || assignee?.teamName || ''
      : assignee?.firstName || assignee?.lastName
        ? `${assignee?.firstName ?? ''} ${assignee?.lastName ?? ''}`.trim()
        : (assignee?.email ?? '');

  const getRecordList = async (list: any[] = []): Promise<any[]> => {
    if (!list?.length) return [];

    const updatedListPromises = list.map(async (record) => {
      const ProfileURL = await getProfileUrl(record?.ProfileURL ?? '');

      let assignedType: 'USER' | 'TEAM';
      if (record.assignedType) {
        assignedType = record.assignedType;
      } else if (record.users || record.teamName) {
        assignedType = 'TEAM';
      } else {
        assignedType = 'USER';
      }

      const isUser = assignedType === 'USER';

      return {
        ...record,
        name: labelText(record),
        assignedType,
        isUser,
        ProfileURL,
      };
    });

    return Promise.all(updatedListPromises);
  };

  const getAssigneeListFunc = useCallback(
    async (params: IDefaultFilter) => {
      const scrollNode = scrollRef.current;
      const prevScrollHeight = scrollNode?.scrollHeight || 0;
      const prevScrollTop = scrollNode?.scrollTop || 0;

      // Abort all pending requests
      pendingRequestsRef.current.forEach((req) => req.abort());
      pendingRequestsRef.current = [];

      try {
        setLoader(true);

        const promises = [];

        if (userPagination.fetched < userPagination.total) {
          const userRequest = filterUserList(params);
          pendingRequestsRef.current.push(userRequest);

          promises.push(
            userRequest
              .unwrap()
              .then(async (res) => {
                setUserPagination({
                  fetched: userPagination.fetched + res.list.length,
                  total: res.total,
                });
                return { list: await getRecordList(res.list ?? []), total: res.total };
              })
              .catch((error) => {
                if (error.name === 'AbortError') {
                  throw error;
                }
                console.error('User list fetch failed:', error);
                return { list: [], total: 0 };
              })
          );
        } else {
          promises.push(Promise.resolve({ list: [], total: 0 }));
        }

        if (teamPagination.fetched < teamPagination.total) {
          const teamRequest = filterTeam(params);
          pendingRequestsRef.current.push(teamRequest);

          promises.push(
            teamRequest
              .unwrap()
              .then(async (res) => {
                setTeamPagination({
                  fetched: teamPagination.fetched + res.list.length,
                  total: res.total,
                });
                return {
                  list: await getRecordList(res.list ?? []),
                  total: res.total,
                };
              })
              .catch((error) => {
                if (error.name === 'AbortError') {
                  throw error;
                }
                console.error('Team list fetch failed:', error);
                return { list: [], total: 0 };
              })
          );
        } else {
          promises.push(Promise.resolve({ list: [], total: 0 }));
        }

        const [userList, teamList] = await Promise.all(promises);

        const combinedList = [...userList.list, ...teamList.list];

        const filterAssignee = (list: any[], id: string) => {
          if (!selectedAssigneeDtl) return list;
          return list.filter((item) => item.id !== id);
        };

        const filteredList = filterAssignee(combinedList, selectedAssigneeDtl?.id ?? '');

        setAssigneeList((prev: any) => {
          const newList = params.globalSearch ? [...combinedList] : [...prev, ...filteredList];

          const uniqueList = newList.filter(
            (item, index, self) => index === self.findIndex((i) => i.id === item.id)
          );

          return uniqueList;
        });

        if (scrollNode) {
          const newScrollHeight = scrollNode.scrollHeight;
          scrollNode.scrollTop = prevScrollTop + (newScrollHeight - prevScrollHeight);
        }
      } catch (error: any) {
        // Ignore abort errors
        if (error.name === 'AbortError') return;
        setLoader(false);
        console.error('Error fetching list:', error);
        toast.error('List Fetching Failed');
      } finally {
        setLoader(false);
      }
    },
    [selectedAssigneeDtl, userPagination, teamPagination]
  );

  const handleCloseDailog = async () => {
    assigneePopOver.onClose();
    try {
      const updateData = await getRecordList(participants.conversationassign);

      const existingIds = updateData?.map((item: any) => item.id) ?? [];
      const selectedIds = selectedAssignee?.map((item: any) => item.id) ?? [];

      const isSame =
        existingIds.length === selectedIds.length &&
        existingIds.every((id: any) => selectedIds.includes(id));

      if (!isSame) {
        await updateConversationAssignee(selectedAssignee, participants.id);
        setSelectedAssigneeDtl([]);
        setSelectedAssignee([]);
      }
    } catch (error) {
      console.error('Failed to update assignees:', error);
    }
  };

  const handleLifecycle = async (e: any) => {
    const stageId = e?.target?.value;
    if (!stageId) return;

    const selectedStage = stages.find((s) => s.id === stageId);
    setSelected(stageId);
    setselectedStageId(stageId);

    try {
      await updateContact({
        id: participants?.contact?.id,
        updates: { lifecycleStageId: stageId },
      }).unwrap();

      toast.success(t('LIFECYCLE_STAGE_UPDATE_SUCCESS', { stage: selectedStage?.name }));
    } catch {
      toast.error(t('LIFECYCLE_STAGE_UPDATE_FAILED'));
    }
  };

  const handleMakeCall = (contact: any, phone: any) => {
    makeCall(phone.replace('+', ''));
    handleCallUserDetails(contact);
  };

  const getDescriptionFromMessageList = (messageList: { id: string; message: string }[]) =>
    messageList.map((msg) => msg.message).join('<br />');

  const handleTicketCreate = () => {
    menuActions.onClose();
    ticketFormDialog.onTrue();
    setSelectedTicket({
      contact: participants?.contact,
      assignedId: participants?.assignedId,
      assignedType: participants?.assignedType,
      description: getDescriptionFromMessageList(selectedMessageList),
      status: 'open',
      priority: 'normal',
      Ticketassign: [
        {
          ...loginApiData,
          assignedType: 'USER',
        },
      ],
    });
  };

  const handleConfirmDelete = () => {
    confirmDialog.onFalse();
    dispatch(setIsPrivateNoteR(false));
    if (['EMAIL'].includes(participants?.channel?.channelType)) {
      handleDeleteEmail();
    }
  };

  // Side Effects
  useEffect(() => {
    const updateAssignees = async () => {
      if (participants?.conversationassign?.length > 0) {
        if (
          !selectedAssigneeDtl ||
          !participants.conversationassign.find((a: any) => a.id === selectedAssigneeDtl.id)
        ) {
          const updateData = await getRecordList(participants.conversationassign);
          setSelectedAssigneeDtl(updateData);
          setSelectedAssignee(updateData);
        }
      } else {
        setSelectedAssigneeDtl(null);
        setSelectedAssignee([]);
      }
    };

    updateAssignees();

    return () => {
      setSelectedAssigneeDtl(null);
      setSelectedAssignee([]);
    };
  }, [participants?.conversationassign]);

  useEffect(() => {
    if (assigneePopOver.open) {
      getAssigneeListFunc(queryParams);
    }
  }, [assigneePopOver.open, queryParams]);

  useEffect(() => {
    if (!assigneePopOver.open) {
      const updatedList = selectedAssigneeDtl ? selectedAssigneeDtl : [];
      setAssigneeList(updatedList);
      setQueryParams(updatedFilter);
      setUserPagination({ fetched: 0, total: Infinity });
      setTeamPagination({ fetched: 0, total: Infinity });
    }
  }, [assigneePopOver.open, selectedAssigneeDtl]);

  // Abort pending requests when participants change (conversation change)
  useEffect(
    () => () => {
      pendingRequestsRef.current.forEach((req) => req.abort());
      pendingRequestsRef.current = [];
    },
    [participants]
  );

  useEffect(() => {
    let isCancelled = false;

    const fetchLifecycleStages = async () => {
      if (isCancelled) return;

      try {
        setIsLoading(true);
        const res = await getlifecycleFields({}).unwrap();

        if (!isCancelled) {
          setStages(res?.list);
        }
      } catch (error: any) {
        if (error.name === 'AbortError') return;
        console.error('Error fetching lifecycle stages:', error);
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchLifecycleStages();

    return () => {
      isCancelled = true;
    };
  }, [getlifecycleFields]);

  useEffect(() => {
    if (stages.length > 0) {
      if (participants?.contact?.lifecycleStageId) {
        const selectedStage = stages.find(
          (stage) => stage.id === participants.contact.lifecycleStageId
        );
        if (selectedStage) {
          setSelected(selectedStage.id);
          return;
        }
      }
    }
  }, [stages, participants?.contact?.lifecycleStageId]);

  return {
    // State
    stages,
    selected,
    selectedStageId,
    isLoading,
    queryParams,
    _assigneeList,
    loader,
    selectedAssignee,
    selectedAssigneeDtl,
    userPagination,
    teamPagination,
    selectedTicket,
    setQueryParams,
    setAssigneeList,
    setUserPagination,
    setTeamPagination,
    setLoader,

    // Refs
    scrollRef,

    // Popovers
    menuActions,
    assigneePopOver,
    ticketFormDialog,
    confirmDialog,

    // Computed values
    displayName,
    userPhoneNumber,
    userChannelType,
    selectedProfileType,
    collapseDesktop,
    lgUp,
    t,
    loginApiData,
    isCreate,
    isView,
    isTeamDetailsLoader,
    isUserDetailsLoader,
    registered,

    // Event handlers
    handleToggleNav,
    handleSelectAssignee,
    getProfileUrl,
    labelText,
    getRecordList,
    getAssigneeListFunc,
    handleCloseDailog,
    handleLifecycle,
    handleMakeCall,
    getDescriptionFromMessageList,
    handleTicketCreate,
    handleConfirmDelete,
  };
}
