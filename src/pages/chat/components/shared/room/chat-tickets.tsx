import { useState, useCallback } from 'react';
import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import ListItemText from '@mui/material/ListItemText';
import { Typography, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';
import { truncateText } from 'src/pages/chat/utils/text-formatting';
import { TicketAddEditForm } from 'src/pages/tickets/components/ticket-add-edit-form';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { SafeHTML } from 'src/components/safe-html';
import { CustomPopover } from 'src/components/custom-popover';

import { TicketComment } from '../../ticket/ticket-comment';

// ----------------------------------------------------------------------

export function ChatTickets({
  ticket,
  handleUpdateTicketStatus,
  isEditTicket,
  getTicketsListFunc,
}: any) {
  const menuActions = usePopover();
  const commentMenu = useBoolean();
  const ticketFormDialog = useBoolean();

  const { t } = useTranslate('translation');

  const [permission, setPermission] = useState(ticket.status);
  const [loader, setLoader] = useState(false);

  const handleChangePermission = useCallback((newPermission: string) => {
    setPermission(newPermission);
    handleUpdateTicketStatus(ticket.id, newPermission);
  }, []);

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
    >
      <MenuList>
        <MenuItem
          selected={permission === 'open'}
          onClick={() => {
            menuActions.onClose();
            handleChangePermission('open');
          }}
        >
          {t('OPEN')}
        </MenuItem>
        <MenuItem
          selected={permission === 'in progress'}
          onClick={() => {
            menuActions.onClose();
            handleChangePermission('in progress');
          }}
        >
          {t('IN_PROGRESS')}
        </MenuItem>
        <MenuItem
          selected={permission === 'on hold'}
          onClick={() => {
            menuActions.onClose();
            handleChangePermission('on hold');
          }}
        >
          {t('ON_HOLD')}
        </MenuItem>
        <MenuItem
          selected={permission === 'completed'}
          onClick={() => {
            menuActions.onClose();
            handleChangePermission('completed');
          }}
        >
          {t('COMPLETED')}
        </MenuItem>
      </MenuList>
    </CustomPopover>
  );

  const renderPrimary = () => (
    <Tooltip title={ticket.title}>
      <Typography
        variant="subtitle1"
        sx={{
          fontSize: '14px',
          cursor: 'pointer',
          color: 'text.primary',
          '&:hover': {
            textDecoration: 'underline',
          },
        }}
        onClick={ticketFormDialog.onTrue}
        component="a"
        tabIndex={0}
        role="link"
      >
        {truncateText(ticket.title, 20)}
      </Typography>
    </Tooltip>
  );

  const renderSecondary = () => (
    <Tooltip
      sx={{
        fontSize: '0.875rem',
      }}
      title={
        <Typography
          component="span"
          sx={{
            whiteSpace: 'pre-line',
            wordBreak: 'break-word',
            maxWidth: 300,
            '& p': { padding: 0, margin: 0 },
            fontSize: '0.75rem',
          }}
        >
          <SafeHTML html={ticket.description} />
        </Typography>
      }
    >
      <Typography
        variant="body1"
        sx={{
          whiteSpace: 'pre-line',
          wordBreak: 'break-word',
          mt: 0.5,
          '& p': { padding: 0, margin: 0 },
          cursor: 'pointer',
          fontSize: '0.875rem',
        }}
        component="div"
      >
        <SafeHTML html={truncateText(ticket.description, 30)} />
      </Typography>
    </Tooltip>
  );

  const onCloseHandler = () => {
    commentMenu.onFalse();
  };

  return (
    <>
      <Box component="li" sx={{ display: 'flex', alignItems: 'center', p: 0.5 }}>
        <ListItemText
          primary={renderPrimary()}
          secondary={renderSecondary()}
          sx={{ flexGrow: 1, pr: 1 }}
          slotProps={{
            primary: { noWrap: true },
            secondary: { noWrap: true },
          }}
        />
        <Label
          color={
            (permission === 'open' && 'error') ||
            (permission === 'on hold' && 'info') ||
            (permission === 'completed' && 'success') ||
            (permission === 'in progress' && 'warning') ||
            'default'
          }
          endIcon={
            <Iconify
              width={16}
              icon={menuActions.open ? 'eva:arrow-ios-upward-fill' : 'eva:arrow-ios-downward-fill'}
              sx={{ ml: -0.5 }}
            />
          }
          disabled={!isEditTicket}
          onClick={menuActions.onOpen}
          sx={(theme: any) => ({
            flexShrink: 0,
            fontSize: theme.typography.pxToRem(12),
          })}
        >
          {(permission === 'open' && t('OPEN')) ||
            (permission === 'on hold' && t('ON_HOLD')) ||
            (permission === 'in progress' && t('IN_PROGRESS')) ||
            (permission === 'completed' && t('COMPLETED'))}
        </Label>
        <IconButton size="small" sx={{ ml: 1 }} onClick={commentMenu.onTrue}>
          <Tooltip title={`${t('ADD')} ${t('COMMENTS')}`} placement="bottom">
            <Iconify
              icon="mdi-comments-outline"
              width={16}
              sx={{ color: 'var(--palette-action-active)' }}
            />
          </Tooltip>
        </IconButton>
      </Box>

      <TicketComment
        open={commentMenu.value}
        onClose={onCloseHandler}
        {...(commentMenu.value ? { selectedTicket: ticket } : {})}
      />

      {ticketFormDialog.value && (
        <TicketAddEditForm
          open={ticketFormDialog.value}
          onClose={ticketFormDialog.onFalse}
          setLoader={setLoader}
          getTicketsListFunc={getTicketsListFunc}
          pageLimit={3}
          {...(ticketFormDialog.value ? { selectedTicket: ticket } : {})}
          {...(ticketFormDialog.value ? { currentContactId: ticket?.contactId } : {})}
          customFields={[]}
        />
      )}

      {renderMenuActions()}
    </>
  );
}
