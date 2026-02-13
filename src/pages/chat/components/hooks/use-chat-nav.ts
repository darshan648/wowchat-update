import { useState, useEffect, useCallback } from 'react';

import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import { useTranslate } from 'src/locales';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';

import { useCallContext } from '../../channel/call/hooks/use-call-context';

import type { UseNavCollapseReturn } from '../../hooks/use-collapse-nav';

// ----------------------------------------------------------------------

type UseChatNavProps = {
  collapseNav: UseNavCollapseReturn;
  conversations: any;
  handleClickConversation: (conversationId: string) => void;
  handleSearchContactsVal: (inputValue: string) => void;
};

export function useChatNav({
  collapseNav,
  conversations,
  handleClickConversation,
  handleSearchContactsVal,
}: UseChatNavProps) {
  const theme = useTheme();
  const mdUp = useMediaQuery(theme.breakpoints.up('md'));
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const { selectedNotificationId, handleResetNotificationId } = useCallContext();

  const { t } = useTranslate('translation');

  const { openMobile, onOpenMobile, onCloseMobile, onCloseDesktop, collapseDesktop } = collapseNav;

  const { isCreate } = useModulePermissions('conversation');

  const [searchContacts, setSearchContacts] = useState<{
    query: string;
  }>({ query: '' });

  // Side Effects
  useEffect(() => {
    if (!mdUp) {
      onCloseDesktop();
    }
  }, [onCloseDesktop, mdUp]);

  useEffect(() => {
    if (selectedNotificationId && conversations && conversations.length > 0) {
      handleClickConversation(selectedNotificationId);
      handleResetNotificationId();
    }
  }, [selectedNotificationId, conversations]);

  // Event Handlers
  const handleSearchContacts = useCallback(
    (inputValue: string) => {
      setSearchContacts((prev) => ({ ...prev, query: inputValue }));
      handleSearchContactsVal(inputValue);
    },
    [handleSearchContactsVal]
  );

  return {
    // State
    searchContacts,

    // Computed values
    theme,
    mdUp,
    isMobile,
    t,
    openMobile,
    onOpenMobile,
    onCloseMobile,
    onCloseDesktop,
    collapseDesktop,
    isCreate,

    // Event handlers
    handleSearchContacts,
  };
}
