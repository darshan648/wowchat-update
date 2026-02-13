import Box from '@mui/material/Box';
import { Tooltip, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

import { ChatNavSearch } from './chat-nav-search';
import { NewConversation } from './new-conversation';
import { StatusFilterPopover } from './status-filter-popover';

// ----------------------------------------------------------------------

type Props = {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onApplyFilter: (filters: any) => void;
  selectedChannelName: string;
  isCreate: boolean;
  newConversationMenu: any;
  handleSubmitData: (value: any) => void;
  t: (key: string) => string;
  isMobile: boolean;
  collapseDesktop: boolean;
};

export function ChatNavHeader({
  searchValue,
  onSearchChange,
  onApplyFilter,
  selectedChannelName,
  isCreate,
  newConversationMenu,
  handleSubmitData,
  t,
  isMobile,
  collapseDesktop,
}: Props) {
  const newConversation = () => (
    <Box>
      <IconButton sx={{ mt: 2 }} onClick={newConversationMenu.onTrue}>
        <Tooltip title={t('CREATE_CONVERSATION')} placement="bottom">
          <Iconify icon="ic-baseline-add" sx={{ color: 'text.disabled' }} width={24} />
        </Tooltip>
      </IconButton>
    </Box>
  );

  return (
    <Box sx={{ p: 2, pt: 0, ...(isMobile && { boxShadow: 'rgba(0, 0, 0, 0.2) 0px 2px 4px' }) }}>
      {!collapseDesktop && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <ChatNavSearch
            value={searchValue}
            onChange={onSearchChange}
            placeholder={`${t('SEARCH')} ${t('CONTACTS')}...`}
          />

          <StatusFilterPopover
            onApplyFilter={onApplyFilter}
            selectedChannelName={selectedChannelName}
          />

          {isCreate && newConversation()}

          <NewConversation
            open={newConversationMenu.value}
            onClose={newConversationMenu.onFalse}
            handleSubmitData={handleSubmitData}
          />
        </Box>
      )}
    </Box>
  );
}
