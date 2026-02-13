export type NavValue = 'ticket_list' | 'conversation';

export type NavItem = {
  value: NavValue;
  label: string;
  icon: string;
};

export const NAV_ITEMS: NavItem[] = [
  { value: 'ticket_list', label: 'TICKETS', icon: 'mdi:ticket-confirmation' },
  { value: 'conversation', label: 'CONVERSATION', icon: 'ic:outline-chat' },
];
