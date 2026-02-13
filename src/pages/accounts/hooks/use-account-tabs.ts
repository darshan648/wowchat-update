import { useMemo, useState, useEffect } from 'react';

import { NAV_ITEMS, type NavItem, type NavValue } from '../config/navItems';

export function useAccountTabs(args: { canSeeContacts: boolean; canSeeTickets: boolean }) {
  const visibleNavItems: NavItem[] = useMemo(
    () =>
      NAV_ITEMS.filter((it) => {
        if (it.value === 'contact_list') return args.canSeeContacts;
        if (it.value === 'ticket_list') return args.canSeeTickets;
        return false;
      }),
    [args.canSeeContacts, args.canSeeTickets]
  );

  const [activeTab, setActiveTab] = useState<NavValue | null>('contact_list');

  useEffect(() => {
    setActiveTab(visibleNavItems[0]?.value ?? null);
  }, [visibleNavItems]);

  return { activeTab, setActiveTab, visibleNavItems };
}
