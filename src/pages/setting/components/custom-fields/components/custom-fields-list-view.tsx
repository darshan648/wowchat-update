import type { RootState } from 'src/redux/store';

import React, { useState, useEffect } from 'react';

import { Box, Tab, Card, Tabs } from '@mui/material';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useAppSelector } from 'src/hook/hooks';

import { TableCustom } from 'src/components/table';
import { SvgColor } from 'src/components/svg-color';

import { useCustomFieldList } from '../hooks/use-custom-field-list';
import { CustomFieldAddEditForm } from './custom-field-add-edit-form';

const sortFldList = ['label', 'name', 'description', 'type', 'createdAt'];

const icons = {
  ticket: 'mdi--ticket-confirmation-outline',
  contact: 'ic-user',
  company: 'ic-account',
};

const renderTabIcon = (icon: string) => (
  <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${icon}.svg`} />
);

export function CustomFieldsListView() {
  const { loginApiData } = useAppSelector((state: RootState) => state.auth);

  // Get available modules from login data
  const availableModules =
    loginApiData && 'customFieldModules' in loginApiData
      ? loginApiData.customFieldModules
      : ['ticket', 'contact', 'company'];

  const [activeTab, setActiveTab] = useState<string>(() => {
    if (
      loginApiData &&
      'customFieldModules' in loginApiData &&
      Array.isArray(loginApiData.customFieldModules) &&
      loginApiData.customFieldModules.length > 0
    ) {
      return loginApiData.customFieldModules[0];
    }
    return '';
  });

  useEffect(() => {
    if (loginApiData && 'customFieldModules' in loginApiData) {
      const modules = loginApiData?.customFieldModules;
      if (modules && modules.length > 0) {
        if (!activeTab) {
          setActiveTab(modules[0]);
        }
      }
    }
  }, [loginApiData, activeTab]);

  const { listManager, tableConfig, TABLE_HEAD, state, handlers, t } = useCustomFieldList({
    moduleName: activeTab,
    sortFldList,
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue);
    // listManager will refetch automatically because moduleName changes in hook ?
    // UseEffect in useCustomFieldList depends on moduleName for fetch.
  };

  const editHref = (id: string): string => paths.contact.details(id); // Keeping original stub logic

  return (
    <>
      <Card sx={{ p: 3 }}>
        {availableModules.length > 0 && activeTab && (
          <Box
            sx={{
              width: 1,
              bottom: 0,
              zIndex: 9,
              px: { md: 3 },
              display: 'flex',
              position: 'absolute',
              bgcolor: 'background.paper',
            }}
          >
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="custom field modules tabs"
            >
              {availableModules.map((module) => (
                <Tab
                  key={module}
                  value={module}
                  label={t(module === 'company' ? 'ACCOUNT' : module.toUpperCase())}
                  icon={renderTabIcon(icons[module as keyof typeof icons])}
                  sx={{ textTransform: 'none', fontWeight: 'normal' }}
                />
              ))}
            </Tabs>
          </Box>
        )}
      </Card>

      <TableCustom
        columns={TABLE_HEAD}
        data={listManager.data}
        actionButton={t('NEW_CUSTOM_FIELD')}
        editHref={editHref}
        actionButtonHandler={handlers.handleNewButtonClick}
        handleEditContact={handlers.handleEditCustomField}
        handleDeleteRecords={handlers.handleDeleteCustomField}
        moduleName="custom-fields"
        currentModule="custom-fields"
        {...tableConfig}
      />

      <CustomFieldAddEditForm
        open={state.customFieldMenu.value}
        onClose={handlers.onCloseHandler}
        selectedRecord={state.selectedRecord}
        handleSubmitData={handlers.handleSubmitData}
        isLoader={state.actionLoading}
        currentModule={activeTab}
      />
    </>
  );
}
