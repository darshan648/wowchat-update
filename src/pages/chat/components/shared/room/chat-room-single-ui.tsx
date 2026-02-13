import {
  Box,
  Tab,
  Tabs,
  Chip,
  Link,
  Stack,
  Avatar,
  Tooltip,
  IconButton,
  Typography,
} from '@mui/material';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { truncateText } from 'src/pages/chat/utils/text-formatting';

import { Iconify } from 'src/components/iconify';

import { LabelsView } from './labels-view';
import { ContactEdit } from './contact-edit';
import { TicketsView } from './tickets-view';
import { AccountEdit } from './account-edit';
import { TabType } from '../../hooks/use-chat-room-single';

// ----------------------------------------------------------------------

export type ChatRoomSingleUIProps = {
  // State
  theme: any;
  isMobile: boolean;
  lgUp: boolean;
  isExpanded: boolean;
  activeTab: TabType;
  tabs: any[];
  userProfile: any;
  displayName: string;
  contact: any;
  accountDetails: any;
  ticketList: any;
  labelList: any;
  loginApiData: any;
  isEdit: boolean;
  isEditTicket: boolean;

  // Handlers
  toggleExpand: () => void;
  handleTabChange: (event: React.SyntheticEvent, newValue: TabType) => void;
  handleUpdateContact: (data: Record<string, any>) => Promise<boolean>;
  handleUpdateAccount: (payload: Record<string, any>) => Promise<boolean>;
  handleUpdateTicketStatus: (ticketId: string, status: string) => void;
  handleSelectLabel: (labels: any[]) => void;
  handleSearchLabel: (query: string) => void;
  updateLabelList: () => void;
  setActiveTab: (val: TabType) => void;
  setIsExpanded: (val: boolean) => void;
  onCloseMobile?: () => void;
  participant?: any;
  selectedMessageList?: any;
  handleAddTicket?: () => void;
};

export function ChatRoomSingleUI({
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
  onCloseMobile,
  participant,
  selectedMessageList,
  handleAddTicket,
}: ChatRoomSingleUIProps) {
  const { t } = useTranslate('translation');

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex', // PURE FLEX — handles layout
        flexDirection: 'row',
        borderLeft: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.default,
        flexShrink: 0,
        boxSizing: 'border-box',
      }}
    >
      {/* LEFT PANEL (Expands / Collapses) */}
      <Box
        sx={{
          width: isMobile ? (isExpanded ? 'calc(100vw - 48px)' : 0) : isExpanded ? 320 : 0,
          minWidth: isMobile ? 0 : isExpanded ? 320 : 0,
          flex: 'none',
          overflow: 'hidden',
          transition: 'width 0.24s ease',
          borderRight: isMobile || !isExpanded ? 'none' : `1px solid ${theme.palette.divider}`,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: theme.palette.background.default,
        }}
      >
        {isExpanded && (
          <>
            {/* HEADER */}
            <Box
              sx={{
                p: 1,
                borderBottom: `1px solid ${theme.palette.divider}`,
                display: 'flex',
                alignItems: 'center',
                minHeight: 56,
              }}
            >
              <Avatar
                src={userProfile || displayName?.trim()}
                alt={displayName?.trim()}
                sx={{ width: 40, height: 40, mr: 1 }}
              />

              <Box sx={{ minWidth: 0 }}>
                <Link
                  variant="subtitle1"
                  component={RouterLink}
                  sx={{
                    display: 'block',
                    fontSize: { xs: '12px', sm: '14px' },
                    cursor: 'pointer',
                    color: 'text.primary',
                    fontWeight: { xs: 500, sm: 600 },
                    lineHeight: { xs: 1.2, sm: 1.4 },
                  }}
                  href={
                    participant?.contact?.id ? paths.contact.details(participant?.contact?.id) : '#'
                  }
                >
                  <Tooltip title={displayName?.length > (lgUp ? 80 : 40) && displayName}>
                    <span>{truncateText(displayName, lgUp ? 80 : 40)}</span>
                  </Tooltip>
                </Link>
                <Typography variant="caption" noWrap color="text.secondary">
                  {contact?.email || contact?.phone}
                </Typography>
              </Box>
            </Box>

            {/* TABS */}
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="fullWidth"
              sx={{
                borderBottom: `1px solid ${theme.palette.divider}`,
                minHeight: 48,
                '& .MuiTab-root': {
                  minHeight: 48,
                  fontSize: '0.75rem',
                  fontWeight: 500,
                },
              }}
            >
              {tabs.map((tab: any) => (
                <Tab
                  key={tab.value}
                  value={tab.value}
                  icon={
                    <Box
                      sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
                    >
                      <Tooltip title={tab.label} arrow>
                        <Iconify icon={tab.icon} width={18} height={18} />
                      </Tooltip>
                      {tab.count > 0 && (
                        <Chip
                          label={tab.count}
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: -6,
                            right: -6,
                            height: 16,
                            minWidth: 16,
                            fontSize: '0.6rem',
                            bgcolor: 'primary.main',
                            color: 'white',
                            '.MuiChip-label': { px: 0.5, lineHeight: 1 },
                          }}
                        />
                      )}
                    </Box>
                  }
                  iconPosition="start"
                  sx={{ fontSize: '0.75rem', minHeight: 44 }}
                />
              ))}
            </Tabs>

            {/* CONTENT AREA */}
            <Box sx={{ flex: 1, overflowY: 'auto', p: 1 }}>
              {activeTab === 'contact' && (
                <ContactEdit
                  contact={contact}
                  isLoading={false}
                  onUpdate={handleUpdateContact}
                  isEdit={isEdit}
                />
              )}

              {activeTab === 'account' && (
                <AccountEdit
                  accountDetails={accountDetails}
                  isEdit={isEdit}
                  handleOnSubmit={handleUpdateAccount}
                  lgUp={lgUp}
                />
              )}

              {activeTab === 'tickets' && (
                <TicketsView
                  tickets={ticketList}
                  onUpdateStatus={handleUpdateTicketStatus}
                  isEditTicket={isEditTicket}
                  noTicketsText={t('NO_TICKETS_FOUND')}
                  participant={participant}
                  loginApiData={loginApiData}
                  selectedMessageList={selectedMessageList}
                  handleAddTicket={handleAddTicket}
                />
              )}

              {activeTab === 'labels' && (
                <LabelsView
                  labels={labelList}
                  defaultLabels={contact?.labels}
                  onSelectLabels={handleSelectLabel}
                  onSearchLabels={handleSearchLabel}
                  updateLabelList={updateLabelList}
                />
              )}
            </Box>
          </>
        )}
      </Box>

      {/* RIGHT FIXED BAR — NO POSITION USED */}
      <Box
        sx={{
          width: 48,
          minWidth: 48,
          borderLeft: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Expand/Collapse Button */}
        <Box
          sx={{
            p: 1,
            borderBottom: `1px solid ${theme.palette.divider}`,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 56,
          }}
        >
          <Tooltip title={isExpanded ? t('COLLAPSE') : t('EXPAND')} arrow>
            <IconButton
              onClick={() => {
                if (isMobile && onCloseMobile) {
                  onCloseMobile();
                } else {
                  toggleExpand();
                }
              }}
            >
              <Iconify
                icon={isExpanded ? 'eva:chevron-right-fill' : 'eva:chevron-left-fill'}
                width={20}
              />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Icons */}
        <Stack spacing={1} sx={{ p: 1, alignItems: 'center' }}>
          {tabs.map((tab: any) => (
            <Tooltip key={tab.value} title={tab.label} placement="left" arrow>
              <IconButton
                size="small"
                onClick={() => {
                  setActiveTab(tab.value as TabType);
                  setIsExpanded(true);
                }}
                sx={{
                  color: activeTab === tab.value ? 'primary.main' : 'text.secondary',
                  backgroundColor: activeTab === tab.value ? 'action.selected' : 'transparent',
                  position: 'relative',
                  '&:hover': { backgroundColor: 'action.hover' },
                }}
              >
                <Iconify icon={tab.icon} width={22} />

                {tab.count > 0 && (
                  <Chip
                    label={tab.count}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: -6,
                      right: -6,
                      height: 16,
                      minWidth: 16,
                      fontSize: '0.6rem',
                      bgcolor: 'primary.main',
                      color: 'white',
                    }}
                  />
                )}
              </IconButton>
            </Tooltip>
          ))}
        </Stack>
      </Box>
    </Box>
  );
}
