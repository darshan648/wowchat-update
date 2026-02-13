import { useMemo, useState, useEffect } from 'react';

import { NAV_ITEMS, type NavItem, type NavValue } from '../config/navItems';

export function useContactTabs(args: { canSeeTickets: boolean; canSeeInbox: boolean }) {
  const visibleNavItems: NavItem[] = useMemo(
    () =>
      NAV_ITEMS.filter((it) => {
        if (it.value === 'ticket_list') return args.canSeeTickets;
        if (it.value === 'conversation') return args.canSeeInbox;
        return false;
      }),
    [args.canSeeTickets, args.canSeeInbox]
  );

  const [activeTab, setActiveTab] = useState<NavValue | null>('ticket_list');

  useEffect(() => {
    setActiveTab(visibleNavItems[0]?.value ?? null);
  }, [visibleNavItems]);

  return { activeTab, setActiveTab, visibleNavItems };
}
