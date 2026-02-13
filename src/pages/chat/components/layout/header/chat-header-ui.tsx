import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';

import { TicketAddEditForm } from 'src/pages/tickets/components/ticket-add-edit-form';

import { Iconify } from 'src/components/iconify';

import { ChatHeaderSingle } from './components/chat-header-single';
import { ChatHeaderSkeleton } from '../../shared/misc/chat-skeleton';
import { ChatHeaderMenuActions } from './components/chat-header-menu-actions';
import { ChatHeaderAssigneeMenu } from './components/chat-header-assignee-menu';
import { ChatHeaderConfirmDialog } from './components/chat-header-confirm-dialog';
import { ChatHeaderMobileButtons } from './components/chat-header-mobile-buttons';
import { ChatHeaderDesktopActions } from './components/chat-header-desktop-actions';
import { ChatHeaderLifecycleSelector } from './components/chat-header-lifecycle-selector';

// ----------------------------------------------------------------------

type ChatHeaderUIProps = {
  // Props from parent
  loading: boolean;
  participants: any;
  selectMessageChat?: any;
  selectedMessageList?: any;
  showCheckBox?: boolean;
  handleDeleteConversation: (participants: any) => void;
  handleUpdateStatusConversation: (participants: any) => void;
  handleAddTicket: () => void;
  onBack?: () => void;
  onToggleMobileDetails?: () => void;

  // Props from hook
  stages: any[];
  selected: string;
  queryParams: any;
  _assigneeList: any;
  loader: boolean;
  selectedAssignee: any;
  selectedAssigneeDtl: any;
  userPagination: any;
  teamPagination: any;
  selectedTicket: any;
  setQueryParams: (params: any) => void;
  setAssigneeList: (list: any) => void;
  setUserPagination: (pagination: any) => void;
  setTeamPagination: (pagination: any) => void;
  setLoader: (loading: boolean) => void;
  scrollRef: React.RefObject<HTMLDivElement>;
  menuActions: any;
  assigneePopOver: any;
  ticketFormDialog: any;
  confirmDialog: any;
  displayName: string;
  userPhoneNumber: any;
  selectedProfileType: any;
  lgUp: boolean;
  t: (key: string, params?: any) => string;
  loginApiData: any;
  isCreate: boolean;
  isView: boolean;
  isTeamDetailsLoader: boolean;
  isUserDetailsLoader: boolean;
  registered: boolean;
  handleSelectAssignee: (assignee: any) => void;
  labelText: (assignee: any) => string;
  handleCloseDailog: () => void;
  handleLifecycle: (e: any) => void;
  handleMakeCall: (contact: any, phone: any) => void;
  handleTicketCreate: () => void;
  handleConfirmDelete: () => void;
};

export function ChatHeaderUI({
  // Parent props
  loading,
  participants,
  selectMessageChat,
  selectedMessageList,
  showCheckBox,
  handleDeleteConversation,
  handleUpdateStatusConversation,
  handleAddTicket,
  onBack,
  onToggleMobileDetails,

  // Hook props
  stages,
  selected,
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
  scrollRef,
  menuActions,
  assigneePopOver,
  ticketFormDialog,
  confirmDialog,
  displayName,
  userPhoneNumber,
  selectedProfileType,
  lgUp,
  t,
  loginApiData,
  isCreate,
  isView,
  isTeamDetailsLoader,
  isUserDetailsLoader,
  registered,
  handleSelectAssignee,
  labelText,
  handleCloseDailog,
  handleLifecycle,
  handleMakeCall,
  handleTicketCreate,
  handleConfirmDelete,
}: ChatHeaderUIProps) {
  if (loading) {
    return <ChatHeaderSkeleton />;
  }

  if (!participants) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1, sm: 2 },
        p: { xs: 1, sm: 2 },
        minHeight: { xs: '60px', sm: '72px' },
        width: '100%',
      }}
    >
      <IconButton onClick={onBack} sx={{ display: { md: 'none' }, mr: { xs: 0, sm: 1 } }}>
        <Iconify icon="eva:arrow-back-fill" />
      </IconButton>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
        <ChatHeaderSingle
          participants={participants}
          displayName={displayName}
          selectedProfileType={selectedProfileType}
          lgUp={lgUp}
          t={t}
        />

        {/* Desktop-only lifecycle selector */}
        <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
          <ChatHeaderLifecycleSelector
            loginApiData={loginApiData}
            stages={stages}
            selected={selected}
            handleLifecycle={handleLifecycle}
            t={t}
          />
        </Box>
      </Box>

      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: { xs: 0.5, sm: 1 },
        }}
      >
        <ChatHeaderDesktopActions
          participants={participants}
          isUserDetailsLoader={isUserDetailsLoader}
          isTeamDetailsLoader={isTeamDetailsLoader}
          selectedAssignee={selectedAssignee}
          assigneePopOver={assigneePopOver}
          labelText={labelText}
          handleUpdateStatusConversation={handleUpdateStatusConversation}
          registered={registered}
          userPhoneNumber={userPhoneNumber}
          handleMakeCall={handleMakeCall}
          t={t}
        />

        <ChatHeaderMobileButtons
          onToggleMobileDetails={onToggleMobileDetails}
          menuActions={menuActions}
          lgUp={lgUp}
          t={t}
        />
      </Box>

      <ChatHeaderMenuActions
        menuActions={menuActions}
        participants={participants}
        lgUp={lgUp}
        isUserDetailsLoader={isUserDetailsLoader}
        isTeamDetailsLoader={isTeamDetailsLoader}
        selectedAssignee={selectedAssignee}
        assigneePopOver={assigneePopOver}
        registered={registered}
        userPhoneNumber={userPhoneNumber}
        handleMakeCall={handleMakeCall}
        handleUpdateStatusConversation={handleUpdateStatusConversation}
        loginApiData={loginApiData}
        stages={stages}
        selected={selected}
        handleLifecycle={handleLifecycle}
        selectMessageChat={selectMessageChat}
        showCheckBox={showCheckBox}
        isCreate={isCreate}
        isView={isView}
        handleTicketCreate={handleTicketCreate}
        confirmDialog={confirmDialog}
        t={t}
      />

      <ChatHeaderAssigneeMenu
        assigneePopOver={assigneePopOver}
        assigneeList={_assigneeList}
        setQueryParams={setQueryParams}
        setAssigneeList={setAssigneeList}
        isFetching={loader}
        scrollRef={scrollRef}
        selectedAssignees={selectedAssignee}
        handleSelectAssignee={handleSelectAssignee}
        selectedAssigneeDtl={selectedAssigneeDtl}
        userPagination={userPagination}
        teamPagination={teamPagination}
        setUserPagination={setUserPagination}
        setTeamPagination={setTeamPagination}
        handleCloseDailog={handleCloseDailog}
      />

      <ChatHeaderConfirmDialog
        confirmDialog={confirmDialog}
        handleConfirmDelete={handleConfirmDelete}
        handleDeleteConversation={handleDeleteConversation}
        participants={participants}
        t={t}
      />

      {ticketFormDialog.value && (
        <TicketAddEditForm
          open={ticketFormDialog.value}
          onClose={ticketFormDialog.onFalse}
          setLoader={setLoader}
          selectedTicket={selectedTicket}
          handleAddTicket={handleAddTicket}
          customFields={[]}
        />
      )}
    </Box>
  );
}
