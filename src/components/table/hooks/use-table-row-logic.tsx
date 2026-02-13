import { useState } from 'react';
import { usePopover } from 'minimal-shared/hooks';

// ----------------------------------------------------------------------

type UseTableRowLogicProps = {
  // Add any props needed for logic
};

// ----------------------------------------------------------------------

export function useTableRowLogic(props?: UseTableRowLogicProps) {
  // Popover state
  const menuActions = usePopover();
  const [selectedId, setSelectedId] = useState<any>('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Handlers
  const openInvoiceUtils = (event: React.MouseEvent<HTMLElement>, row: any) => {
    menuActions.onOpen(event);
    setSelectedId(row);
  };

  const handleMenuClose = () => {
    setSelectedId('');
    menuActions.onClose();
  };

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const open = Boolean(anchorEl);

  // Helper functions
  const getAssigneeLink = (assignee: { id: string; type: 'USER' | 'TEAM' }) => {
    if (assignee.type === 'USER') {
      return `/dashboard/setting/users/${assignee.id}/edit`;
    }
    return `/dashboard/setting/teams/${assignee.id}/edit`;
  };

  const getAvatarContent = (name?: string) => name?.charAt(0).toUpperCase() || '?';

  const getTooltipTitle = (assignee: { name?: string; type?: string }) =>
    `${assignee.name} (${assignee.type})`;

  const getHiddenAssigneesTooltip = (hiddenAssignees: any[]) => (
    <div>
      {hiddenAssignees.map((assignee, index) => (
        <div key={index}>{getTooltipTitle(assignee)}</div>
      ))}
    </div>
  );

  const hasChannelType = (newrow: any): newrow is { channelType: string } =>
    'channelType' in newrow;

  const getLabelByValue = (labelvalue: string): string => {
    const labels: Record<string, string> = {
      sent: 'SENT',
      delivered: 'DELIVERED',
      read: 'SEEN',
      failed: 'FAILED',
    };
    return labels[labelvalue] || labelvalue;
  };

  // Return grouped props
  return {
    popoverState: {
      menuActions,
      selectedId,
      anchorEl,
      open,
    },
    popoverHandlers: {
      openInvoiceUtils,
      handleMenuClose,
      handleOpen,
      handleClose,
    },
    helpers: {
      getAssigneeLink,
      getAvatarContent,
      getTooltipTitle,
      getHiddenAssigneesTooltip,
      hasChannelType,
      getLabelByValue,
    },
  };
}
