import { varAlpha } from 'minimal-shared/utils';
import React, { useState, useCallback } from 'react';

import { Box, Tab, Card, Tabs } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import ConversationChartView from './conversation-chart-view';
import ConversationReportListView from './conversation-table-view';

export default function ConversationReportTab() {
  const { t } = useTranslate('translation');

  const [currentTab, setCurrentTab] = useState('chart');

  const handleFilterStatus = useCallback((event: React.SyntheticEvent, newValue: string) => {
    setCurrentTab(newValue);
  }, []);

  const BILLING_TAB_OPTIONS = [
    { value: 'chart', label: t('CHART'), icon: 'solar:chart-2-bold-duotone' }, // ✅ New
    { value: 'details', label: t('DETAILS'), icon: 'solar:info-square-bold-duotone' }, // ✅ New
  ];

  return (
    <Card variant="outlined" sx={{ borderRadius: 2, p: 2, minHeight: '75vh' }}>
      {/* Tabs */}
      <Box sx={{ mb: 2 }}>
        <Tabs
          value={currentTab}
          onChange={handleFilterStatus}
          sx={[
            (theme) => ({
              boxShadow: `inset 0 -2px 0 0 ${varAlpha(theme.vars.palette.grey['500Channel'], 0.08)}`,
            }),
          ]}
        >
          {BILLING_TAB_OPTIONS.map((tab) => (
            <Tab
              key={tab.value}
              icon={<Iconify icon={tab.icon} />}
              iconPosition="start"
              value={tab.value}
              label={tab.label}
            />
          ))}
        </Tabs>
      </Box>
      {/* Tab Content */}
      {currentTab === 'chart' && <ConversationChartView />} {/* ✅ New */}
      {currentTab === 'details' && <ConversationReportListView />} {/* ✅ New */}
    </Card>
  );
}
