import type { RootState } from 'src/redux/store';

import { toast } from 'sonner';
import { debounce } from 'es-toolkit';
import { useRef, useState, useEffect, useCallback } from 'react';

import { useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useUpdateContactMutation } from 'src/pages/contacts/slice/contactsApi';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';
import { useFilterLabelMutation } from 'src/pages/setting/components/custom-labels/slice/labelApi';
import {
  useUpdateTicketMutation,
  useFilterTicketMutation,
} from 'src/pages/tickets/slice/ticketApi';
import {
  useGetAccountDtlMutation,
  useUpdateAccountMutation,
} from 'src/pages/accounts/slice/accountsApi';

import { getConversationName, getConversationUserProfile } from '../../utils/get-nav-item';

// ----------------------------------------------------------------------

export type TabType = 'contact' | 'account' | 'tickets' | 'labels';

export type UseChatRoomSingleProps = {
  participant: any;
  handleUpdateConversation: (id: string, key: string, value: any) => void;
  selectedConversationId?: string | null;
  isTicketListCall?: boolean;
  onCloseMobile?: () => void;
};

export function useChatRoomSingle({
  participant,
  handleUpdateConversation,
  selectedConversationId,
  isTicketListCall = false,
  onCloseMobile,
}: UseChatRoomSingleProps) {
  const theme = useTheme();
  const { t } = useTranslate('translation');

  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);

  const [getAccountDtl] = useGetAccountDtlMutation();
  const [getLabelList] = useFilterLabelMutation();
  const [updateContact] = useUpdateContactMutation();
  const [updateAccount] = useUpdateAccountMutation();
  const [filterTicket] = useFilterTicketMutation();
  const [updateTicket] = useUpdateTicketMutation();

  const { isView } = useModulePermissions('company');
  const { isView: isViewTicket, isEdit: isEditTicket } = useModulePermissions('ticket');
  const { isEdit } = useModulePermissions('contact');

  const [activeTab, setActiveTab] = useState<TabType>('contact');
  const [isExpanded, setIsExpanded] = useState(true);

  const [accountDetails, setAccountDetails] = useState<any>(null);
  const [ticketList, setTicketList] = useState<any>(null);
  const [labelList, setLabelList] = useState<any>(null);

  // ✅ Track pending requests to abort when conversation changes
  const pendingRequestsRef = useRef<{ abort: () => void }[]>([]);

  const contact = participant?.contact;
  const displayName = getConversationName({ currentUserId: null, conversation: participant });
  const userProfile = getConversationUserProfile({
    currentUserId: null,
    conversation: participant,
  });

  const lgUp = useMediaQuery(theme.breakpoints.up('lg'));
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // ----------------------------------------------------------------------

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchAccountDetails = useCallback(async () => {
    if (!contact?.companyId || !isView) {
      console.warn('fetchAccountDetails skipped', {
        companyId: contact?.companyId,
        isView,
      });
      return;
    }

    // Abort previous request if still running
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      console.log('Calling getAccountDtl:', contact.companyId);

      const res = await getAccountDtl(contact.companyId).unwrap();

      setAccountDetails(res?.data?.company ?? null);
    } catch (err: any) {
      if (controller.signal.aborted) {
        console.log('Request aborted');
        return;
      }

      console.error('Error fetching account details:', err);
    }
  }, [contact?.companyId, isView, getAccountDtl]);

  const fetchTicketList = useCallback(async () => {
    if (contact?.id && isViewTicket) {
      // Abort previous request if pending
      pendingRequestsRef.current.forEach((req) => req.abort());
      pendingRequestsRef.current = [];

      try {
        const payload = {
          filters: [
            { fieldname: 'createdAt', sort: 1 },
            { fieldname: 'contactId', search: contact.id },
          ],
          globalSearch: '',
          page: 1,
          limit: 3,
        };

        const request = filterTicket(payload);
        pendingRequestsRef.current.push(request);

        const res = await request.unwrap();

        // Clear from pending after completion
        pendingRequestsRef.current = pendingRequestsRef.current.filter((r) => r !== request);

        setTicketList(res?.list || []);
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        console.error('Error fetching ticket list:', err);
      }
    }
  }, [contact?.id, isViewTicket, filterTicket]);

  const [refreshKey, setRefreshKey] = useState(0);

  // force refresh
  const updateLabelList = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // example fetch function
  const fetchLabelList = useCallback(async () => {
    const payload = { filters: [], globalSearch: '', page: 1, limit: 10 };

    const res = await getLabelList(payload);
    setLabelList(res?.data?.list || []);
  }, [getLabelList]);

  // ----------------------------------------------------------------------

  useEffect(() => {
    fetchAccountDetails();
    return () => {
      setAccountDetails(null);
      // Abort pending requests when participant changes
      pendingRequestsRef.current.forEach((req) => req.abort());
      pendingRequestsRef.current = [];
    };
  }, [fetchAccountDetails]);

  useEffect(() => {
    fetchTicketList();
    return () => {
      setTicketList(null);
      // Abort pending requests when conversation changes
      pendingRequestsRef.current.forEach((req) => req.abort());
      pendingRequestsRef.current = [];
    };
  }, [fetchTicketList, isTicketListCall]);

  useEffect(() => {
    fetchLabelList();
    return () => setLabelList(null);
  }, [refreshKey, fetchLabelList]);

  useEffect(() => {
    setActiveTab('contact');
  }, [selectedConversationId]);

  // ----------------------------------------------------------------------

  const handleUpdateTicketStatus = async (ticketId: string, status: string) => {
    try {
      const request = updateTicket({ id: ticketId, updates: { status } });
      const res: any = await request.unwrap();
      if (res.success) toast.success(t('TICKET_UPDATED_SUCCESSFULLY'));
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      toast.error(err?.data?.message || t('TICKET_UPDATION_FAILED'));
    }
  };

  const handleSelectLabel = async (selected: any[]) => {
    const ids = selected.map((l) => l.id);
    try {
      await updateContact({
        id: contact?.id,
        updates: {
          labels: ids,
        },
      }).unwrap();
      handleUpdateConversation(participant?.id, 'labels', selected);
      toast.success(t('CONTACT_UPDATED_SUCCESSFULLY'));
    } catch {
      toast.error(t('CONTACT_UPDATION_FAILED'));
    }
  };

  const handleSearchLabel = debounce(async (query: string) => {
    const payload = {
      filters: query ? [{ fieldname: 'labelName', search: query }] : [],
      globalSearch: '',
      page: 1,
      limit: 10,
    };
    const res = await getLabelList(payload);
    setLabelList(res?.data?.list || []);
  }, 400);

  const handleTabChange = (event: React.SyntheticEvent, newValue: TabType) => {
    setActiveTab(newValue);
  };

  const toggleExpand = () => {
    setIsExpanded((prev) => !prev);
  };

  // Tab configuration
  const tabs = [
    {
      value: 'contact',
      label: t('CONTACT'),
      icon: 'bxs:contact',
      count: 0,
      visible: true,
    },
    {
      value: 'account',
      label: t('ACCOUNT'),
      icon: 'ph:building-fill',
      count: 0,
      visible: !!contact?.companyId && isView,
    },
    {
      value: 'tickets',
      label: t('TICKETS'),
      icon: 'ion:ticket-sharp',
      count: ticketList?.length || 0,
      visible: isViewTicket,
    },
    {
      value: 'labels',
      label: t('LABELS'),
      icon: 'mdi:label-outline',
      count: contact?.labels?.length || 0,
      visible: true,
    },
  ].filter((tab) => tab.visible);

  // ----------------------------------------------------------------------

  const handleUpdateContact = async (data: Record<string, any>) => {
    try {
      const fieldName = Object.keys(data)[0];
      const isCustomField = fieldName.toLowerCase().startsWith('cf_') ?? false;

      await updateContact({
        id: contact?.id,
        updates: {
          ...(isCustomField ? { customFields: data } : data),
        },
      }).unwrap();

      // Extract key + value from the object
      const [key, value] = Object.entries(data)[0];

      // Update local conversations
      handleUpdateConversation(participant?.id, key, value);

      return true;
    } catch (error) {
      console.error('Failed to update contact:', error);
      return false;
    }
  };

  const handleUpdateAccount = async (payload: Record<string, any>) => {
    try {
      const fieldName = Object.keys(payload)[0];
      const fieldValue = payload[fieldName];
      const isCustomField = fieldName.toLowerCase().startsWith('cf_');

      await updateAccount({
        id: accountDetails?.id,
        updates: {
          ...(isCustomField ? { customFields: payload } : payload),
          modifiedById: loginApiData && 'id' in loginApiData ? loginApiData.id : undefined,
        },
      }).unwrap();

      // ✅ Update local accountDetails state
      setAccountDetails((prev: any) => {
        if (!prev) return prev;

        // 🔹 Update custom field (ARRAY) - check both customFields and CompanyFieldValue
        if (isCustomField) {
          const customFields = prev.customFields || [];
          const companyFieldValues = prev.CompanyFieldValue || [];

          // Update customFields array (legacy support)
          const fieldExists = customFields.some((cf: any) => cf.id === fieldName);
          let updatedCustomFields;
          if (fieldExists) {
            updatedCustomFields = customFields.map((cf: any) =>
              cf.id === fieldName ? { ...cf, values: fieldValue } : cf
            );
          } else {
            updatedCustomFields = [...customFields, { id: fieldName, values: fieldValue }];
          }

          // Update CompanyFieldValue array (new support)
          const cfvExists = companyFieldValues.some((cf: any) => cf.fieldId === fieldName);
          let updatedCompanyFieldValues;
          if (cfvExists) {
            updatedCompanyFieldValues = companyFieldValues.map((cf: any) =>
              cf.fieldId === fieldName ? { ...cf, values: fieldValue, value: fieldValue } : cf
            );
          } else {
            updatedCompanyFieldValues = [
              ...companyFieldValues,
              { fieldId: fieldName, values: fieldValue, value: fieldValue },
            ];
          }

          return {
            ...prev,
            customFields: updatedCustomFields,
            CompanyFieldValue: updatedCompanyFieldValues,
          };
        }

        // 🔹 Update normal account field
        return {
          ...prev,
          [fieldName]: fieldValue,
        };
      });

      // ✅ Success toast
      toast.success(t('ACCOUNT_UPDATED_SUCCESSFULLY'));

      return true;
    } catch (error: any) {
      console.error('Failed to update account:', error);

      // ❌ Error toast
      toast.error(
        error?.data?.message || error?.data?.error || error?.message || t('SOMETHING_WENT_WRONG')
      );

      return false;
    }
  };

  return {
    // State
    theme,
    isMobile,
    lgUp,
    isExpanded,
    activeTab,
    tabs,
    userProfile,
    displayName,
    contact,
    accountDetails,
    ticketList,
    labelList,
    loginApiData,
    isEdit,
    isEditTicket,

    // Handlers
    toggleExpand,
    handleTabChange,
    handleUpdateContact,
    handleUpdateAccount,
    handleUpdateTicketStatus,
    handleSelectLabel,
    handleSearchLabel,
    updateLabelList,
    setActiveTab,
    setIsExpanded,
  };
}
