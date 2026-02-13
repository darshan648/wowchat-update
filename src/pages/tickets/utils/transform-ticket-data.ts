import { getAssigneName } from 'src/utils/commonUtils';

import type { ITicket, ITicketAssign } from '../tickets.types';

export interface IGetFullName {
  firstName?: string;
  lastName?: string;
}

const getFullName = (record: IGetFullName) => {
  if (record) return `${record.firstName ?? ''} ${record.lastName ?? ''}`;
  return '';
};

/**
 * Create ticket data transformation function
 */
export function createTicketTransform() {
  return function transformTicketData(
    item: ITicket
  ): ITicket & { accountName?: string; assignUserListName?: any[] } {
    const ticketAssign = item?.TicketAssign ?? [];

    const assignUserListName = ticketAssign.map((assignItem: ITicketAssign) =>
      getAssigneName(
        assignItem.assignedType === 'USER' ? assignItem.assignedUser : assignItem.assignedTeam,
        assignItem.assignedType
      )
    );

    const mergedTicketAssign = ticketAssign.map((assignItem: ITicketAssign) => ({
      ...(assignItem.assignedUser || {}),
      ...(assignItem.assignedTeam || {}),
      assignedType: assignItem.assignedType,
    }));

    return {
      ...item,
      customFields: item.customFields,
      contactId: getFullName(item.contact),
      accountName: item?.contact?.company?.name || '',
      assignUserListName,
      TicketAssign: mergedTicketAssign as any[],
      ...(item.customData || {}),
    };
  };
}
