import { Box, Tooltip, TableCell, Typography, IconButton } from '@mui/material';

import { truncateText } from 'src/pages/chat/utils/text-formatting';
import { formatPrice } from 'src/pages/setting/components/billing/utils/format-price';

import { Iconify } from 'src/components/iconify';

import { RowCellName } from './cells/row-cell-name';
import { RowCellDate } from './cells/row-cell-date';
import { RowCellLink } from './cells/row-cell-link';
import { RowCellText } from './cells/row-cell-text';
import { RowCellClid } from './cells/row-cell-clid';
import { RowCellPhone } from './cells/row-cell-phone';
import { RowCellSource } from './cells/row-cell-source';
import { RowCellStatus } from './cells/row-cell-status';
import { RowCellLabels } from './cells/row-cell-labels';
import { RowCellAssignee } from './cells/row-cell-assignee';
import { RowCellWebhookUrl } from './cells/row-cell-webhook-url';
import { RowCellResendMail } from './cells/row-cell-resend-mail';
import { RowCellLabelColor } from './cells/row-cell-label-color';
import { RowCellDestination } from './cells/row-cell-destination';
import { RowCellMultiSelect } from './cells/row-cell-multiselect';
import { RowCellChannelName } from './cells/row-cell-channel-name';
import { RowCellUserProfile } from './cells/row-cell-user-profile';
import { RowCellInvoiceUtils } from './cells/row-cell-invoice-utils';
import { RowCellQuickActions } from './cells/row-cell-quick-actions';
import { RowCellPlayRecording } from './cells/row-cell-play-recording';
import { RowCellChannelActions } from './cells/row-cell-channel-actions';

import type { TableHeadCellProps } from '../head/table-head-custom';

export type TableRowCellProps = {
  row: any;
  headCell: TableHeadCellProps;
  headerIndex: number;
  editHref: (id: string) => string;
  isSelectRecordDialog?: boolean;
  isSupportReport?: boolean;
  moduleName?: string;
  isTenantInvoice?: boolean;
  tenantInvoiceDetailsHref?: (tenantId: string, userId: string) => string;
  currentTenantId?: string;
  contactDetailHref?: (id: string) => string;
  accountDetailHref?: (id: string) => string;
  t?: any;
  isSuperAdmin?: boolean;
  tenantUserDetailsHref?: (tenantId: string, userId: string) => string;
  handleAddFriend?: (row: any) => void;
  handleCustomiseDID?: (id: string) => void;
  handleIVRConnection?: (id: string) => void;
  handleEditContact?: (id: string) => string | Promise<void>;
  handleDeleteRecord?: (id: string) => void;
  isEdit?: boolean;
  isDelete?: boolean;
  currentlyPlayingId?: string | null;
  playCallRecording?: (id: string) => void;
  handlePhoneNumberClick?: (number: any) => void;
  handleResendMail?: (id: string) => string;
  handleLoginAsUser?: (row: any) => void;
  handlePreview?: (id: string) => void;
  isCampaignTamplate?: boolean;
  handlePayNowButton?: (id: any) => void;
  menuActions: any;
  openinvoiceUtils: (event: React.MouseEvent<HTMLElement>, row: any) => void;
  handleOpenConversation?: (row: any) => void;
  userRole?: string;
  baseTabs: any[];
};

export function TableRowCell({
  row,
  headCell,
  headerIndex,
  editHref,
  isSelectRecordDialog,
  isSupportReport,
  moduleName,
  isTenantInvoice,
  tenantInvoiceDetailsHref,
  currentTenantId,
  contactDetailHref,
  accountDetailHref,
  t,
  isSuperAdmin,
  tenantUserDetailsHref,
  handleAddFriend,
  handleCustomiseDID,
  handleIVRConnection,
  handleEditContact,
  handleDeleteRecord,
  isEdit,
  isDelete,
  currentlyPlayingId,
  playCallRecording,
  handlePhoneNumberClick,
  handleResendMail,
  handleLoginAsUser,
  handlePreview,
  isCampaignTamplate,
  handlePayNowButton,
  menuActions,
  openinvoiceUtils,
  handleOpenConversation,
  userRole,
  baseTabs,
}: TableRowCellProps) {
  const key = headCell.id;
  const value = row[key];
  const udatedValue =
    value && value.length > 20 ? (
      <Tooltip title={value}>
        <Typography component="span" sx={{ fontSize: 'inherit' }}>
          {truncateText(value, 20)}
        </Typography>
      </Tooltip>
    ) : (
      value
    );

  if (
    [
      'name',
      'username',
      'firstName',
      'lastName',
      'account_name',
      'userName',
      'teamName',
      'title',
      'email',
      'ticketNo',
      'id',
    ].includes(key) &&
    moduleName !== 'user'
  ) {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellName
          row={row}
          value={udatedValue}
          headCellId={key}
          editHref={editHref}
          isSelectRecordDialog={isSelectRecordDialog}
          isSupportReport={isSupportReport}
          moduleName={moduleName}
          isTenantInvoice={isTenantInvoice}
          tenantInvoiceDetailsHref={tenantInvoiceDetailsHref}
          currentTenantId={currentTenantId}
        />
      </TableCell>
    );
  }

  if (key === 'contactId') {
    const href =
      'contact' in row && row.contact?.id && contactDetailHref
        ? contactDetailHref(row.contact.id)
        : '#';

    return (
      <TableCell key={key || headerIndex}>
        <RowCellLink
          value={udatedValue}
          href={href}
          isSelectRecordDialog={isSelectRecordDialog}
          isSupportReport={isSupportReport}
        />
      </TableCell>
    );
  }

  if (key === 'accountName') {
    const href =
      ('companyId' in row || ('contact' in row && row.contact?.company?.id)) && accountDetailHref
        ? accountDetailHref('contact' in row ? row.contact?.company?.id : row.companyId)
        : '#';

    return (
      <TableCell key={key || headerIndex}>
        <RowCellLink
          value={udatedValue}
          href={href}
          isSelectRecordDialog={isSelectRecordDialog}
          isSupportReport={isSupportReport}
        />
      </TableCell>
    );
  }

  if (key === 'assignUserListName') {
    const assignees: { id: string; type: 'USER' | 'TEAM'; name: string }[] = Array.isArray(value)
      ? value
      : value
        ? [value]
        : [];

    return (
      <TableCell key={key || headerIndex}>
        <RowCellAssignee
          assignees={assignees}
          isSelectRecordDialog={isSelectRecordDialog}
          isSupportReport={isSupportReport}
          t={t}
        />
      </TableCell>
    );
  }

  if (
    ['name', 'username', 'firstName', 'account_name', 'userName', 'teamName', 'email'].includes(
      key
    ) &&
    moduleName === 'user'
  ) {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellUserProfile
          row={row}
          headCellId={key}
          isSuperAdmin={isSuperAdmin ?? false}
          editHref={editHref}
          tenantUserDetailsHref={tenantUserDetailsHref}
        />
      </TableCell>
    );
  }

  if (
    [
      'createdAt',
      'updatedAt',
      'callDateTs',
      'createdDate',
      'due_date',
      'date',
      'issuedDate',
      'lastModified',
      'createdTime',
      'lastActivity',
      'dueDate',
    ].includes(key)
  ) {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellDate value={value} fieldKey={key} />
      </TableCell>
    );
  }

  if (key === 'channelName') {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellChannelName
          value={value}
          row={row}
          isSelectRecordDialog={isSelectRecordDialog}
          isSupportReport={isSupportReport}
        />
      </TableCell>
    );
  }

  if (key === 'source') {
    return (
      <TableCell key={key}>
        <RowCellSource row={row} contactDetailHref={contactDetailHref} />
      </TableCell>
    );
  }

  if (key === 'destination') {
    return (
      <TableCell key={key}>
        <RowCellDestination row={row} contactDetailHref={contactDetailHref} />
      </TableCell>
    );
  }

  if (key === 'url') {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellWebhookUrl row={row} t={t} />
      </TableCell>
    );
  }

  if (key === 'action') {
    const isDisabled =
      'campaignStatus' in row && row.campaignStatus
        ? ['completed', 'running'].includes(String(row?.campaignStatus))
        : false;

    return (
      <TableCell key={key || headerIndex}>
        <RowCellChannelActions
          row={row}
          handleAddFriend={handleAddFriend}
          handleCustomiseDID={handleCustomiseDID}
          handleIVRConnection={handleIVRConnection}
          handleEditContact={handleEditContact}
          handleDeleteRecord={handleDeleteRecord}
          isEdit={isEdit}
          isDelete={isDelete}
          isDisabled={isDisabled}
          t={t}
        />
      </TableCell>
    );
  }

  if (key === 'playRecording') {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellPlayRecording
          row={row}
          currentlyPlayingId={currentlyPlayingId ?? null}
          playCallRecording={playCallRecording}
          t={t}
        />
      </TableCell>
    );
  }

  if (key === 'phone') {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellPhone value={value} row={row} handlePhoneNumberClick={handlePhoneNumberClick} />
      </TableCell>
    );
  }

  if (key === 'clid') {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellClid value={value} row={row} contactDetailHref={contactDetailHref} />
      </TableCell>
    );
  }

  if (['status', 'labelType', 'priority', 'bill_status'].includes(key)) {
    // Note: merged priority and bill_status checks as they seemed to use the exact same component and logic
    if (
      (key === 'priority' && !('priority' in row)) ||
      (key === 'bill_status' && !('bill_status' in row))
    ) {
      // fall through if key matches but property doesn't exist?
      // Original code had specific checks: if (key === 'priority' && 'priority' in row)
      // If it doesn't exist, what happens? It falls through to default.
      // So I need to be careful with the merge.
      // But here I'll just check existence.
    } else {
      return (
        <TableCell key={key || headerIndex}>
          <RowCellStatus
            row={row}
            headCellId={key}
            value={udatedValue}
            moduleName={moduleName}
            t={t}
            baseTabs={baseTabs}
          />
        </TableCell>
      );
    }
  }

  // Handle priority specific check from original code
  // Oh wait, I see I merged them above but logic was slightly different in original:
  // if (key === 'priority' && 'priority' in row) -> RowCellStatus
  // if (key === 'bill_status' && 'bill_status' in row) -> RowCellStatus
  // if (['status', 'labelType'].includes(key)) -> RowCellStatus
  // I can combine them carefully.

  if (key === 'labelColor' && 'labelColor' in row) {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellLabelColor row={row} />
      </TableCell>
    );
  }

  if (key === 'labels') {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellLabels row={row} />
      </TableCell>
    );
  }

  if (key === 'resendMail' && isEdit) {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellResendMail
          row={row}
          handleEditContact={handleEditContact}
          handleResendMail={handleResendMail}
          handleLoginAsUser={handleLoginAsUser}
          handleDeleteRecord={handleDeleteRecord}
          moduleName={moduleName}
          userRole={userRole}
          isDelete={isDelete}
          t={t}
        />
      </TableCell>
    );
  }

  if (key === 'direction') {
    return <TableCell key={key || headerIndex}>{value}</TableCell>;
  }

  if (key === 'amount_due' || key === 'total') {
    return <TableCell key={key || headerIndex}>{formatPrice(value)}</TableCell>;
  }

  if (key === 'tamplateName') {
    return <TableCell key={key || headerIndex}>{value}</TableCell>;
  }

  if (key === 'role') {
    return <TableCell key={key || headerIndex}>{(row as any)?.role ?? (row as any)?.roles?.[0]?.name ??''}</TableCell>;
  }

  if (key === 'reportToUser') {
    return (
      <TableCell key={key || headerIndex}>
        {(row as any)?.reportToUser?.firstName || (row as any)?.reportToUser?.lastName
          ? `${(row as any)?.reportToUser?.firstName || ''} ${(row as any)?.reportToUser?.lastName || ''}`
          : (row as any)?.reportToUser?.email || ''}
      </TableCell>
    );
  }

  if (key === 'previewAction') {
    return (
      <TableCell key={key || headerIndex}>
        <RowCellQuickActions
          row={row}
          handleEditContact={handleEditContact}
          handleDeleteRecord={handleDeleteRecord}
          handlePreview={handlePreview}
          isDelete={isDelete}
          isCampaignTamplate={!!isCampaignTamplate}
          isEdit={isEdit}
          t={t}
        />
      </TableCell>
    );
  }

  if (key === 'description') {
    return (
      <RowCellText value={value} maxLength={20} parseHtml headerIndex={headerIndex} cellKey={key} />
    );
  }

  if (key === 'bill_name') {
    return <RowCellText value={value} maxLength={50} headerIndex={headerIndex} cellKey={key} />;
  }

  if (key === 'addonName') {
    return <RowCellText value={value} maxLength={50} headerIndex={headerIndex} cellKey={key} />;
  }

  if (key === 'channelType') {
    return (
      <RowCellText
        value={value}
        maxLength={50}
        transformValue={(v) => v.replace(/_/g, ' ')}
        headerIndex={headerIndex}
        cellKey={key}
      />
    );
  }

  if (key === 'invoiceUtils') {
    return (
      <TableCell align="right" sx={{ px: 1 }} key={key || headerIndex}>
        <RowCellInvoiceUtils
          row={row}
          isTenantInvoice={isTenantInvoice}
          handlePayNowButton={handlePayNowButton}
          menuActions={menuActions}
          openinvoiceUtils={(e, r) => openinvoiceUtils(e, r)}
          t={t}
        />
      </TableCell>
    );
  }

  if (key === 'redirect') {
    return (
      <TableCell
        key={key || headerIndex}
        sx={{
          p: 1,
          textAlign: 'center',
          verticalAlign: 'middle',
          width: 60,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
            height: '100%',
            minHeight: 40,
          }}
        >
          <Tooltip title={t ? t('REDIRECT_INBOX') : 'Redirect to Inbox'}>
            <IconButton
              onClick={() => handleOpenConversation?.(row)}
              sx={{
                p: 1,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  backgroundColor: 'action.hover',
                  transform: 'scale(1.1)',
                },
              }}
            >
              <Iconify icon="tabler-message-forward" width={24} height={24} />
            </IconButton>
          </Tooltip>
        </Box>
      </TableCell>
    );
  }

  // Handle boolean values - convert to Yes/No
  let cellContent = udatedValue;
  if (typeof value === 'boolean') {
    cellContent = value ? 'Yes' : 'No';
  }

  // Check if it's a multiSelect field
  const multiSelectContent =
    headCell.type === 'multiSelect' ? (
      <RowCellMultiSelect value={value} headCell={headCell} />
    ) : null;

  return (
    <TableCell
      key={key || headerIndex}
      sx={{
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          color: 'primary.main',
        },
      }}
    >
      {multiSelectContent || cellContent}
    </TableCell>
  );
}
