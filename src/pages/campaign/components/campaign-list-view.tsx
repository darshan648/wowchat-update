import { paths } from 'src/routes/paths';

import { TableCustom } from 'src/components/table';

import { useCampaignList } from '../hooks/use-campaign-list';

export function CampaignListView() {
  const { listManager, tableConfig, TABLE_HEAD, handlers, t } = useCampaignList();

  const editHref = (id: string): string => paths.campaign.details(id);
  const userDetailHref = (id: string): string => paths.setting.user.details(id);
  const teamsDetailHref = (id: string): string => paths.setting.teams.details(id);

  return (
    <TableCustom
      {...tableConfig}
      columns={TABLE_HEAD}
      data={listManager.data}
      actionButton={t('CREATE_CAMPAIGN')}
      editHref={editHref}
      actionhref={paths.campaign.step}
      handleDeleteRecords={handlers.handleDeleteCampaign}
      moduleName="CAMPAIGN"
      handleEditContact={handlers.handleEditCampaign}
      refreshPage={handlers.handleRefreshPage}
      // refreshing={false} // List manager handles loader via tableConfig
      isPrivacyPolicyUrls={{
        message: t('REFER_TO'),
        links: [
          { label: t('META_POLICY'), url: 'https://business.whatsapp.com/policy' },
          { label: t('WOWCHAT_POLICY'), url: '/policy' },
        ],
      }}
      teamsDetailHref={teamsDetailHref}
      userDetailHref={userDetailHref}
    />
  );
}
