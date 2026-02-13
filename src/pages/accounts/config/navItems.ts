export type NavValue = 'contact_list' | 'ticket_list';

export type NavItem = {
  value: NavValue;
  label: string;
  icon: string;
};

export const NAV_ITEMS: NavItem[] = [
  { value: 'contact_list', label: 'CONTACTS', icon: 'fluent:contact-card-20-filled' },
  { value: 'ticket_list', label: 'TICKETS', icon: 'mdi:ticket-confirmation' },
];
