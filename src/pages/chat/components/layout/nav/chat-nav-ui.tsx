import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';

import { Iconify } from 'src/components/iconify';
import { CustomTabs } from 'src/components/custom-tabs';

import { ChatNavList } from './components/chat-nav-list';
import { ChatNavHeader } from './components/chat-nav-header';
import { ChatNavItemSkeleton } from '../../shared/misc/chat-skeleton';

// ----------------------------------------------------------------------

const NAV_WIDTH = 320;
const NAV_COLLAPSE_WIDTH = 96;

type ChatNavUIProps = {
  // Parent props
  loading: boolean;
  selectedConversationId: string | null;
  conversations: any;
  newConversationMenu: any;
  handleSubmitData: (value: any) => void;
  handleClickConversation: (conversationId: string) => void;
  handleScrollConveration?: (event: any) => void;
  handleConversationFilter: (filters: any) => void;
  isCoversationLoading: boolean;
  isInitialLoad: boolean;
  selectedChannelName: string;
  scrollContainerRef: any;

  // Hook props
  searchContacts: { query: string };
  theme: any;
  mdUp: boolean;
  isMobile: boolean;
  t: (key: string) => string;
  collapseDesktop: boolean;
  onCloseMobile: () => void;
  isCreate: boolean;
  handleSearchContacts: (inputValue: string) => void;
};

export function ChatNavUI({
  // Parent props
  loading,
  selectedConversationId,
  conversations,
  newConversationMenu,
  handleSubmitData,
  handleClickConversation,
  handleScrollConveration,
  handleConversationFilter,
  isCoversationLoading,
  isInitialLoad,
  selectedChannelName,
  scrollContainerRef,

  // Hook props
  searchContacts,
  theme,
  isMobile,
  t,
  collapseDesktop,
  onCloseMobile,
  isCreate,
  handleSearchContacts,
}: ChatNavUIProps) {
  /* -------------------------------------------------------------------------- */
  /*                           Tabs Logic (Server-Side)                         */
  /* -------------------------------------------------------------------------- */
  const [currentTab, setCurrentTab] = useState('all');

  const handleChangeTab = useCallback(
    (event: React.SyntheticEvent, newValue: string) => {
      setCurrentTab(newValue);
      handleConversationFilter({
        readStatus: newValue === 'all' ? 'ALL' : newValue === 'unread' ? 'UNREAD' : 'READ',
      } as any);
    },
    [handleConversationFilter]
  );

  const renderLoading = () => <ChatNavItemSkeleton itemCount={7} />;

  return (
    <Box
      sx={{
        minHeight: 0,
        flex: '1 1 auto',
        width: { xs: '100%', md: NAV_WIDTH },
        flexDirection: 'column',
        display: {
          xs: selectedConversationId ? 'none' : 'flex',
          md: 'flex',
        },
        borderRight: `solid 1px ${theme.vars.palette.divider}`,
        transition: theme.transitions.create(['width'], {
          duration: theme.transitions.duration.shorter,
        }),
        position: 'relative',
        overflow: 'hidden',
        ...(collapseDesktop && { width: NAV_COLLAPSE_WIDTH }),
      }}
    >
      <ChatNavHeader
        searchValue={searchContacts.query}
        onSearchChange={handleSearchContacts}
        onApplyFilter={handleConversationFilter}
        selectedChannelName={selectedChannelName}
        isCreate={isCreate}
        newConversationMenu={newConversationMenu}
        handleSubmitData={handleSubmitData}
        t={t}
        isMobile={isMobile}
        collapseDesktop={collapseDesktop}
      />

      {/* Minimal Button-like Tabs with Icons */}
      <CustomTabs
        value={currentTab}
        onChange={handleChangeTab}
        sx={{
          minHeight: 'auto',
          borderBottom: `1px solid ${theme.vars.palette.divider}`,
          '& .MuiTabs-flexContainer': {
            gap: collapseDesktop ? 0.5 : 1,
          },
        }}
        slotProps={{
          tab: {
            py: collapseDesktop ? 0.5 : 0.75,
            px: collapseDesktop ? 0.5 : 1,
            minHeight: collapseDesktop ? 28 : 32,
            minWidth: collapseDesktop ? 'auto' : 0,
            borderRadius: 0.75,
            border: `1px solid ${theme.vars.palette.divider}`,
            fontWeight: 'fontWeightMedium',
            transition: 'all 0.2s ease',
            '&.Mui-selected': {
              color: 'primary.main',
              bgcolor: 'primary.50',
              borderColor: 'primary.100',
              boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
            },
            '&:not(.Mui-selected)': {
              color: 'text.secondary',
              bgcolor: 'transparent',
              '&:hover': {
                color: 'text.primary',
                bgcolor: 'action.hover',
                borderColor: 'action.selected',
              },
            },
          },
          indicator: {
            display: 'none',
          },
        }}
      >
        {/* All Tab */}
        <Tab
          value="all"
          icon={
            <Iconify
              icon={currentTab === 'all' ? 'solar:inbox-bold' : 'solar:inbox-line-duotone'}
              width={16}
              sx={{
                color: currentTab === 'all' ? 'primary.main' : 'text.secondary',
                transition: 'color 0.2s ease',
              }}
            />
          }
          iconPosition="start"
          label={
            collapseDesktop ? null : (
              <Box component="span" sx={{ fontSize: '0.8125rem', ml: 0.5 }}>
                {t('All')}
              </Box>
            )
          }
        />

        {/* Unread Tab */}
        <Tab
          value="unread"
          icon={
            <Iconify
              icon={
                currentTab === 'unread'
                  ? 'solar:letter-unread-bold'
                  : 'solar:letter-unread-line-duotone'
              }
              width={16}
              sx={{
                color: currentTab === 'unread' ? 'primary.main' : 'text.secondary',
                transition: 'color 0.2s ease',
              }}
            />
          }
          iconPosition="start"
          label={
            collapseDesktop ? null : (
              <Box component="span" sx={{ fontSize: '0.8125rem', ml: 0.5 }}>
                {t('Unread')}
              </Box>
            )
          }
        />

        {/* Read Tab - Hide when collapsed */}
        {!collapseDesktop && (
          <Tab
            value="read"
            icon={
              <Iconify
                icon={
                  currentTab === 'read' ? 'solar:check-read-bold' : 'solar:check-read-line-duotone'
                }
                width={16}
                sx={{
                  color: currentTab === 'read' ? 'primary.main' : 'text.secondary',
                  transition: 'color 0.2s ease',
                }}
              />
            }
            iconPosition="start"
            label={
              <Box component="span" sx={{ fontSize: '0.8125rem', ml: 0.5 }}>
                {t('Read')}
              </Box>
            }
          />
        )}
      </CustomTabs>

      {loading ? (
        renderLoading()
      ) : (
        <Box
          ref={scrollContainerRef as React.MutableRefObject<HTMLUListElement | null>}
          onScroll={handleScrollConveration}
          sx={{
            pb: 1,
            height: 'calc(100% - 60px)',
            overflowY: 'auto',
            scrollBehavior: 'smooth',
            position: 'relative',
          }}
        >
          <ChatNavList
            conversations={conversations}
            selectedConversationId={selectedConversationId}
            collapseDesktop={collapseDesktop}
            onCloseMobile={onCloseMobile}
            handleClickConversation={handleClickConversation}
            isCoversationLoading={isCoversationLoading}
            isInitialLoad={isInitialLoad}
            t={t}
          />
        </Box>
      )}
    </Box>
  );
}
