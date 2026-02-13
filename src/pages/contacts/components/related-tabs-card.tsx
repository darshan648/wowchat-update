import type { IContact } from 'src/pages/contacts/contacts.types';

import React from 'react';

import { Box, Tab, Card, Tabs, Typography } from '@mui/material';

import { TicketListView } from 'src/pages/tickets/components/ticket-list-view';

import { Iconify } from 'src/components/iconify';

import { ConversationListView } from './conversation-list-view';

import type { NavItem, NavValue } from '../config/navItems';

export function RelatedTabsCard(props: {
  t: (key: string) => string;
  activeTab: NavValue | null;
  onChangeTab: (tab: NavValue) => void;
  navItems: NavItem[];
  currentUser: IContact | null;
}) {
  const { t, activeTab, onChangeTab, navItems, currentUser } = props;

  return (
    <Card sx={{ borderRadius: 3, boxShadow: 3, height: 'fit-content' }}>
      <Tabs
        value={activeTab}
        onChange={(_, v) => onChangeTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          px: 3,
          pt: 1,
          '& .MuiTab-root': {
            fontWeight: 500,
            textTransform: 'none',
            fontSize: '0.95rem',
            minHeight: 60,
            '&.Mui-selected': { color: 'primary.main', fontWeight: 600 },
          },
        }}
      >
        {navItems.map((tab) => (
          <Tab
            key={tab.value}
            value={tab.value}
            label={t(tab.label)}
            icon={<Iconify icon={tab.icon} width={20} />}
            iconPosition="start"
            sx={{ minWidth: 'auto', px: 3 }}
          />
        ))}
      </Tabs>

      <Box sx={{ p: 3, minHeight: '600px' }}>
        {activeTab === 'ticket_list' && <TicketListView currentContact={currentUser} />}
        {activeTab === 'conversation' && currentUser && (
          <ConversationListView currentContact={currentUser} />
        )}

        {!activeTab && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Iconify icon="mdi:lock-outline" width={64} sx={{ color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              {t('NO_ACCESS')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('NO_SECTION_ACCESSIBLE')}
            </Typography>
          </Box>
        )}
      </Box>
    </Card>
  );
}
